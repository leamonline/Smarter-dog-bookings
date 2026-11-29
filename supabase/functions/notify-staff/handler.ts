// ============================================================
// supabase/functions/notify-staff/handler.ts
//
// Fan-out for STAFF Web Push + native iOS APNs. Called by DB triggers (via
// pg_net, Bearer get_webhook_secret()) and optionally by internal callers
// (x-internal-secret) when a staff-relevant event happens: new message,
// new/cancelled/rescheduled booking, new client signup, waitlist join.
//
// ADDITIVE + dark-launched:
//   - Web Push is gated by STAFF_PUSH_ENABLED (default off).
//   - Native iOS APNs is gated separately by STAFF_APNS_ENABLED (default off).
//   - A failure here cannot affect any customer notification. Triggers call it
//     fire-and-forget via pg_net, so it can never roll back a booking.
//   - APNs alerts carry generic lock-screen copy only (never customer or dog
//     names, phone numbers, or notes).
// ============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAuthorizedWebhook, timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { iosPushEnabled } from "../_shared/apnsChannel.ts";
import {
  ApnsNotContactedError,
  normalisePem,
  sendApnsAlert,
  type ApnsAlert,
  type ApnsSendResult,
} from "../_shared/apns.ts";
import {
  buildStaffApnsMessage,
  buildStaffPushMessage,
  isStaffEventType,
  reconcilePushDeliveries,
  selectApnsRecipients,
  selectRecipients,
  type StaffAlertPrefsRow,
  type StaffDeviceTokenRow,
  type StaffSubscriptionRow,
} from "../_shared/staffPush.ts";
import { sendWebPush, type VapidDetails } from "../_shared/webpush.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export interface NotifyStaffAdminClient {
  claimNotificationLog(row: {
    booking_id: string | null;
    human_id: null;
    channel: "webpush" | "apns";
    trigger_type: string;
    status: "pending";
    dedupe_key: string | null;
  }): Promise<{ id: string | null; duplicate: boolean; errorMessage: string | null }>;
  updateNotificationLog(
    id: string,
    patch: { status: "sent" | "failed"; sent_at: string | null; error_message?: string | null },
  ): Promise<void>;
  loadAlertPrefs(): Promise<StaffAlertPrefsRow[]>;
  loadWebPushSubscriptions(): Promise<StaffSubscriptionRow[]>;
  deleteWebPushSubscriptions(ids: string[]): Promise<void>;
  markWebPushSubscriptionsUsed(ids: string[], usedAt: string): Promise<void>;
  bumpWebPushSubscriptionFailures(ids: string[], failureCount: number): Promise<void>;
  loadStaffDeviceTokens(): Promise<StaffDeviceTokenRow[]>;
  deleteDeviceTokens(ids: string[]): Promise<void>;
}

export interface NotifyStaffDeps {
  webPushEnabled(): boolean;
  apnsEnabled(): boolean;
  webhookSecret(): string | null;
  internalSecret(): string | null;
  vapid(): VapidDetails | null;
  apnsBundleId(): string | null;
  apnsSecrets(): { keyId: string; teamId: string; privateKeyPem: string } | null;
  makeAdminClient(): NotifyStaffAdminClient;
  sendWebPush(
    sub: { endpoint: string; p256dh: string; auth: string },
    body: string,
    vapid: VapidDetails,
  ): Promise<{ success?: boolean; gone?: boolean } | null>;
  sendApns(
    alert: ApnsAlert,
    secrets: { keyId: string; teamId: string; privateKeyPem: string },
  ): Promise<ApnsSendResult>;
  now(): Date;
}

