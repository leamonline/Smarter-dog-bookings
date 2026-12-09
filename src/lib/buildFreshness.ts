// Keeps the customer portal on the current build (docs/portal-freshness.md).
//
// Why this exists: in December 2026 a customer's phone was still running the
// June portal. That copy predates the date picker greying out full days, so it
// offered days the database then refused as "fully booked". June builds
// registered a service worker over the WHOLE origin ("/"). The customer portal
// has gone without one since September (the worker is staff-only, scoped to
// /staff/), but registrations made before then live on until something
// removes them, and while they run they decide which HTML a customer gets.
//
// Two defences, both customer-portal only:
//  1. removeLegacyServiceWorkers: unregister every registration that is not
//     the staff one, then reload once so the page comes from the network.
//  2. installBuildFreshnessCheck: each build writes /app/version.json with its
//     build id. The portal compares that with the id baked into its own
//     bundle on load, on return to the tab and every 15 minutes, and reloads
//     when they differ. It never reloads under the customer's fingers: a
//     mismatch the 15-minute timer finds while they are looking waits until
//     they next come back to the tab.
//
// Neither can reach a bundle that predates this file. They stop the NEXT
// stale copy, not the ones already out there.
import { safeGet, safeSet } from "./storage";

export const STAFF_SW_SCOPE_PATH = "/staff/";
export const VERSION_PATH = "/app/version.json";
export const CHECK_INTERVAL_MS = 15 * 60 * 1000;
const LEGACY_RELOAD_KEY = "sd.freshness.legacy-sw-reload";
const BUILD_RELOAD_KEY = "sd.freshness.build-reload";

/** The build id baked in by vite.config.js. Empty under the dev server and tests. */
export const BUILD_ID: string =
  import.meta.env.DEV || import.meta.env.MODE === "test" ? "" : (import.meta.env.VITE_BUILD_ID ?? "");

/** Any registration other than the staff worker's is a leftover. */
export function isLegacyScope(scope: string, origin: string): boolean {
  return scope !== `${origin}${STAFF_SW_SCOPE_PATH}`;
}

/**
 * Reload when the deployed build differs from ours — at most once per deployed
 * id per tab, so a version file that disagrees with the HTML it ships beside
 * (a half-propagated deploy, a cache in the way) cannot cause a reload loop.
 */
export function shouldReloadForBuild(
  localId: string,
  remoteId: string | null,
  alreadyTriedId: string | null,
): boolean {
  if (!localId || !remoteId) return false;
  if (remoteId === localId) return false;
  return alreadyTriedId !== remoteId;
}

interface FreshnessEnv {
  serviceWorker?: Pick<ServiceWorkerContainer, "getRegistrations" | "controller"> | null;
  origin: string;
  reload: () => void;
}

function browserEnv(): FreshnessEnv {
  return {
    serviceWorker: typeof navigator !== "undefined" && "serviceWorker" in navigator
      ? navigator.serviceWorker
      : null,
    origin: window.location.origin,
    reload: () => window.location.reload(),
  };
}

/**
 * Unregisters leftover service workers. Reloads once (per tab) when one of
 * them was serving this page, so the customer immediately gets the network
 * copy rather than whatever that worker had cached. Returns how many it removed.
 */
export async function removeLegacyServiceWorkers(env: FreshnessEnv = browserEnv()): Promise<number> {
  const container = env.serviceWorker;
  if (!container) return 0;
  let registrations: readonly ServiceWorkerRegistration[];
  try {
    registrations = await container.getRegistrations();
  } catch {
    return 0;
  }
  const legacy = registrations.filter((r) => isLegacyScope(r.scope, env.origin));
  if (legacy.length === 0) return 0;

  const results = await Promise.all(legacy.map((r) => r.unregister().catch(() => false)));
  const removed = results.filter(Boolean).length;

  // A controller that is not the staff worker can only belong to a leftover:
  // a /staff/-scoped worker never controls a /book page.
  const controlledByLegacy = Boolean(container.controller);
  if (removed > 0 && controlledByLegacy && safeGet("session", LEGACY_RELOAD_KEY) === null) {
    safeSet("session", LEGACY_RELOAD_KEY, "1");
    env.reload();
  }
  return removed;
}

export async function fetchDeployedBuildId(fetcher: typeof fetch = fetch): Promise<string | null> {
  try {
    const response = await fetcher(`${VERSION_PATH}?t=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) return null;
    const body = (await response.json()) as { buildId?: unknown };
    return typeof body.buildId === "string" && body.buildId ? body.buildId : null;
  } catch {
    return null;
  }
}

interface CheckOptions {
  localId?: string;
  intervalMs?: number;
  fetcher?: typeof fetch;
  reload?: () => void;
  doc?: Document;
  win?: Window;
}

/** Starts the version check. Returns a function that stops it (tests). */
export function installBuildFreshnessCheck(options: CheckOptions = {}): () => void {
  const localId = options.localId ?? BUILD_ID;
  if (!localId) return () => {};
  const doc = options.doc ?? document;
  const win = options.win ?? window;
  const reload = options.reload ?? (() => win.location.reload());
  const fetcher = options.fetcher ?? ((...args: Parameters<typeof fetch>) => win.fetch(...args));

  let pendingId: string | null = null;
  let checking = false;

  const reloadFor = (remoteId: string) => {
    safeSet("session", BUILD_RELOAD_KEY, remoteId);
    reload();
  };

  // `justReturned`: the check was started by the customer coming back to the
  // tab, a moment where they have not started typing yet, so a reload costs
  // them nothing. The same goes for page load (that is a return too) and for
  // a hidden tab. Only a mismatch found by the timer while they are looking
  // waits — until they next come back.
  const check = async (justReturned: boolean) => {
    if (checking) return;
    checking = true;
    try {
      const remoteId = await fetchDeployedBuildId(fetcher);
      if (!shouldReloadForBuild(localId, remoteId, safeGet("session", BUILD_RELOAD_KEY))) return;
      if (justReturned || doc.visibilityState === "hidden") reloadFor(remoteId as string);
      else pendingId = remoteId;
    } finally {
      checking = false;
    }
  };

  const onVisibility = () => {
    if (doc.visibilityState !== "visible") return;
    if (pendingId) {
      reloadFor(pendingId);
      return;
    }
    void check(true);
  };

  doc.addEventListener("visibilitychange", onVisibility);
  const timer = win.setInterval(() => void check(false), options.intervalMs ?? CHECK_INTERVAL_MS);
  void check(true);

  return () => {
    doc.removeEventListener("visibilitychange", onVisibility);
    win.clearInterval(timer);
  };
}
