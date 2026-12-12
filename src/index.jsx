import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { OverlayProvider } from "react-aria";
import { LoadingSpinner } from "./components/ui/LoadingSpinner.jsx";
import { ErrorBoundary } from "./components/ui/ErrorBoundary.jsx";
import { supabaseConfigError } from "./supabase/client";
import { CustomerUnavailablePage } from "./components/CustomerUnavailablePage.jsx";
import { StaffMisconfiguredPage } from "./components/StaffMisconfiguredPage.jsx";
import { DevConnectionBanner } from "./components/dev/DevConnectionBanner.jsx";
import { initSentry, tagMount } from "./lib/sentry.js";
import { installChunkReloadHandler } from "./lib/chunkReload.js";
import { suppressIOSFocusZoom } from "./lib/iosFocusZoom.js";
import { resolveLegacyRedirect, resolveMount } from "./routing/entrypoints";
import { installBuildFreshnessCheck, removeLegacyServiceWorkers } from "./lib/buildFreshness";

initSentry();
installChunkReloadHandler();
// Before either app mounts, so the first focused field is already covered.
suppressIOSFocusZoom();

const App = lazy(() => import("./App.jsx"));
const CustomerApp = lazy(() => import("./CustomerApp.jsx"));
const ResetPasswordPage = lazy(() =>
  import("./components/auth/ResetPasswordPage.jsx").then((module) => ({
    // A prevented preload resolves the module to undefined. Rendering nothing
    // beats throwing "reading 'ResetPasswordPage'" through the whole tree
    // while the stale-chunk reload is already navigating away.
    default: module?.ResetPasswordPage ?? function MissingResetPassword() { return null; },
  })),
);

const { pathname, search, hash } = window.location;
const legacyRedirect = resolveLegacyRedirect(pathname);

if (legacyRedirect) {
  // An old /customer or bare staff URL. Vercel serves the same redirect, so
  // this mostly catches links already open in a browser. replace() rather than
  // assign() so Back doesn't bounce straight off the old URL again.
  window.location.replace(`${legacyRedirect}${search}${hash}`);
} else {
  // resolveLegacyRedirect returns null only for paths resolveMount can place,
  // which entrypoints.test.ts pins.
  const { mount, basename } = resolveMount(pathname);
  tagMount(mount);

  // Customers only: staff keep their installed PWA and its /staff/ worker.
  // A customer still holding a pre-September whole-site worker, or an old
  // bundle in a long-lived tab, is moved onto the current build.
  if (mount === "customer") {
    void removeLegacyServiceWorkers();
    installBuildFreshnessCheck();
  }

  const screen = () => {
    if (supabaseConfigError) {
      // No entrance hook mounts on these screens, so name them here (#1004).
      document.title =
        mount === "customer" ? "Booking unavailable · Smarter Dog Bookings" : "Setup problem · Smarter Dog";
      return mount === "customer" ? (
        <CustomerUnavailablePage />
      ) : (
        <StaffMisconfiguredPage />
      );
    }
    if (mount === "reset-password") return <ResetPasswordPage />;
    return mount === "customer" ? <CustomerApp /> : <App />;
  };

  // One router per entrance, each with its own basename: that is what lets the
  // absolute paths inside both apps ("/today", "/dogs/:id") stay as they are.
  createRoot(document.getElementById("root")).render(
    <BrowserRouter basename={basename}>
      <OverlayProvider>
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner />}>{screen()}</Suspense>
        </ErrorBoundary>
        <DevConnectionBanner />
      </OverlayProvider>
    </BrowserRouter>,
  );
}
