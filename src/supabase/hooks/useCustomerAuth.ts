import { useState, useEffect, useCallback, useRef } from "react";
import type { AuthError, Session, User } from "@supabase/supabase-js";
import { isPasswordPwned, hasPwnedWeakPasswordReason } from "../../utils/pwnedPassword";
import { customerSession } from "../customerSession";
import { customerSupabase as supabase } from "../customerClient";
import { linkCustomerToHuman, createPendingCustomer } from "../rpc";
import { normaliseUkMobile } from "../../utils/phone.js";
import { logger } from "../../lib/logger";
import { isCaptchaRejection, CAPTCHA_REJECTED_ERROR } from "../../lib/turnstile";
import type { Database } from "../database.types";

/** The customer-safe human projection link_customer_to_human returns. */
export type LinkedHumanRecord =
  Database["public"]["Functions"]["link_customer_to_human"]["Returns"][number];

/** Every action's failure shape: the auth error, or a short in-hook reason. */
export type CustomerAuthFailure = { error: AuthError | { message: string } | unknown };

export type CheckPhoneResult =
  | { on_file: boolean; has_password: boolean }
  | CustomerAuthFailure;

export type CustomerSignInResult =
  | { data: { user: User | null; session: Session | null; weakPassword?: unknown }; passwordCompromised: boolean }
  | CustomerAuthFailure;

export type VerifyOtpResult =
  | { data: { user: User | null; session: Session | null } }
  | CustomerAuthFailure;

/** customer-phone-on-file's JSON body. */
interface PhoneOnFileResponse {
  on_file?: boolean;
  has_password?: boolean;
}

/** The JSON body a non-2xx Edge Function response carries. */
interface PhoneOnFileErrorBody {
  error?: string;
}

const OTP_SEND_ERROR =
  "Could not send your login code. Please check your number and try again.";
const OTP_VERIFY_ERROR =
  "That code did not work. Please check it and try again.";
const PHONE_FORMAT_ERROR =
  "Please enter a valid UK mobile number, for example 07700 900123.";
const PHONE_RATE_LIMITED_ERROR =
  "Too many attempts. Please wait a minute and try again.";
// Deliberately generic so it never reveals whether a number has a password
// set (or even exists). Always offers the code fallback as the way through.
const PASSWORD_LOGIN_ERROR =
  "That number and password don't match. Try again, or get a code by text.";

/**
 * Customer authentication: phone + password, with SMS OTP as the
 * first-login / forgot-password path.
 *
 * Uses a SEPARATE Supabase client (customerClient) with its own
 * storage key so staff and customer sessions don't conflict.
 *
 * The login page is phone-first:
 *   1. checkPhone(phone)            → { on_file, has_password } (NO SMS)
 *   2a. has_password               → signInWithPassword(password)
 *   2b. on_file && !has_password   → sendOtp() → verifyOtp(code)  (first login)
 *   2c. "forgot password"          → sendOtp() → verifyOtp(code, { isReset })
 *
 * After any successful sign-in (password or OTP), the SIGNED_IN event
 * runs link_customer_to_human() via applySession(), which:
 *   • runs as SECURITY DEFINER (bypasses RLS for the lookup)
 *   • derives the lookup phone from auth.users.phone for the calling
 *     auth.uid() — never trusts caller-supplied input (issue #92)
 *   • finds the human row by phone number (normalises +44 ↔ 07)
 *   • sets humans.customer_user_id = auth.uid() on first login
 *   • returns customer-safe fields PLUS has_password, derived live from
 *     auth.users.encrypted_password
 *
 * `hasPassword` (read off the linked record) and the transient
 * `mustSetPassword` flag (set after a forgot-password OTP verify) drive
 * the required set-password gate in CustomerApp.
 */