function makeSupabaseAdminClient(): NotifyStaffAdminClient {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return {
    async claimNotificationLog(row) {
      const { data, error } = await supabase
        .from("notification_log")
        .insert(row)
        .select("id")
        .single();
      if (error) {
        if (error.code === "23505") {
          return { id: null, duplicate: true, errorMessage: null };
        }
        return { id: null, duplicate: false, errorMessage: error.message };
      }
      return { id: data?.id ?? null, duplicate: false, errorMessage: null };
    },
    async updateNotificationLog(id, patch) {
      await supabase.from("notification_log").update(patch).eq("id", id);
    },
    async loadAlertPrefs() {
      const { data } = await supabase
        .from("staff_alert_prefs")
        .select("user_id, messages, new_booking, cancellation, reschedule, new_client, waitlist");
      return (data ?? []) as StaffAlertPrefsRow[];
    },
    async loadWebPushSubscriptions() {
      const { data } = await supabase
        .from("staff_push_subscriptions")
        .select("id, user_id, endpoint, p256dh, auth, failure_count");
      return (data ?? []) as StaffSubscriptionRow[];
    },
    async deleteWebPushSubscriptions(ids) {
      await supabase.from("staff_push_subscriptions").delete().in("id", ids);
    },
    async markWebPushSubscriptionsUsed(ids, usedAt) {
      await supabase
        .from("staff_push_subscriptions")
        .update({ last_used_at: usedAt, failure_count: 0 })
        .in("id", ids);
    },
    async bumpWebPushSubscriptionFailures(ids, failureCount) {
      await supabase
        .from("staff_push_subscriptions")
        .update({ failure_count: failureCount })
        .in("id", ids);
    },
    async loadStaffDeviceTokens() {
      const { data } = await supabase
        .from("device_tokens")
        .select("id, user_id, role, apns_token, environment, bundle_id, last_seen_at, notifications_enabled")
        .eq("role", "staff")
        .eq("notifications_enabled", true);
      return (data ?? []) as StaffDeviceTokenRow[];
    },
    async deleteDeviceTokens(ids) {
      const { error } = await supabase.from("device_tokens").delete().in("id", ids);
      if (error) console.error("notify-staff: device token delete failed:", error.message);
    },
  };
}

const defaultDeps: NotifyStaffDeps = {
  webPushEnabled: () => (Deno.env.get("STAFF_PUSH_ENABLED") ?? "false").toLowerCase() === "true",
  apnsEnabled: () => iosPushEnabled(Deno.env.get("STAFF_APNS_ENABLED")),
  webhookSecret: () => Deno.env.get("WEBHOOK_SECRET") ?? null,
  internalSecret: () => Deno.env.get("SEND_INTERNAL_SECRET") ?? null,
  vapid: () => {
    const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
    const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");
    const subject = Deno.env.get("VAPID_SUBJECT") ?? "mailto:leam@leamonline.uk";
    if (!publicKey || !privateKey) return null;
    return { publicKey, privateKey, subject };
  },
  apnsBundleId: () => Deno.env.get("APNS_BUNDLE_ID")?.trim() || null,
  apnsSecrets: () => {
    const keyId = Deno.env.get("APNS_KEY_ID")?.trim() ?? "";
    const teamId = Deno.env.get("APNS_TEAM_ID")?.trim() ?? "";
    const privateKey = Deno.env.get("APNS_PRIVATE_KEY") ?? "";
    if (!keyId || !teamId || !privateKey.trim()) return null;
    return { keyId, teamId, privateKeyPem: normalisePem(privateKey) };
  },
  makeAdminClient: makeSupabaseAdminClient,
  sendWebPush,
  sendApns: (alert, secrets) => sendApnsAlert(alert, secrets),
  now: () => new Date(),
};

