import assert from "node:assert/strict";
import { previewDataGuard, combinedBuildEnvironment } from "./preview-guard.mjs";

const ref = "btjnxvgkpdbfrrqxvkfj";
const key = (role, project = ref) => "test." +
  Buffer.from(JSON.stringify({ role, ref: project })).toString("base64url") + ".test";
const env = {
  VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "codex/604-staging-dashboard",
  VITE_SUPABASE_URL: "https://" + ref + ".supabase.co", VITE_SUPABASE_ANON_KEY: key("anon"),
  VITE_FORCE_OFFLINE: "0", VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED: "1",
};
assert.equal(previewDataGuard(env), null);
assert.equal(combinedBuildEnvironment(env).VITE_SUPABASE_URL, env.VITE_SUPABASE_URL);
for (const override of [
  { VERCEL_GIT_COMMIT_REF: "main" }, { VITE_SUPABASE_URL: "https://other.supabase.co" },
  { VITE_SUPABASE_ANON_KEY: key("service_role") }, { VITE_SUPABASE_ANON_KEY: key("anon", "other") },
  { VITE_SUPABASE_PUBLISHABLE_KEY: "other" }, { SKIP_BUILDS: "1" },
]) assert.ok(previewDataGuard({ ...env, ...override }));
const offline = { ...env, VITE_FORCE_OFFLINE: "1" };
assert.equal(previewDataGuard(offline), null);
assert.equal(combinedBuildEnvironment(offline).VITE_SUPABASE_URL, "");
