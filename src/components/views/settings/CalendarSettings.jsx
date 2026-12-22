// src/components/views/settings/CalendarSettings.jsx
// Staff settings tab for calendar sync — subscribe to a feed of all bookings.

import { useState, useCallback, useEffect } from "react";
import { useStaffCalendarFeed } from "../../../supabase/hooks/useStaffCalendarFeed";
import { logger } from "../../../lib/logger";
import { Button, Field, Input } from "../../ui/index.js";

// Says it is hidden in words, and fits the narrowest field, so nobody mistakes
// it for a link that has been cut off.
const HIDDEN_LINK = "Hidden ••••••••••••";

export function CalendarSettings() {
  const { getFeedSubscribeUrl, revokeToken } = useStaffCalendarFeed();
  const [feedUrl, setFeedUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  // The link is a password in all but name, so it starts hidden every time the
  // tab opens and nothing remembers that it was revealed.
  const [revealed, setRevealed] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const fetchToken = useCallback(async () => {
    setLoading(true);

    try {
      // Token fetch + webcal URL construction live in the hook; null means
      // unavailable client/env or a failed token (already logged).
      const webcalUrl = await getFeedSubscribeUrl();
      setFeedUrl(webcalUrl);
    } catch (err) {
      logger.error("Calendar settings error:", err);
    } finally {
      setLoading(false);
    }
  }, [getFeedSubscribeUrl]);

  useEffect(() => {
    fetchToken();
  }, [fetchToken]);

  const handleCopy = useCallback(async () => {
    if (!feedUrl) return;
    let ok = true;
    try {
      await navigator.clipboard.writeText(feedUrl);
    } catch {
      const input = document.createElement("input");
      input.value = feedUrl;
      document.body.appendChild(input);
      input.select();
      ok = document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopyFailed(!ok);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [feedUrl]);

  const handleRegenerate = useCallback(async () => {
    if (regenerating) return;
    setRegenerating(true);

    try {
      await revokeToken();
      setRevealed(false);
      await fetchToken();
    } catch (err) {
      logger.error("Regenerate error:", err);
    } finally {
      setRegenerating(false);
    }
  }, [regenerating, fetchToken, revokeToken]);

  return (
    <div className="space-y-6 animate-[fadeIn_0.2s_ease-in]">
      {/* Staff Calendar Feed */}
      <div className="bg-white border border-slate-200 rounded-card p-5 shadow-sm">
        <h3 className="text-[15px] font-bold text-slate-800 mb-1">Staff Calendar Feed</h3>
        <p className="text-body text-slate-500 mb-4 leading-relaxed">
          Subscribe to this link in your calendar app to see all salon bookings.
          The feed auto-updates so new bookings, changes, and cancellations will appear automatically.
        </p>

        {loading ? (
          <div className="text-ink-muted text-sm py-4">Loading feed URL...</div>
        ) : feedUrl ? (
          <>
            <p
              id="calendar-link-warning"
              className="mb-3 rounded-lg border border-brand-mustard-tint bg-feedback-warning-tint px-3 py-2 text-body font-semibold text-feedback-warning-ink"
            >
              Anyone who has this link can see the salon calendar, without signing in. Only share
              it with people who should see every booking. If it gets out, regenerate it below.
            </p>

            {/* The real link is only put in the page once Reveal is pressed. */}
            <Field label="Calendar link" className="mb-3">
              <Input
                type="text"
                readOnly
                value={revealed ? feedUrl : HIDDEN_LINK}
                aria-describedby="calendar-link-warning"
                className="w-full font-mono"
                onClick={(e) => { if (revealed) e.target.select(); }}
              />
            </Field>

            <div className="flex flex-wrap gap-2">
              <Button variant="strong" className="min-h-11" onClick={handleCopy}>
                {copied ? "Copied" : "Copy link"}
              </Button>
              <Button variant="ghost" className="min-h-11" onClick={() => setRevealed((on) => !on)}>
                {revealed ? "Hide link" : "Reveal link"}
              </Button>
              {/* A button, not an <a>: hovering a link prints its address, token
                  and all, in the corner of the browser. */}
              <Button
                variant="ghost"
                className="min-h-11"
                onClick={() => { window.location.href = feedUrl; }}
              >
                Open in Calendar App
              </Button>
            </div>
            <p role="status" className="sr-only">{copied ? "Calendar link copied" : ""}</p>
            {copyFailed && (
              <p role="alert" className="mt-2 text-body font-semibold text-brand-coral-text">
                Your browser wouldn't copy the link. Press Reveal link and copy it by hand.
              </p>
            )}

            {/* Regenerate */}
            <div className="border-t border-slate-100 pt-3 mt-3">
              <Button
                variant="quiet"
                className="-ml-4 min-h-11"
                onClick={handleRegenerate}
                disabled={regenerating}
              >
                {regenerating ? "Regenerating..." : "Regenerate URL (invalidates old link)"}
              </Button>
            </div>
          </>
        ) : (
          <div className="text-red-400 text-sm py-4">
            Unable to generate feed URL. Ensure Supabase is connected.
          </div>
        )}
      </div>

      {/* Platform instructions */}
      <div className="bg-white border border-slate-200 rounded-card p-5 shadow-sm">
        <h3 className="text-[15px] font-bold text-slate-800 mb-3">How to Subscribe</h3>
        <div className="space-y-3 text-body text-slate-600 leading-relaxed">
          <div>
            <span className="font-bold">Apple Calendar (iPhone/Mac):</span>{" "}
            Tap "Open in Calendar App" above, or go to Settings {"\u2192"} Calendar {"\u2192"} Accounts {"\u2192"} Add Account {"\u2192"} Other {"\u2192"} Add Subscribed Calendar, and paste the link.
          </div>
          <div>
            <span className="font-bold">Google Calendar:</span>{" "}
            Copy the link, go to Google Calendar {"\u2192"} Settings {"\u2192"} Add calendar {"\u2192"} From URL, and paste it.
            Note: Google Calendar refreshes external feeds approximately every 12 hours.
          </div>
          <div>
            <span className="font-bold">Outlook:</span>{" "}
            Copy the link, go to Outlook Calendar {"\u2192"} Add calendar {"\u2192"} Subscribe from web, and paste it.
          </div>
        </div>
      </div>

      {/* Customer info */}
      <div className="bg-sd-cloud-tint border border-slate-200 rounded-card p-5">
        <h3 className="text-[15px] font-bold text-slate-800 mb-1">Customer Calendar Sync</h3>
        <p className="text-body text-slate-500 leading-relaxed">
          Customers can add appointments to their personal calendar from the booking confirmation screen
          and their dashboard. Each customer gets their own feed URL that only shows their appointments.
        </p>
      </div>
    </div>
  );
}
