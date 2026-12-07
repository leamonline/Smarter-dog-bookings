/**
 * Pure helpers for merging the two applications' build output into one
 * deployment. Kept separate from the script that does the copying so the
 * decisions can be tested without touching a filesystem.
 */

/**
 * Booking surfaces that must not be crawled. They are private (auth-gated) and
 * were never indexed, so there is no stale listing that needs a `noindex` meta
 * tag to be read in order to be removed — disallowing is the simpler guard.
 */
export const BOOKING_DISALLOW_PREFIXES = [
  "/book",
  "/staff",
  "/stafflogin",
  "/customer",
  "/reset-password",
  "/app/",
];

/** Files the booking build must not contribute to the merged root. */
export const BOOKING_ROOT_EXCLUSIONS = new Set([
  // "/" is the marketing site. The booking shell has its own home at
  // /app/index.html, which vercel.json rewrites the booking routes to.
  "index.html",
  // The booking app's own robots.txt says `Disallow: /`. At the merged root
  // that would tell Google to drop the entire marketing site.
  "robots.txt",
]);

/**
 * The merged robots.txt: the website's, with the booking surfaces disallowed.
 *
 * RFC 9309 selects only the most-specific matching User-agent group, so a
 * dedicated crawler block (e.g. GPTBot, PerplexityBot) ignores `User-agent: *`
 * completely. Insert the booking Disallow lines INSIDE every User-agent group,
 * walking back over trailing blanks/comments so each block keeps its own
 * leading section comment (e.g. `# AI/LLM Crawlers`, `# Sitemaps`).
 */
export function mergeRobots(websiteRobots, prefixes = BOOKING_DISALLOW_PREFIXES) {
  const lines = websiteRobots.replace(/\r\n/g, "\n").split("\n");
  const disallow = prefixes.map((p) => `Disallow: ${p}`);

  const hasStarGroup = lines.some((l) => /^user-agent:\s*\*\s*$/i.test(l.trim()));
  if (!hasStarGroup) {
    throw new Error("website robots.txt has no `User-agent: *` group to extend");
  }

  const groupStarts = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^user-agent:/i.test(lines[i].trim())) {
      groupStarts.push(i);
    }
  }

  const out = [...lines];
  // Process in reverse index order so earlier splice indices remain valid.
  for (let g = groupStarts.length - 1; g >= 0; g--) {
    const start = groupStarts[g];
    let end = g + 1 < groupStarts.length ? groupStarts[g + 1] : out.length;

    // Walk back from the next User-agent / EOF over blank lines, comments, and
    // file-level Sitemap directives so they stay outside the trailing group.
    let insertAt = end;
    while (
      insertAt > start + 1 &&
      (out[insertAt - 1].trim() === "" ||
        out[insertAt - 1].trim().startsWith("#") ||
        /^sitemap:/i.test(out[insertAt - 1].trim()))
    ) {
      insertAt -= 1;
    }

    const existing = new Set(
      out.slice(start + 1, insertAt).map((l) => l.trim().toLowerCase()),
    );
    const missing = disallow.filter((line) => !existing.has(line.toLowerCase()));
    if (missing.length === 0) continue;

    const insertion = [
      ...(start === groupStarts[0]
        ? ["", "# Booking app surfaces — private, not for crawling."]
        : []),
      ...missing,
      ...(out[insertAt]?.trim() === "" ? [] : [""]),
    ];
    out.splice(insertAt, 0, ...insertion);
  }

  return out.join("\n");
}

/**
 * Paths present in both builds. Anything here would have one app silently
 * overwrite the other, so the build refuses unless it is a known exclusion.
 */
export function findCollisions(websitePaths, bookingPaths) {
  const website = new Set(websitePaths);
  return bookingPaths
    .filter((p) => website.has(p))
    .filter((p) => !BOOKING_ROOT_EXCLUSIONS.has(p))
    .sort();
}

/** True if this robots.txt would de-index the marketing site. */
export function disallowsEverything(robots) {
  return robots
    .replace(/\r\n/g, "\n")
    .split("\n")
    .some((l) => /^disallow:\s*\/\s*$/i.test(l.trim()));
}
