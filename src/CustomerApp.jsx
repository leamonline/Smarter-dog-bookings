import { lazy, Suspense } from "react";
import { Navigate, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "./supabase/hooks/useCustomerAuth";
import { useCustomerProfileGate } from "./supabase/hooks/useCustomerProfileGate";
import { useCustomerSignupGate } from "./supabase/hooks/useCustomerSignupGate";
import { getCustomerAuthRouteState } from "./components/auth/routeGuards.js";
import { CustomerLoginPage } from "./components/auth/CustomerLoginPage.jsx";
import { LoadingSpinner } from "./components/ui/LoadingSpinner.jsx";
import { ErrorBoundary } from "./components/ui/ErrorBoundary.jsx";
import { NetworkOfflineBanner } from "./components/ui/NetworkOfflineBanner.jsx";
import { CenteredScreen } from "./components/ui/PageShell.jsx";
import { ToastProvider } from "./contexts/ToastContext.jsx";
import "./customer-portal.css";
import { useDocumentTitle } from "./hooks/useDocumentTitle.js";

// Keep account gates and route screens out of the sign-in download.
const CustomerDashboard = lazy(() =>
  import("./components/customer/CustomerDashboard.jsx").then((module) => ({ default: module.CustomerDashboard })),
);
const ProfileGate = lazy(() =>
  import("./components/customer/onboarding/ProfileGate.jsx").then((module) => ({ default: module.ProfileGate })),
);
const SetPasswordGate = lazy(() =>
  import("./components/customer/onboarding/SetPasswordGate.jsx").then((module) => ({ default: module.SetPasswordGate })),
);
const JoinThePackWelcome = lazy(() =>
  import("./components/customer/onboarding/JoinThePackWelcome.jsx").then((module) => ({ default: module.JoinThePackWelcome })),
);
const JoinThePackOnboarding = lazy(() =>
  import("./components/customer/onboarding/JoinThePackOnboarding.jsx").then((module) => ({ default: module.JoinThePackOnboarding })),
);
const PendingApprovalGate = lazy(() =>
  import("./components/customer/onboarding/PendingApprovalGate.jsx").then((module) => ({ default: module.PendingApprovalGate })),
);
const BookingWizard = lazy(() =>
  import("./components/customer/booking/BookingWizard").then((module) => ({ default: module.BookingWizard })),
);
const EmergencyRebookPage = lazy(() =>
  import("./components/customer/rebook/EmergencyRebookPage.jsx").then((module) => ({ default: module.EmergencyRebookPage })),
);

export default function CustomerApp() {
  // Wrap the whole app in ToastProvider so customer-facing save flows
  // (MyDetails, dogs, trusted humans) can confirm success or surface
  // failures alongside the existing inline portal-alert--error UI.
  return (
    <ToastProvider>
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner />}>
          <CustomerAppContent />
        </Suspense>
      </ErrorBoundary>
    </ToastProvider>
  );
}

function CustomerAppContent() {
  const location = useLocation();
  if (location.pathname === "/rebook" || location.pathname.startsWith("/rebook/")) {
    return (
      <Routes>
        <Route path="rebook/:token" element={<EmergencyRebookPage />} />
        <Route path="rebook" element={<EmergencyRebookPage />} />
      </Routes>
    );
  }
  return <CustomerAuthedApp />;
}

function CustomerAuthedApp() {
  const auth = useCustomerAuth();
  // Remount gates as well as routes. Late profile/signup reads must never
  // complete a different account's gates.
  return <CustomerRoutes key={auth.user?.id} auth={auth} />;
}

