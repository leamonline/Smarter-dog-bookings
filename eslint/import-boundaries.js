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
        if (node.source?.type === "Literal" && typeof node.source.value === "string") {
          check(node.source, node.source.value);
        }
      },
      TSImportType(node) {
        const argument = node.argument;
        if (argument?.type === "Literal" && typeof argument.value === "string") {
          check(argument, argument.value);
        }
      },
    };
  },
};

export default {
  rules: {
    "import-boundaries": rule,
  },
};
