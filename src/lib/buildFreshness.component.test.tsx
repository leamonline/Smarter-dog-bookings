import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchDeployedBuildId,
  installBuildFreshnessCheck,
  isLegacyScope,
  removeLegacyServiceWorkers,
  shouldReloadForBuild,
} from "./buildFreshness";

const ORIGIN = "https://smarterdog.vercel.app";

function versionResponse(buildId: unknown, ok = true) {
  return { ok, json: async () => ({ buildId }) } as unknown as Response;
}

function setVisibility(state: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
  document.dispatchEvent(new Event("visibilitychange"));
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  sessionStorage.clear();
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
});

describe("isLegacyScope", () => {
  it("keeps the staff worker and treats every other scope as a leftover", () => {
    expect(isLegacyScope(`${ORIGIN}/staff/`, ORIGIN)).toBe(false);
    expect(isLegacyScope(`${ORIGIN}/`, ORIGIN)).toBe(true);
    expect(isLegacyScope(`${ORIGIN}/book/`, ORIGIN)).toBe(true);
  });
});

describe("shouldReloadForBuild", () => {
  it("reloads when the deployed build differs, once per deployed id", () => {
    expect(shouldReloadForBuild("a", "b", null)).toBe(true);
    expect(shouldReloadForBuild("a", "b", "b")).toBe(false);
    expect(shouldReloadForBuild("a", "c", "b")).toBe(true);
  });

  it("never reloads on a match, a missing version file or an unknown local build", () => {
    expect(shouldReloadForBuild("a", "a", null)).toBe(false);
    expect(shouldReloadForBuild("a", null, null)).toBe(false);
    expect(shouldReloadForBuild("", "b", null)).toBe(false);
  });
});

describe("fetchDeployedBuildId", () => {
  it("reads buildId, bypassing every cache", async () => {
    const fetcher = vi.fn(async () => versionResponse("abc"));
    await expect(fetchDeployedBuildId(fetcher as unknown as typeof fetch)).resolves.toBe("abc");
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/^\/app\/version\.json\?t=\d+$/);
    expect(init).toEqual({ cache: "no-store" });
  });

  it("treats a failed or malformed response as unknown", async () => {
    const fail = vi.fn(async () => { throw new Error("offline"); });
    expect(await fetchDeployedBuildId(fail as unknown as typeof fetch)).toBeNull();
    expect(await fetchDeployedBuildId((async () => versionResponse("x", false)) as unknown as typeof fetch)).toBeNull();
    expect(await fetchDeployedBuildId((async () => versionResponse(42)) as unknown as typeof fetch)).toBeNull();
    expect(await fetchDeployedBuildId((async () => versionResponse("")) as unknown as typeof fetch)).toBeNull();
  });
});

describe("removeLegacyServiceWorkers", () => {
  const registration = (scope: string) => ({ scope, unregister: vi.fn(async () => true) });

  it("unregisters leftovers, keeps the staff worker, and reloads once when a leftover controlled the page", async () => {
    const legacy = registration(`${ORIGIN}/`);
    const staff = registration(`${ORIGIN}/staff/`);
    const reload = vi.fn();
    const env = {
      serviceWorker: {
        getRegistrations: async () => [legacy, staff] as unknown as ServiceWorkerRegistration[],
        controller: {} as ServiceWorker,
      },
      origin: ORIGIN,
      reload,
    };

    expect(await removeLegacyServiceWorkers(env)).toBe(1);
    expect(legacy.unregister).toHaveBeenCalledOnce();
    expect(staff.unregister).not.toHaveBeenCalled();
    expect(reload).toHaveBeenCalledOnce();

    // Same tab again (e.g. the browser kept the worker): no second reload.
    await removeLegacyServiceWorkers(env);
    expect(reload).toHaveBeenCalledOnce();
  });

  it("does not reload when nothing controlled the page", async () => {
    const reload = vi.fn();
    await removeLegacyServiceWorkers({
      serviceWorker: {
        getRegistrations: async () => [registration(`${ORIGIN}/`)] as unknown as ServiceWorkerRegistration[],
        controller: null,
      },
      origin: ORIGIN,
      reload,
    });
    expect(reload).not.toHaveBeenCalled();
  });

  it("is a no-op without service-worker support or leftovers", async () => {
    const reload = vi.fn();
    expect(await removeLegacyServiceWorkers({ serviceWorker: null, origin: ORIGIN, reload })).toBe(0);
    expect(
      await removeLegacyServiceWorkers({
        serviceWorker: {
          getRegistrations: async () => [registration(`${ORIGIN}/staff/`)] as unknown as ServiceWorkerRegistration[],
          controller: null,
        },
        origin: ORIGIN,
        reload,
      }),
    ).toBe(0);
    expect(reload).not.toHaveBeenCalled();
  });
});

