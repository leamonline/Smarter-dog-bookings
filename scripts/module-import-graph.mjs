#!/usr/bin/env node
// Print the production import graph under src/ and the imports that break
// the allow matrix in scripts/moduleBoundaries.mjs. Uses the TypeScript
// parser already installed for the app. Does not write files.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import {
  areaOf,
  classifySpecifier,
  isBoundaryExempt,
  repositoryRoot,
} from "./moduleBoundaries.mjs";

const SRC = path.join(repositoryRoot, "src");
const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);

function walk(directory, found = []) {
  for (const entry of readdirSync(directory)) {
    const absolute = path.join(directory, entry);
    if (statSync(absolute).isDirectory()) walk(absolute, found);
    else if (SOURCE_EXTENSIONS.has(path.extname(entry))) found.push(absolute);
  }
  return found;
}

function scriptKind(file) {
  if (file.endsWith(".tsx")) return ts.ScriptKind.TSX;
  if (file.endsWith(".ts")) return ts.ScriptKind.TS;
  if (file.endsWith(".jsx")) return ts.ScriptKind.JSX;
  return ts.ScriptKind.JS;
}

function specifiers(file) {
  const text = readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, scriptKind(file));
  const found = [];

  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      found.push({
        specifier: node.moduleSpecifier.text,
        typeOnly: Boolean(node.importClause?.isTypeOnly || node.isTypeOnly),
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      });
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      found.push({
        specifier: node.arguments[0].text,
        typeOnly: false,
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      });
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      found.push({
        specifier: node.argument.literal.text,
        typeOnly: true,
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      });
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return found;
}

function repoPath(absolute) {
  return path.relative(repositoryRoot, absolute).split(path.sep).join("/");
}

const files = walk(SRC);
const areaCounts = new Map();
const edges = new Map();
const violations = [];
const unresolved = [];

for (const file of files) {
  const fromPath = repoPath(file);
  if (isBoundaryExempt(fromPath)) continue;
  const fromArea = areaOf(fromPath);
  areaCounts.set(fromArea, (areaCounts.get(fromArea) ?? 0) + 1);

  for (const specifier of specifiers(file)) {
    const classified = classifySpecifier(file, specifier.specifier);
    if (!classified) continue;
    if (classified.unresolved) {
      unresolved.push(`${fromPath}:${specifier.line} ${specifier.specifier}`);
      continue;
    }
    const key = `${classified.from} -> ${classified.to}`;
    edges.set(key, (edges.get(key) ?? 0) + 1);
    if (!classified.allowed) {
      violations.push({
        from: classified.from,
        to: classified.to,
        file: fromPath,
        line: specifier.line,
        specifier: specifier.specifier,
        target: classified.target,
        typeOnly: specifier.typeOnly,
      });
    }
  }
}

const byEdge = new Map();
for (const violation of violations) {
  const key = `${violation.from} -> ${violation.to}`;
  const list = byEdge.get(key) ?? [];
  list.push(violation);
  byEdge.set(key, list);
}

console.log(`repository ${repositoryRoot}`);
console.log(`production files ${[...areaCounts.values()].reduce((sum, count) => sum + count, 0)}`);
console.log(`boundary violations ${violations.length}`);
console.log(`unresolved relative imports ${unresolved.length}`);
console.log("\n# Production files by area");
for (const [area, count] of [...areaCounts.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`${String(count).padStart(4)}  ${area}`);
}
console.log("\n# Relative edges (production)");
for (const [edge, count] of [...edges.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`${String(count).padStart(4)}  ${edge}`);
}
console.log("\n# Violations");
for (const [edge, list] of [...byEdge.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`\n## ${list.length} ${edge}`);
  for (const violation of list) {
    const kind = violation.typeOnly ? "type" : "value";
    console.log(`${violation.file}:${violation.line} [${kind}] ${violation.specifier} -> ${violation.target}`);
  }
}
if (unresolved.length > 0) {
  console.log("\n# Unresolved");
  for (const line of unresolved) console.log(line);
}
