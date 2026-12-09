/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Build id compared with /app/version.json (src/lib/buildFreshness.ts). */
  readonly VITE_BUILD_ID?: string;
}