describe("installBuildFreshnessCheck", () => {
  let stop: () => void = () => {};
  afterEach(() => stop());

  it("does nothing when the build id is unknown (dev server, tests)", async () => {
    const fetcher = vi.fn();
    stop = installBuildFreshnessCheck({ localId: "", fetcher: fetcher as unknown as typeof fetch });
    await flush();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("reloads at once when an out-of-date copy loads or the customer returns to it", async () => {
    const reload = vi.fn();
    stop = installBuildFreshnessCheck({
      localId: "old",
      fetcher: (async () => versionResponse("new")) as unknown as typeof fetch,
      reload,
    });
    await flush();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("holds a reload the timer finds while the customer is looking until they return", async () => {
    vi.useFakeTimers();
    try {
      const reload = vi.fn();
      let deployed = "old";
      const fetcher = vi.fn(async () => versionResponse(deployed));
      stop = installBuildFreshnessCheck({ localId: "old", fetcher: fetcher as unknown as typeof fetch, reload, intervalMs: 1000 });
      await vi.advanceTimersByTimeAsync(0);
      deployed = "new";
      await vi.advanceTimersByTimeAsync(1000);
      expect(fetcher).toHaveBeenCalledTimes(2);
      expect(reload).not.toHaveBeenCalled();

      setVisibility("hidden");
      expect(reload).not.toHaveBeenCalled();
      setVisibility("visible");
      expect(reload).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it("reloads straight away when the mismatch is found while the tab is hidden", async () => {
    const reload = vi.fn();
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    stop = installBuildFreshnessCheck({
      localId: "old",
      fetcher: (async () => versionResponse("new")) as unknown as typeof fetch,
      reload,
    });
    await flush();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("never loops: a tab that already reloaded for that build stays put", async () => {
    const reload = vi.fn();
    sessionStorage.setItem("sd.freshness.build-reload", "new");
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    stop = installBuildFreshnessCheck({
      localId: "old",
      fetcher: (async () => versionResponse("new")) as unknown as typeof fetch,
      reload,
    });
    await flush();
    expect(reload).not.toHaveBeenCalled();
  });

  it("leaves a current copy alone and re-checks on return to the tab", async () => {
    const reload = vi.fn();
    const fetcher = vi.fn(async () => versionResponse("same"));
    stop = installBuildFreshnessCheck({ localId: "same", fetcher: fetcher as unknown as typeof fetch, reload });
    await flush();
    setVisibility("hidden");
    setVisibility("visible");
    await flush();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(reload).not.toHaveBeenCalled();
  });

  it("checks again on the interval", async () => {
    vi.useFakeTimers();
    try {
      const fetcher = vi.fn(async () => versionResponse("same"));
      stop = installBuildFreshnessCheck({ localId: "same", fetcher: fetcher as unknown as typeof fetch, intervalMs: 1000 });
      await vi.advanceTimersByTimeAsync(3000);
      expect(fetcher).toHaveBeenCalledTimes(4);
    } finally {
      vi.useRealTimers();
    }
  });
});