function CustomerRoutes({ auth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    humanRecord,
    loading,
    error,
    otpSent,
    phone,
    hasPassword,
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
  } = auth;

  // Profile-completion gate. Called unconditionally (rules of hooks); it
  // returns complete=true / loading=false while humanRecord is null, so it's
  // a no-op until there's a linked record to gate.
  const gate = useCustomerProfileGate(humanRecord);

  // Self-signup lifecycle gate (Join the Pack). Returns "approved" for every
  // staff-created / existing customer, so it's a no-op for them; only a
  // pending self-signup shell reads as "onboarding" / "pending".
  const signup = useCustomerSignupGate(humanRecord);

  const authRoute = getCustomerAuthRouteState({
    loading,
    user,
    location: {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
    },
    from: location.state?.from,
  });
  // The title follows the gate the render below resolves to, checked in the
  // SAME order as those early returns: the first gate that would render
  // decides, so a loading check further down never hides a screen already up.
  const titleAuth = (() => {
    if (authRoute.status === "loading") return "loading";
    if (authRoute.status === "login" || !user) return "out";
    if (!humanRecord) return "setup";
    if (hasPassword === false || mustSetPassword) return "setup";
    if (signup.loading) return "loading";
    if (signup.status === "onboarding" || signup.status === "pending") return "setup";
    if (gate.loading) return "loading";
    if (!gate.complete) return "setup";
    return "in";
  })();
  useDocumentTitle("customer", titleAuth);

  if (authRoute.status === "loading") {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <div className="w-full max-w-[400px] px-5 flex flex-col gap-4">
          <div className="h-8 w-40 mx-auto bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-4 w-32 mx-auto bg-slate-200 rounded animate-pulse" />
          <div className="h-48 bg-slate-200 rounded-xl animate-pulse" />
          <div className="h-12 bg-slate-200 rounded-lg animate-pulse" />
        </div>
      </CenteredScreen>
    );
  }

  if (auth.configured && (auth.phase === "unavailable" || auth.phase === "expired")) {
    return (
      <CenteredScreen>
        <div role="alert" className="wizard-card">
          <p>{auth.phase === "expired" ? "Your session has expired." : "We couldn’t check your account. Check your connection and try again."}</p>
          <button className="portal-btn" onClick={auth.retrySession}>Try again</button>
          <button className="portal-btn" onClick={signOut}>Sign out</button>
        </div>
      </CenteredScreen>
    );
  }

  if (authRoute.status === "redirect") {
    return (
      <Navigate
        to={authRoute.to}
        state={authRoute.state}
        replace
      />
    );
  }

  if (authRoute.status === "login") {
    return (
      <CustomerLoginPage
        onCheckPhone={checkPhone}
        onSendOtp={sendOtp}
        onSignInWithPassword={signInWithPassword}
        onVerifyOtp={verifyOtp}
        onResetOtp={resetOtp}
        otpSent={otpSent}
        phone={phone}
        error={error}
      />
    );
  }

  // Authenticated but no matching human — a brand-new customer. Offer to set
  // them up ("Join the Pack"): the CTA creates a pending shell record, after
  // which the normal gates (set password, then the signup questions) take over.
  if (!humanRecord) {
    return (
      <JoinThePackWelcome onStart={createPendingHuman} onSignOut={signOut} />
    );
  }

  // Authenticated + matched, but no password yet (first login) or a
  // forgot-password reset in progress — require a password before the
  // dashboard. This is what lets returning customers sign in with phone +
  // password instead of a paid SMS code every time.
  //
  // Fail open: only force the gate when has_password is explicitly false.
  // If it's undefined (older Edge Function build, or a link-RPC read error)
  // we skip the gate — a transient glitch must never trap a customer in a
  // lockout loop; the worst case is they keep using codes for now.
  if (hasPassword === false || mustSetPassword) {
    return (
      <SetPasswordGate
        mode={mustSetPassword ? "reset" : "set"}
        reason={passwordCompromised ? "breach" : undefined}
        username={user?.phone ?? phone}
        onCancel={hasPassword && passwordCompromised ? cancelChangePassword : undefined}
        onSignOut={signOut}
        onComplete={async () => {
          clearMustSetPassword();
          await refreshHumanRecord();
        }}
      />
    );
  }

  // Self-signup lifecycle (Join the Pack). A pending customer (approved_at
  // NULL) goes through the onboarding questions and then a "we're reviewing
  // you" hold — never the regular profile gate or dashboard. Approved /
  // existing customers read as "approved" and fall straight through.
  if (signup.loading) {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <div className="w-full max-w-[400px] px-5 flex flex-col gap-4">
          <div className="h-8 w-40 mx-auto bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-48 bg-slate-200 rounded-xl animate-pulse" />
          <div className="h-12 bg-slate-200 rounded-lg animate-pulse" />
        </div>
      </CenteredScreen>
    );
  }

  if (signup.status === "onboarding") {
    return (
      <JoinThePackOnboarding
        humanRecord={humanRecord}
        onSignOut={signOut}
        onComplete={async () => {
          await refreshHumanRecord();
          await signup.refresh();
        }}
      />
    );
  }

  if (signup.status === "pending") {
    return (
      <PendingApprovalGate
        claimsExisting={signup.claimsExisting}
        onSignOut={signOut}
        onRefresh={async () => {
          await refreshHumanRecord();
          await signup.refresh();
        }}
      />
    );
  }

  // Authenticated + matched, but profile incomplete — block the dashboard and
  // booking until name, surname, address and policy agreement are on file.
  if (gate.loading) {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <div className="w-full max-w-[400px] px-5 flex flex-col gap-4">
          <div className="h-8 w-40 mx-auto bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-48 bg-slate-200 rounded-xl animate-pulse" />
          <div className="h-12 bg-slate-200 rounded-lg animate-pulse" />
        </div>
      </CenteredScreen>
    );
  }

  if (!gate.complete) {
    return (
      <ProfileGate
        humanRecord={humanRecord}
        onSignOut={signOut}
        onComplete={async () => {
          // Refresh the app-wide humanRecord (so the dashboard shows the
          // freshly-entered name/address) before clearing the gate.
          await refreshHumanRecord();
          await gate.refresh();
        }}
      />
    );
  }

  // Authenticated + matched + complete profile
  return (
    <ErrorBoundary>
      <NetworkOfflineBanner />
      <Routes>
        <Route path="new" element={
          <BookingWizard
            humanRecord={humanRecord}
            onComplete={() => navigate("/")}
            onCancel={() => navigate("/")}
          />
        } />
        <Route path="*" element={
          <CustomerDashboard
            humanRecord={humanRecord}
            onSignOut={signOut}
            passwordCompromised={passwordCompromised}
            onChangePassword={openChangePassword}
            onDismissPasswordWarning={clearPasswordCompromised}
          />
        } />
      </Routes>
    </ErrorBoundary>
  );
}
