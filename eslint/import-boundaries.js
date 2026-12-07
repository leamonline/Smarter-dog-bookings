// Warn-only src/ import boundaries. This is a separate rule from core
// `no-restricted-imports` because that rule is already an error on
// src/components (Debt #12) and a later flat-config block would replace
// its options rather than add to them. Specifier globs also cannot tell
// src/hooks from src/supabase/hooks once folders sit at different depths.
// The allow matrix lives in scripts/moduleBoundaries.mjs, which the module
// map is generated from.
import path from "node:path";
import { classifySpecifier, isBoundaryExempt, repoRelative } from "../scripts/moduleBoundaries.mjs";

const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Warn when a src/ file imports an area the module map does not allow.",
    },
    schema: [],
    messages: {
      boundary:
        "Import crosses a module boundary: {{from}} → {{to}} ({{target}}). The module map does not allow this. See docs/architecture/module-map.md.",
    },
  },
  create(context) {
    const rawFilename = context.filename ?? context.getFilename();
    const filename = rawFilename && rawFilename !== "<text>" && rawFilename !== "<input>"
      ? path.resolve(rawFilename)
      : "";
    if (!filename || isBoundaryExempt(repoRelative(filename))) {
      return {};
    }

    function stringLiteral(node) {
      if (!node) return null;
      if (node.type === "Literal" && typeof node.value === "string") {
        return { node, value: node.value };
      }
      if (node.type === "TSLiteralType") return stringLiteral(node.literal);
      return null;
    }

    function check(node, specifier) {
      const classified = classifySpecifier(filename, specifier);
      if (!classified || classified.unresolved || classified.allowed) return;
      context.report({
        node,
        messageId: "boundary",
        data: {
          from: classified.from,
          to: classified.to,
          target: classified.target,
        },
      });
    }

    return {
      ImportDeclaration(node) {
        if (node.source?.value) check(node.source, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source?.value) check(node.source, node.source.value);
      },
      ExportAllDeclaration(node) {
        if (node.source?.value) check(node.source, node.source.value);
      },
      ImportExpression(node) {
        const found = stringLiteral(node.source);
        if (found) check(found.node, found.value);
      },
      // typescript-eslint exposes the specifier on `source`. Older trees keep
      // it on `argument` as a TSLiteralType (or, rarely, a bare Literal).
      // Reading only `argument` as a Literal misses `import("…").Type`.
      TSImportType(node) {
        const found = stringLiteral(node.source) ?? stringLiteral(node.argument);
        if (found) check(found.node, found.value);
      },
    };
  },
};

export default {
  rules: {
    "import-boundaries": rule,
  },
};