export function useCustomerAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [humanRecord, setHumanRecord] = useState<LinkedHumanRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [phone, setPhone] = useState("");
  // Authoritative copy of the normalised phone. checkPhone sets this
  // synchronously so a follow-up sendOtp/signInWithPassword in the SAME
  // tick (the first-login path sends an OTP immediately after the check)
  // reads the right number — the `phone` state setter is async and would
  // still be empty here. `phone` state stays for display only.
  const phoneRef = useRef("");
  // Transient: true after a "forgot password" OTP verify, so the
  // set-password gate forces a NEW password even though the account
  // already has one (has_password stays true). In-memory only — if the
  // tab is closed mid-reset, the old password simply still works.
  const [mustSetPassword, setMustSetPassword] = useState(false);
  // True when the password the customer just signed in with is known to be
  // compromised (HaveIBeenPwned, or the server's own weakPassword warning).
  // Drives the breach-specific copy on the forced set-password gate.
  const [passwordCompromised, setPasswordCompromised] = useState(false);

  /**
   * Look up — and permanently link — the human record for the
   * authenticated user.  Uses the server-side RPC so the binding
   * is atomic and cannot be replicated from the client. The RPC
   * derives the lookup phone from auth.users.phone for the calling
   * auth.uid(); it takes no arguments.
   */
  const linkHumanRecord = useCallback(async (): Promise<LinkedHumanRecord | null> => {
    if (!supabase) return null;

    const { data, error: rpcErr } = await linkCustomerToHuman(supabase);

    if (rpcErr) throw rpcErr;

    // The RPC returns customer-safe human fields — Supabase surfaces this as an array.
    if (!data || data.length === 0) {
      logger.warn("No human record found or already claimed for current user", {
        tags: { hook: "useCustomerAuth", op: "linkHumanRecord" },
      });
      return null;
    }

    return data[0] as LinkedHumanRecord;
  }, []);

  // Login attempts can be superseded before there is a session. Profile
  // refreshes can overlap within a single session. Neither advances auth.
  const generation = useRef(0);
  const loginRun = useRef(0);
  const linkRun = useRef(0);
  const active = useRef<Session | null>(null);
  const linked = useRef<string | undefined>(undefined);
  const [phase, setPhase] = useState<
    "initialising" | "linking" | "ready" | "refreshing" | "signedOut" | "unavailable" | "expired"
  >("initialising");
  const loading = phase === "initialising" || phase === "linking" || phase === "refreshing";
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) {
      setPhase("unavailable");
      return;
    }
    const client = supabase;
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;
    let expiry: ReturnType<typeof setTimeout>;
    const initial = ++generation.current;

    function invalidate() {
      clearTimeout(timeout);
      clearTimeout(expiry);
      generation.current++;
      loginRun.current++;
      active.current = null;
      linked.current = undefined;
      customerSession.apply(null);
    }

    function reset(status: "unavailable" | "expired" | "signedOut") {
      invalidate();
      setHumanRecord(null);
      setUser(null);
      setPhase(status);
    }

    function watch(run: number) {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (run === generation.current) reset("unavailable");
      }, 5000);
    }

    // The SDK normally refreshes before expiry. If it did not (e.g. a
    // suspended tab), close the portal and let getSession try restoration.
    function restore(refreshing: boolean) {
      const run = generation.current;
      watch(run);
      void client.auth.getSession().then(({ data, error }) => {
        if (run !== generation.current) return;
        if (error) reset(refreshing ? "expired" : "unavailable");
        else applySession(data?.session ?? null, refreshing);
      }).catch(() => {
        if (run === generation.current) reset("unavailable");
      });
    }

    function applySession(session: Session | null, refreshing = false) {
      if (cancelled) return;
      if (!session?.user?.id || !session.access_token) {
        reset(refreshing ? "expired" : "signedOut");
        return;
      }
      clearTimeout(expiry);
      if (session.expires_at != null) {
        const remaining = session.expires_at * 1000 - Date.now();
        if (remaining <= 0) {
          reset("expired");
          return;
        }
        expiry = setTimeout(() => {
          if (active.current !== session) return;
          reset("expired");
          setPhase("refreshing");
          restore(true);
        }, Math.min(remaining, 2147483647));
      }
      const previous = active.current;
      active.current = session;
      setUser(session.user);
      // Focus, INITIAL_SESSION and ordinary token rotation need no new
      // lookup or wizard remount, even while a link is pending.
      if (previous?.user.id === session.user.id && previous.user.phone === session.user.phone) {
        customerSession.apply(session, linked.current);
        return;
      }
      if (previous) {
        loginRun.current++;
        setMustSetPassword(false);
        setPasswordCompromised(false);
      }
      const run = ++generation.current;
      linked.current = undefined;
      customerSession.apply(session);
      setHumanRecord(null);
      setPhase("linking");
      watch(run);
      setTimeout(async () => {
        if (run !== generation.current) return;
        try {
          const human = session?.user.phone ? await linkHumanRecord() : null;
          if (run !== generation.current) return;
          linked.current = human?.id;
          customerSession.apply(active.current, human?.id);
          setHumanRecord(human);
          setPhase("ready");
        } catch {
          if (run !== generation.current) return;
          logger.error("Customer identity lookup failed", new Error("Identity unavailable"), {
            tags: { hook: "useCustomerAuth", op: "applySession" },
          });
          active.current = null;
          customerSession.apply(null);
          setPhase("unavailable");
        } finally {
          if (run === generation.current) clearTimeout(timeout);
        }
      }, 0);
    }

    setPhase("initialising");
    customerSession.onExpired = () => reset("expired");
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      // INITIAL_SESSION is also a startup snapshot. Only the first
      // snapshot may win, and neither can override a later event.
      if (cancelled || (event === "INITIAL_SESSION" && generation.current !== initial)) return;
      if (event === "SIGNED_OUT") {
        setMustSetPassword(false);
        setPasswordCompromised(false);
      }
      applySession(session);
    });
    if (initial === generation.current) restore(false);

    return () => {
      cancelled = true;
      invalidate();
      customerSession.onExpired = undefined;
      subscription.unsubscribe();
    };
  }, [attempt, linkHumanRecord]);

  /**
   * Pre-flight phone check — NO SMS. Asks the salon's database (via the
   * rate-limited customer-phone-on-file Edge Function) whether the phone
   * is on file and whether its account already has a password. The login
   * page uses the answer to decide: password field (returning), text-a-code
   * (first login), or "not on file" error.
   *
   * Going through the Edge Function rather than the RPC directly is what
   * enforces the rate cap (the RPC is service_role only). captchaToken is
   * the Cloudflare Turnstile token, kept for the follow-up auth call.
   *
   * Returns { on_file, has_password } on success, or { error } on failure.
   */
  const checkPhone = useCallback(async (phoneNumber: string): Promise<CheckPhoneResult> => {
    if (!supabase) {
      setError("Not connected.");
      return { error: { message: "Offline" } };
    }
    const normalisedPhone = normaliseUkMobile(phoneNumber);
    if (!normalisedPhone) {
      setError(PHONE_FORMAT_ERROR);
      return { error: { message: "Invalid phone number" } };
    }
    setError(null);
    const request = ++loginRun.current;
    phoneRef.current = normalisedPhone;
    setPhone(normalisedPhone);

    const { data: lookupData, error: lookupErr } = await supabase.functions
      .invoke<PhoneOnFileResponse>("customer-phone-on-file", {
        body: { phone: normalisedPhone },
      });

    if (request !== loginRun.current) return { error: { message: "Login changed" } };
    if (lookupErr) {
      // Supabase wraps non-2xx responses in FunctionsHttpError. Pull the
      // JSON body off so we can show a tailored message for the rate-limit
      // case instead of a generic failure.
      let errPayload: PhoneOnFileErrorBody | null = null;
      try {
        errPayload = await lookupErr.context?.json?.();
      } catch {
        // ignore — fall through to status check below
      }
      if (request !== loginRun.current) return { error: { message: "Login changed" } };
      if (errPayload?.error === "rate_limited") {
        setError(PHONE_RATE_LIMITED_ERROR);
        return { error: { message: "Rate limited" } };
      }
      // Common deployment slip: the Edge Function is not deployed yet
      // (Supabase returns 404 / FunctionsRelayError).
      const status = lookupErr.context?.status;
      const name = lookupErr.name || "";
      const looksLikeMissingFn =
        status === 404 ||
        name === "FunctionsRelayError" ||
        name === "FunctionsFetchError";
      if (looksLikeMissingFn) {
        logger.error(
          "customer-phone-on-file Edge Function not reachable. Did you deploy it to the expected Supabase project?",
          lookupErr,
          {
            tags: { hook: "useCustomerAuth", op: "checkPhone" },
            extra: { errPayload },
          },
        );
        setError(
          "Login service isn't available right now. Please contact the salon.",
        );
        return { error: lookupErr };
      }
      logger.error("customer-phone-on-file function error", lookupErr, {
        tags: { hook: "useCustomerAuth", op: "checkPhone" },
        extra: { errPayload },
      });
      setError(OTP_SEND_ERROR);
      return { error: lookupErr };
    }

    if (!lookupData?.on_file) {
      // Not an error any more — an unknown number is the entry point to
      // self-signup ("Join the Pack"). The login page offers to register
      // it rather than showing a dead-end. No setError here.
      return { on_file: false, has_password: false };
    }

    // has_password may be undefined if an older Edge Function build is still
    // live (returns { on_file } only). Treat undefined as false → the
    // customer gets the code path, which still works and puts them on the
    // password track for next time. Safe default.
    return {
      on_file: true,
      has_password: lookupData.has_password === true,
    };
  }, []);

  /**
   * Send an SMS OTP to the already-checked phone (set by checkPhone).
   * Twilio sends only happen here, after checkPhone has confirmed the
   * number is on file. captchaToken comes from the Turnstile widget.
   */
  const sendOtp = useCallback(async (captchaToken?: string | null): Promise<{ success: true } | CustomerAuthFailure> => {
    if (!supabase) {
      setError("Not connected.");
      return { error: { message: "Offline" } };
    }
    const targetPhone = phoneRef.current;
    if (!targetPhone) {
      setError(PHONE_FORMAT_ERROR);
      return { error: { message: "No phone" } };
    }
    setError(null);

    const otpOptions = captchaToken ? { options: { captchaToken } } : {};
    const request = ++loginRun.current;
    const { error: err } = await supabase.auth.signInWithOtp({
      phone: targetPhone,
      ...otpOptions,
    });
    if (request !== loginRun.current) return { error: { message: "Login changed" } };

    if (err) {
      logger.error("Customer OTP send failed", err, {
        tags: { hook: "useCustomerAuth", op: "sendOtp" },
      });
      // OTP_SEND_ERROR asks the customer to check their number. If the captcha
      // was what GoTrue refused, their number was never the problem and we
      // would be sending them to edit a perfectly good phone number.
      setError(isCaptchaRejection(err.message) ? CAPTCHA_REJECTED_ERROR : OTP_SEND_ERROR);
      return { error: err };
    }

    setOtpSent(true);
    return { success: true };
  }, []);

  /**
   * Sign in a returning customer with phone + password. The phone was
   * set by checkPhone. captchaToken is required when project-wide captcha
   * protection is on under Authentication -> Attack Protection — Supabase
   * rejects the call without it, and ignores it entirely when the setting is
   * off. Do not assert the current state here; run `npm run check:captcha`,
   * which probes the live project. On success the SIGNED_IN event links the
   * human record via applySession; on failure we show a deliberately generic
   * error.
   */
  const signInWithPassword = useCallback(async (password: string, captchaToken?: string | null): Promise<CustomerSignInResult> => {
    if (!supabase) {
      setError("Not connected.");
      return { error: { message: "Offline" } };
    }
    const targetPhone = phoneRef.current;
    if (!targetPhone) {
      setError(PHONE_FORMAT_ERROR);
      return { error: { message: "No phone" } };
    }
    setError(null);

    const request = ++loginRun.current;
    const { data, error: err } = await supabase.auth.signInWithPassword({
      phone: targetPhone,
      password,
      ...(captchaToken ? { options: { captchaToken } } : {}),
    });
    if (request !== loginRun.current) return { error: { message: "Login changed" } };

    if (err) {
      // A wrong password is a customer typing, not an application fault:
      // keep it out of the error tracker so real failures stand out.
      const wrongPassword =
        (err as { code?: string }).code === "invalid_credentials" ||
        /invalid login credentials/i.test(err.message ?? "");
      if (wrongPassword) {
        logger.warn("Customer password sign-in rejected: invalid credentials", {
          tags: { hook: "useCustomerAuth", op: "signInWithPassword" },
        });
      } else {
        logger.error("Customer password sign-in failed", err, {
          tags: { hook: "useCustomerAuth", op: "signInWithPassword" },
        });
      }
      // Same trap as the staff page: a captcha rejection is not a wrong
      // password, and this path also clears the password field, so the customer
      // would retype a correct password indefinitely with nobody to ask.
      setError(isCaptchaRejection(err.message) ? CAPTCHA_REJECTED_ERROR : PASSWORD_LOGIN_ERROR);
      return { error: err };
    }

    // Leaked-password check at sign-in. Supabase's own protection (a Pro
    // feature) would return data.weakPassword here; on any plan we also run
    // the same k-anonymity HaveIBeenPwned check the set-password gate uses.
    // A hit raises a non-blocking dashboard warning rather than hard-blocking
    // the customer from booking. Fails open: a network blip never blocks sign-in.
    const compromised =
      hasPwnedWeakPasswordReason(
        (data as { weakPassword?: { reasons?: unknown } } | null)?.weakPassword,
      ) || (await isPasswordPwned(password));
    if (request !== loginRun.current) return { error: { message: "Login changed" } };
    if (compromised) {
      logger.warn("Customer signed in with a known-breached password", {
        tags: { hook: "useCustomerAuth", op: "signInWithPassword" },
      });
      setPasswordCompromised(true);
    }

    return { data, passwordCompromised: compromised };
  }, []);

  // Verify the OTP code. Pass { isReset: true } from the forgot-password
  // path so the set-password gate forces a NEW password afterwards.
  const verifyOtp = useCallback(
    async (code: string, { isReset = false }: { isReset?: boolean } = {}): Promise<VerifyOtpResult> => {
      if (!supabase) {
        setError("Not connected.");
        return { error: { message: "Offline" } };
      }
      setError(null);

      const request = ++loginRun.current;
      const { data, error: err } = await supabase.auth.verifyOtp({
        phone: phoneRef.current,
        token: code,
        type: "sms",
      });
      if (request !== loginRun.current) return { error: { message: "Login changed" } };

      if (err) {
        logger.error("Customer OTP verification failed", err, {
          tags: { hook: "useCustomerAuth", op: "verifyOtp" },
        });
        setError(OTP_VERIFY_ERROR);
        return { error: err };
      }

      if (isReset) setMustSetPassword(true);

      // SIGNED_IN owns the link, including for OTP.
      return { data };
    },
    [],
  );

  // Re-fetch the linked human record (e.g. after the onboarding gate or the
  // set-password gate saves) so the rest of the app sees the fresh values —
  // including has_password — without a full reload. Re-runs the same
  // SECURITY DEFINER link RPC.
  const refreshHumanRecord = useCallback(async (): Promise<LinkedHumanRecord | null> => {
    const run = generation.current;
    if (!active.current) return null;
    const request = ++linkRun.current;
    let human;
    try {
      human = await linkHumanRecord();
    } catch {
      if (generation.current === run && request === linkRun.current) {
        logger.error("Customer identity refresh failed", new Error("Identity unavailable"), {
          tags: { hook: "useCustomerAuth", op: "refreshHumanRecord" },
        });
      }
      return null;
    }
    if (generation.current !== run || request !== linkRun.current) return null;
    linked.current = human?.id;
    customerSession.apply(active.current, human?.id);
    setHumanRecord(human);
    return human;
  }, [linkHumanRecord]);

  // First step of self-signup: create the pending "shell" humans row for a
  // freshly-verified phone that has no record yet, then refresh so the rest
  // of the app sees the linked (pending) record. Idempotent server-side.
  const createPendingHuman = useCallback(async (): Promise<LinkedHumanRecord | null> => {
    if (!supabase || !active.current) return null;
    const run = generation.current;
    const { error: rpcErr } = await createPendingCustomer(supabase);
    if (generation.current !== run) return null;
    if (rpcErr) {
      logger.error("create_pending_customer RPC error", rpcErr, {
        tags: { hook: "useCustomerAuth", op: "createPendingHuman" },
      });
      return null;
    }
    return refreshHumanRecord();
  }, [refreshHumanRecord]);

  const clearMustSetPassword = useCallback(() => {
    setMustSetPassword(false);
    setPasswordCompromised(false);
  }, []);

  const clearPasswordCompromised = useCallback(() => {
    setPasswordCompromised(false);
  }, []);

  const openChangePassword = useCallback(() => {
    setMustSetPassword(true);
  }, []);

  // Intentionally preserves passwordCompromised so backing out keeps the
  // dashboard banner visible until the customer dismisses or updates it.
  const cancelChangePassword = useCallback(() => {
    setMustSetPassword(false);
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    if (!supabase) return;
    generation.current++;
    loginRun.current++;
    active.current = null;
    linked.current = undefined;
    customerSession.apply(null);
    setPhase("signedOut");
    setUser(null);
    setHumanRecord(null);
    setOtpSent(false);
    setPhone("");
    phoneRef.current = "";
    setMustSetPassword(false);
    setPasswordCompromised(false);
    const run = generation.current;
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError && run === generation.current) setPhase("unavailable");
    } catch {
      if (run === generation.current) setPhase("unavailable");
    }
  }, []);

  // Reset to phone-entry step
  const resetOtp = useCallback(() => {
    loginRun.current++;
    setOtpSent(false);
    setPhone("");
    phoneRef.current = "";
    setError(null);
    setMustSetPassword(false);
    setPasswordCompromised(false);
  }, []);

  return {
    user,
    configured: Boolean(supabase),
    phase,
    retrySession: () => setAttempt(n => n + 1),
    humanRecord,
    loading,
    error,
    otpSent,
    phone,
    // Derived live from the linked record (rides atomically with humanRecord,
    // so there's no separate state to race). undefined while unlinked.
    hasPassword: humanRecord?.has_password,
    mustSetPassword,
    passwordCompromised,
    checkPhone,
    sendOtp,
    signInWithPassword,
    verifyOtp,
    signOut,
    resetOtp,
    refreshHumanRecord,
    createPendingHuman,
    clearMustSetPassword,
    clearPasswordCompromised,
    openChangePassword,
    cancelChangePassword,
  };
}
