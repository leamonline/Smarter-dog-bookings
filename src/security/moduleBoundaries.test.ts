import { ESLint } from "eslint";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  areaOf,
  classifySpecifier,
  isAllowed,
  repositoryRoot,
} from "../../scripts/moduleBoundaries.mjs";

const probe = (areaPath: string) => path.join(repositoryRoot, areaPath);

describe("src module boundaries", () => {
  it("lets the UI reach data hooks and the engine, and stops it at the client", () => {
    expect(isAllowed("components", "supabase-hooks")).toBe(true);
    expect(isAllowed("components", "engine")).toBe(true);
    expect(isAllowed("components", "supabase")).toBe(false);
    expect(isAllowed("components", "data")).toBe(false);
    expect(isAllowed("components", "outside")).toBe(false);
    expect(isAllowed("engine", "constants")).toBe(true);
    expect(isAllowed("engine", "outside")).toBe(false);
    expect(isAllowed("engine", "supabase")).toBe(false);
    expect(isAllowed("constants", "types")).toBe(false);
    expect(isAllowed("types", "constants")).toBe(true);
    expect(isAllowed("hooks", "components")).toBe(false);
    expect(isAllowed("shell", "supabase")).toBe(true);
  });

  it("treats supabase/hooks as its own area and styles as assets", () => {
    expect(areaOf("src/supabase/hooks/useAuth.ts")).toBe("supabase-hooks");
    expect(areaOf("src/supabase/client.ts")).toBe("supabase");
    expect(areaOf("src/App.jsx")).toBe("shell");
    expect(areaOf("src/customer-portal.css")).toBe("asset");
    expect(areaOf("supabase/functions/_shared/channelPolicy.ts")).toBe("outside");
  });

  it("resolves extensionless database.types imports inside supabase", () => {
    const classified = classifySpecifier(
      probe("src/supabase/client.ts"),
      "./database.types",
    );
    expect(classified).toMatchObject({
      unresolved: false,
      from: "supabase",
      to: "supabase",
      allowed: true,
      target: "src/supabase/database.types.ts",
    });
  });

  it("warns on a forbidden import and still errors on the Debt #12 client ban", async () => {
    const eslint = new ESLint({ cwd: repositoryRoot });
    const [component] = await eslint.lintText(
      [
        'import { supabase } from "../supabase/client";',
        "export const probe = supabase;",
        "",
      ].join("\n"),
      { filePath: probe("src/components/boundaryProbe.jsx") },
    );
    const boundary = component.messages.filter((message) => message.ruleId === "smarter-dog/import-boundaries");
    const clientBan = component.messages.filter((message) => message.ruleId === "no-restricted-imports");
    expect(boundary.map((message) => message.severity)).toEqual([1]);
    expect(clientBan.map((message) => message.severity)).toEqual([2]);
    expect(component.errorCount).toBeGreaterThan(0);

    const [engine] = await eslint.lintText(
      [
        'import { SLOT_MINUTES } from "../constants/salon";',
        "export const probe = SLOT_MINUTES;",
        "",
      ].join("\n"),
      { filePath: probe("src/engine/boundaryProbe.ts") },
    );
    expect(engine.messages.filter((message) => message.ruleId === "smarter-dog/import-boundaries")).toEqual([]);
    expect(engine.errorCount).toBe(0);

    const [typeQuery] = await eslint.lintText(
      [
        'type Row = import("../supabase/transforms").Row;',
        "export type Probe = Row;",
        'export type Rpc = typeof import("../supabase/rpc");',
        'type Allowed = import("../constants/salon").Slot;',
        "export type Kept = Allowed;",
        "",
      ].join("\n"),
      { filePath: probe("src/engine/boundaryTypeProbe.ts") },
    );
    const typeWarnings = typeQuery.messages.filter((message) => message.ruleId === "smarter-dog/import-boundaries");
    expect(typeWarnings.map((message) => message.severity)).toEqual([1, 1]);
    expect(typeQuery.errorCount).toBe(0);

    const [testFile] = await eslint.lintText(
      [
        'import { supabase } from "../supabase/client";',
        "export const probe = supabase;",
        "",
      ].join("\n"),
      { filePath: probe("src/engine/boundaryProbe.test.ts") },
    );
    expect(testFile.messages.filter((message) => message.ruleId === "smarter-dog/import-boundaries")).toEqual([]);
  });
});