export function createNotifyStaffHandler(deps: NotifyStaffDeps) {
  return async function handleNotifyStaff(req: Request): Promise<Response> {
    try {
      // 0. Auth BEFORE dark-launch gates — never let unauthenticated callers
      // probe whether push switches are on or off. Accepts EITHER webhook Bearer OR x-internal-secret.
      const webhookSecret = deps.webhookSecret();
      const bearerOk =
        !!webhookSecret &&
        isAuthorizedWebhook(req.headers.get("Authorization"), webhookSecret);
      const internalOk = timingSafeEqualHeader(
        req.headers.get("x-internal-secret"),
        deps.internalSecret(),
      );
      if (!bearerOk && !internalOk) {
        return json({ error: "unauthorized" }, 401);
      }

      const webPushOn = deps.webPushEnabled();
      const apnsOn = deps.apnsEnabled();

      // 1. Dark-launch gates — silently do nothing until at least one channel is enabled.
      if (!webPushOn && !apnsOn) {
        return json({ skipped: true, reason: "STAFF_PUSH_ENABLED and STAFF_APNS_ENABLED are off" }, 200);
      }

      // 2. If Web Push is the only enabled channel, preserve 500 when VAPID keys are missing.
      const vapid = webPushOn ? deps.vapid() : null;
      if (webPushOn && !vapid && !apnsOn) {
        console.error("notify-staff: VAPID keys are not configured");
        return json({ error: "server misconfiguration: VAPID keys not set" }, 500);
      }

      // 3. Parse + validate.
      const payload = await req.json().catch(() => null);
      if (!payload || !isStaffEventType(payload.event_type)) {
        return json({ error: "invalid or missing event_type" }, 400);
      }
      const eventType = payload.event_type;
      const dedupeKey: string | null =
        typeof payload.dedupe_key === "string" && payload.dedupe_key
          ? payload.dedupe_key
          : null;
      const actorId: string | null =
        typeof payload.actor_id === "string" && payload.actor_id
          ? payload.actor_id
          : null;
      const context = (payload.context ?? {}) as Record<string, unknown>;
      const bookingId =
        typeof context.bookingId === "string" && context.bookingId
          ? context.bookingId
          : null;

      const derived = buildStaffPushMessage(eventType, context);
      const title = typeof payload.title === "string" && payload.title ? payload.title : derived.title;
      const body = typeof payload.body === "string" && payload.body ? payload.body : derived.body;
      const url = typeof payload.url === "string" && payload.url ? payload.url : derived.url;

      const admin = deps.makeAdminClient();
      const prefs = await admin.loadAlertPrefs();
      const prefsByUser = new Map<string, StaffAlertPrefsRow>();
      for (const p of prefs) {
        prefsByUser.set(p.user_id, p);
      }

      // ── Channel A: Web Push ────────────────────────────────
      let webSent = 0;
      let webFailed = 0;
      let webPruned = 0;
      let webCoalesced = false;
      let webError: string | null = null;

      if (webPushOn) {
        if (!vapid) {
          console.error("notify-staff: VAPID keys are not configured");
          webError = "vapid_not_configured";
        } else {
          const claim = await admin.claimNotificationLog({
            booking_id: bookingId,
            human_id: null,
            channel: "webpush",
            trigger_type: derived.triggerType,
            status: "pending",
            dedupe_key: dedupeKey,
          });
          if (claim.duplicate) {
            webCoalesced = true;
          } else {
            if (claim.errorMessage) {
              console.error("notify-staff: log insert failed:", claim.errorMessage);
            }
            const subs = await admin.loadWebPushSubscriptions();
            const recipients = selectRecipients(subs, prefsByUser, eventType, actorId);
            if (recipients.length === 0) {
              if (claim.id) {
                await admin.updateNotificationLog(claim.id, {
                  status: "sent",
                  sent_at: deps.now().toISOString(),
                });
              }
            } else {
              const pushBody = JSON.stringify({ title, body, url, tag: dedupeKey ?? undefined });
              const results = await Promise.all(
                recipients.map(async (sub) => {
                  try {
                    const res = await deps.sendWebPush(
                      { endpoint: sub.endpoint, p256dh: sub.p256dh!, auth: sub.auth! },
                      pushBody,
                      vapid,
                    );
                    return { sub, res };
                  } catch (err) {
                    console.error("notify-staff: send threw:", (err as Error).message);
                    return { sub, res: null };
                  }
                }),
              );

              const FAILURE_PRUNE_THRESHOLD = 5;
              const rec = reconcilePushDeliveries(results, FAILURE_PRUNE_THRESHOLD);
              webSent = rec.sent;
              webFailed = rec.failed;
              webPruned = rec.deadIds.length;

              if (rec.deadIds.length > 0) {
                await admin.deleteWebPushSubscriptions(rec.deadIds);
              }
              if (rec.usedIds.length > 0) {
                await admin.markWebPushSubscriptionsUsed(rec.usedIds, deps.now().toISOString());
              }
              for (const { failureCount, ids } of rec.bumps) {
                await admin.bumpWebPushSubscriptionFailures(ids, failureCount);
              }

              if (claim.id) {
                await admin.updateNotificationLog(claim.id, {
                  status: webSent > 0 ? "sent" : "failed",
                  sent_at: webSent > 0 ? deps.now().toISOString() : null,
                  error_message: webSent > 0 ? null : "All staff push deliveries failed",
                });
              }
            }
          }
        }
      }

      // ── Channel B: Native iOS APNs ─────────────────────────
      let apnsSummary: Record<string, unknown> | undefined;
      if (apnsOn) {
        const apnsMessage = buildStaffApnsMessage(eventType, {
          bookingDate: typeof context.bookingDate === "string" ? context.bookingDate : null,
          bookingId,
        });
        const apnsClaim = await admin.claimNotificationLog({
          booking_id: bookingId,
          human_id: null,
          channel: "apns",
          trigger_type: apnsMessage.triggerType,
          status: "pending",
          dedupe_key: dedupeKey ? `${dedupeKey}:apns` : null,
        });
        if (apnsClaim.duplicate) {
          apnsSummary = { coalesced: true, reason: "duplicate dedupe_key" };
        } else {
          if (apnsClaim.errorMessage) {
            console.error("notify-staff: apns log insert failed:", apnsClaim.errorMessage);
          }
          const bundleId = deps.apnsBundleId();
          const apnsSecrets = deps.apnsSecrets();
          if (!bundleId || !apnsSecrets) {
            if (apnsClaim.id) {
              await admin.updateNotificationLog(apnsClaim.id, {
                status: "failed",
                sent_at: null,
                error_message: "apns_not_configured",
              });
            }
            apnsSummary = { sent: 0, failed: 0, error: "apns_not_configured" };
          } else {
            const tokens = await admin.loadStaffDeviceTokens();
            const apnsRecipients = selectApnsRecipients(
              tokens,
              prefsByUser,
              eventType,
              actorId,
              bundleId,
              deps.now(),
            );
            if (apnsRecipients.length === 0) {
              if (apnsClaim.id) {
                await admin.updateNotificationLog(apnsClaim.id, {
                  status: "sent",
                  sent_at: deps.now().toISOString(),
                });
              }
              apnsSummary = { sent: 0, failed: 0, pruned: 0, reason: "no eligible recipients" };
            } else {
              let apnsSent = 0;
              let apnsFailed = 0;
              const invalidIds: string[] = [];

              await Promise.all(
                apnsRecipients.map(async (token) => {
                  try {
                    const res = await deps.sendApns(
                      {
                        deviceToken: token.apns_token,
                        environment: token.environment,
                        bundleId: token.bundle_id,
                        title: apnsMessage.title,
                        body: apnsMessage.body,
                        collapseId: dedupeKey ?? undefined,
                        data: apnsMessage.data,
                      },
                      apnsSecrets,
                    );
                    if (res.kind === "sent") {
                      apnsSent += 1;
                    } else if (res.kind === "invalid_token") {
                      apnsFailed += 1;
                      invalidIds.push(token.id);
                    } else {
                      apnsFailed += 1;
                    }
                  } catch (err) {
                    apnsFailed += 1;
                    if (err instanceof ApnsNotContactedError) {
                      console.error("notify-staff: apns send failed before Apple:", err.message);
                    } else {
                      console.error("notify-staff: apns send outcome unknown:", err instanceof Error ? err.message : String(err));
                    }
                  }
                }),
              );

              if (invalidIds.length > 0) {
                await admin.deleteDeviceTokens(invalidIds);
              }
              if (apnsClaim.id) {
                await admin.updateNotificationLog(apnsClaim.id, {
                  status: apnsSent > 0 ? "sent" : "failed",
                  sent_at: apnsSent > 0 ? deps.now().toISOString() : null,
                  error_message: apnsSent > 0 ? null : "All staff APNs deliveries failed",
                });
              }
              apnsSummary = { sent: apnsSent, failed: apnsFailed, pruned: invalidIds.length };
            }
          }
        }
      }

      if (webPushOn && webCoalesced && !apnsOn) {
        return json({ coalesced: true, reason: "duplicate dedupe_key" }, 200);
      }
      if (webPushOn && webError && !apnsOn) {
        return json({ error: "server misconfiguration: VAPID keys not set" }, 500);
      }

      return json({
        sent: webSent,
        failed: webFailed,
        pruned: webPruned,
        ...(webCoalesced ? { coalesced: true } : {}),
        ...(webError ? { web_error: webError } : {}),
        ...(apnsSummary ? { apns: apnsSummary } : {}),
      }, 200);
    } catch (err) {
      console.error("notify-staff error:", err);
      return json({ error: "internal error" }, 500);
    }
  };
}

export const handleNotifyStaff = createNotifyStaffHandler(defaultDeps);
