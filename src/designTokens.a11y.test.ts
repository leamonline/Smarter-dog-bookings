import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Check production CSS values, rather than documenting a second free-floating palette.
const css = readFileSync(new URL("./index.css", import.meta.url), "utf8");
const portal = readFileSync(new URL("./customer-portal.css", import.meta.url), "utf8");
const button = readFileSync(new URL("./components/ui/Button.jsx", import.meta.url), "utf8");

function literal(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  if (!match) throw new Error(`Expected literal colour token ${name}`);
  return match[1];
}
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [bright, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (bright + 0.05) / (dark + 0.05);
}

describe("calm look: contrast on every surface it sits on", () => {
  const calm = readFileSync(new URL("./calm-look.css", import.meta.url), "utf8");
  const value = (name: string) => {
    const match = calm.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
    if (!match) throw new Error(`Expected calm colour ${name}`);
    return match[1];
  };
  const surfaces = ["#FFFFFF", literal("color-brand-paper")];

  it.each([
    ["color-slate-500", 4.5],
    ["color-slate-600", 4.5],
    ["color-slate-700", 4.5],
    ["color-text-muted", 4.5],
    ["color-slate-400", 3], // control outlines, not text
  ])("%s is at least %s:1 on white and on paper", (name, minimum) => {
    for (const surface of surfaces) expect(contrast(value(name), surface)).toBeGreaterThanOrEqual(minimum);
  });

  it("keeps unselected and disabled labels readable on the grey track and fill", () => {
    expect(contrast(value("color-slate-600"), value("color-slate-200"))).toBeGreaterThanOrEqual(4.5);
  });

  it("applies nothing until a screen opts in", () => {
    const rules = calm.replace(/\/\*[\s\S]*?\*\//g, "").match(/^[^\s@}][^{]*(?=\{)/gm) ?? [];
    expect(rules.length).toBeGreaterThan(5);
    for (const selector of rules.flatMap((rule) => rule.split(/,\s*(?=:root)/))) {
      expect(selector.trim()).toMatch(/^:root\[data-look="calm"\]/);
    }
  });
});

describe("design system: WCAG AA text pairs", () => {
  it.each([
    ["dark coral danger", "color-brand-coral-dark", "#FFFFFF"],
    ["danger hover", "color-brand-coral-deep", "#FFFFFF"],
    ["solid success badge", "color-brand-green-600", "#FFFFFF"],
    ["WhatsApp link", "color-brand-whatsapp-dark", "#FFFFFF"],
    ["muted text on white", "color-text-muted", "#FFFFFF"],
    ["muted text on paper", "color-text-muted", "#F7EFE6"],
    ["portal yellow CTA", "color-brand-yellow", "#1F1F1F"],
    ["portal yellow CTA hover", "color-brand-yellow-dark", "#1F1F1F"],
    ["bright WhatsApp action", "color-brand-whatsapp", "#1F1F1F"],
  ])("%s remains at least 4.5:1", (_label, fg, bg) => {
    expect(contrast(literal(fg), bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("uses a contrasting focus/selected border and keeps decorative yellow separate", () => {
    expect(css).toContain("--color-border-focus: var(--color-brand-ink);");
    // Selection is brand blue (flyer visual language, decision 5); focus stays charcoal.
    expect(css).toMatch(/--color-border-accent: var\(--color-brand-cyan\);/);
    expect(contrast(literal("color-brand-cyan"), "#FFFFFF")).toBeGreaterThanOrEqual(3);
    expect(css).toContain("--color-border-accent-decorative: var(--color-brand-yellow);");
    expect(css).toMatch(/:focus-visible\s*\{\s*outline: 3px solid var\(--color-border-focus\)/);
  });

  it("uses readable action text in all three button systems", () => {
    expect(css).toContain("@apply bg-brand-coral-dark text-white");
    expect(button).toContain("bg-brand-coral-dark text-white border-transparent");
    expect(portal).toMatch(/\.portal-btn--danger\s*\{\s*background: var\(--color-brand-coral-dark\);/);
    expect(portal).toMatch(/\.portal-btn--cta\s*\{\s*background: var\(--color-brand-yellow\);\s*color: var\(--color-ink\)/);
    expect(portal).toMatch(/\.portal-btn--whatsapp\s*\{\s*background: var\(--color-brand-whatsapp\);\s*color: var\(--color-ink\)/);
  });
  it("keeps white text on staff messages readable", () => {
    const toast = readFileSync("src/contexts/ToastContext.jsx", "utf8");
    expect(toast).toContain('success: "bg-brand-teal-text text-white"');
    expect(toast).toContain('error: "bg-brand-coral-dark text-white"');
    // Darkens the button behind its white label; a white wash would fail.
    expect(toast).toContain("bg-black/20");
  });


  it("does not hide the only inline-link cue until hover", () => {
    expect(css).toContain("a:not([class]) { text-decoration: underline");
    expect(button).toContain("border-transparent underline underline-offset-2");
  });

  it("grows meaningful micro text and tappable controls on touch/small screens", () => {
    expect(css).toContain("--text-micro: 0.75rem;");
    expect(css).toContain("--text-caption: 0.75rem;");
    expect(css).toContain(".btn, .btn-pill { min-height: 44px; min-width: 44px; }");
    expect(portal).toContain(".portal-btn { min-height: 44px; min-width: 44px; }");
    expect(button).toContain("pointer-coarse:min-h-11 pointer-coarse:min-w-11");
  });
});
