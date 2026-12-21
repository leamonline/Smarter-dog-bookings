import { useState } from "react";
import { useCustomerOnboardingActions } from "../../../supabase/hooks/useCustomerOnboardingActions";
import { useToast } from "../../../contexts/ToastContext.jsx";
import { CenteredScreen } from "../../ui/PageShell.jsx";
import { isPasswordPwned, hasPwnedWeakPasswordReason } from "../../../utils/pwnedPassword";
import { generatePassphrase } from "../../../utils/passphrase";
import { PawPrint, Eye, EyeOff, KeyRound, Sparkles } from "lucide-react";
import { Input } from "../../ui/index.js";

// Minimum we ask customers for. Kept gentle for a non-technical, mostly
// mobile audience (staff use 12). The Supabase project's own
// "Minimum password length" policy is the real floor — if it's set higher
// than this, updateUser() rejects and we surface that server message
// verbatim, so the two can never silently disagree.
const MIN_PASSWORD_LENGTH = 8;

const BREACHED_PASSWORD_ERROR =
  "That password appears on a public list of leaked passwords from other websites (common words, names and numbers often do), so it isn't safe to use. This doesn't mean Smarter Dog has had a data breach. Try three random words together — like muddy-paws-tuesday — or tap Suggest a password below.";
const PASSWORD_POLICY_ERROR =
  "That password doesn't meet our security requirements. Please choose a stronger one.";

/**
 * Blocking screen that requires a customer to set a password before they
 * reach the dashboard. Shown by CustomerApp when the account has no
 * password yet (first login), after a forgot-password code sign-in, or when
 * the customer chooses to change a flagged password from the dashboard banner.
 *
 * This is what lets returning customers sign in with phone + password
 * instead of a paid SMS code every time. It mirrors ProfileGate: it
 * replaces the dashboard until done, and on success calls onComplete()
 * (which refreshes the linked record — so has_password flips true — and
 * clears the transient reset flag).
 *
 * mode: "set"   → first time ("Set a password")
 *       "reset" → after forgot-password or banner click ("Set a new password")
 * reason: "breach" → opened because the password the customer signed in with
 *         is known to be compromised; the copy says so.
 * onCancel: optional callback when opened voluntarily from the breach banner,
 *         letting the customer return to booking without changing it yet.
 */
export function SetPasswordGate({ mode = "set", reason, username, onComplete, onCancel, onSignOut }) {
  const toast = useToast();
  const onboarding = useCustomerOnboardingActions();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [suggested, setSuggested] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const isReset = mode === "reset";
  const isBreach = reason === "breach";
  const heading = isReset ? "Set a new password" : "Set a password";
  const subtitle = isBreach
    ? "The password you signed in with appears on a public list of leaked passwords from other websites, so it isn't safe to keep. This doesn't mean Smarter Dog has had a data breach. Choose a new one below."
    : isReset
      ? "Choose a new password — you'll use it with your mobile number to sign in from now on."
      : "Set a password so next time you can sign in with just your mobile number and password — no waiting for a text.";

  const canSubmit =
    password.length >= MIN_PASSWORD_LENGTH && password === confirm && !saving;

  function handleSuggestPassword() {
    const passphrase = generatePassphrase();
    setPassword(passphrase);
    setConfirm(passphrase);
    setShow(true);
    setSuggested(true);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Please use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("Those passwords don't match. Please check and try again.");
      return;
    }
    if (!onboarding.connected) {
      setError("We couldn't save your password just now. Please try again.");
      return;
    }

    setSaving(true);

    // Free stand-in for Supabase's Pro-only leaked-password protection:
    // reject passwords known to be in a breach (HaveIBeenPwned, k-anonymity).
    // Fails open, so a network blip never blocks setting a password.
    if (await isPasswordPwned(password)) {
      setSaving(false);
      setError(BREACHED_PASSWORD_ERROR);
      return;
    }

    const { error: err } = await onboarding.setPassword(password);
    setSaving(false);

    if (err) {
      // weak_password also covers length/character rules. Only a confirmed
      // pwned reason establishes a breach. Any other server
      // message is surfaced verbatim so a stricter project-wide password
      // policy than our client check expects can never silently disagree.
      setError(
        err.code === "weak_password"
          ? (hasPwnedWeakPasswordReason(err) ? BREACHED_PASSWORD_ERROR : PASSWORD_POLICY_ERROR)
          : err.message || "We couldn't save your password. Please try again.",
      );
      return;
    }

    toast.show(
      isReset ? "Password updated" : "Password saved",
      "success",
    );
    await onComplete?.();
  }

  return (
    <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[460px] bg-white p-7 rounded-2xl border border-slate-200 shadow-sm"
      >
        <div className="text-center mb-5">
          <PawPrint size={32} className="text-brand-ink mx-auto mb-2" aria-hidden="true" />
          <h1 className="text-xl font-bold text-brand-ink font-display">
            {heading}
          </h1>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Read-only identifier the customer signs in with. Visible so they
            know which account this is, and — crucially — a real in-DOM
            input with autocomplete="username" so the browser's password
            manager attaches the phone number to the credential it offers to
            save. tabIndex={-1} + readOnly keep it informational, not an edit
            target. Rendered before the password fields so managers pair
            username → new-password in document order. */}
        {username && (
          <div className="mb-4">
            <label
              htmlFor="customer-username"
              className="text-body font-semibold text-[var(--color-ink)] block mb-1.5"
            >
              You&apos;re setting a password for
            </label>
            <input
              id="customer-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              readOnly
              tabIndex={-1}
              className="portal-input w-full bg-sd-cloud-tint text-slate-600"
            />
          </div>
        )}

        <fieldset className="mb-4">
          <legend className="text-body font-semibold text-[var(--color-ink)] mb-2">
            {isReset ? "New password" : "Password"}
          </legend>

          <div className="relative">
            <Input
              aria-label={isReset ? "New password" : "Password"}
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setSuggested(false);
                setError(null);
              }}
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              surface="paper" size="portal" className="w-full pr-11"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-ink)] bg-transparent border-none cursor-pointer p-1"
            >
              {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>

          <Input
            aria-label="Confirm password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              setSuggested(false);
              setError(null);
            }}
            placeholder="Type it again"
            surface="paper" size="portal" className="w-full mt-2"
          />

          <p className="text-body text-slate-500 mt-2 leading-relaxed">
            At least {MIN_PASSWORD_LENGTH} characters. Tip: three random words (like sunny-biscuit-park) are easy to remember and won&apos;t match common leaked passwords.
          </p>

          <button
            type="button"
            onClick={handleSuggestPassword}
            className="portal-btn portal-btn--secondary mt-3 w-full inline-flex items-center justify-center gap-2"
          >
            <Sparkles size={16} aria-hidden="true" />
            {suggested ? "Suggest another password" : "Suggest a password"}
          </button>

          {suggested && (
            <p role="status" className="text-body text-slate-600 mt-1.5 leading-relaxed">
              Suggested password filled in — use this one, tap again for another, or type your own.
            </p>
          )}
        </fieldset>

        {error && (
          <div role="alert" className="portal-alert portal-alert--error mb-3 text-body">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="portal-btn portal-btn--cta w-full inline-flex items-center justify-center gap-2"
          disabled={!canSubmit}
        >
          <KeyRound size={16} aria-hidden="true" />
          {saving ? "Saving…" : isReset ? "Save new password" : "Set password and continue"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="portal-btn portal-btn--secondary w-full mt-2.5"
          >
            Not now, back to booking
          </button>
        )}

        <button
          type="button"
          onClick={onSignOut}
          className="block mx-auto mt-3 text-body text-slate-500 bg-transparent border-none cursor-pointer font-semibold"
        >
          Sign out
        </button>
      </form>
    </CenteredScreen>
  );
}
