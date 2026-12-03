// The iPhone app calls Supabase from Swift, which Linux CI does not compile.
// This test reads ios/SmarterDog and checks every RPC, table and Edge Function
// the app actually calls. RPCs and tables must be in src/supabase/database.types.ts.
// Edge Functions must be directories under supabase/functions. The same list is
// the inventory in docs/ios-api-contract.md, so a new Swift call fails here
// until that page names it.
//
// A call that is genuinely absent from the generated types is not deleted and
// not left as a red test: there is no expected-failure pattern in this suite.
// It stays on reviewedGaps, with a reason, and in the doc's known-gaps list.
// Adding the symbol to the generated types makes that entry stale, and this
// test fails until the entry is removed.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..");

type CallKind = "rpc" | "table" | "edge";

interface Call {
  kind: CallKind;
  name: string;
  file: string;
  parameters: string[];
}

interface ReviewedGap {
  symbol: string;
  kind: "rpc" | "column";
  /** Why the suite stays green while this symbol is still missing. */
  reason: string;
}

interface RpcArg {
  name: string;
  optional: boolean;
}

interface Discovered {
  calls: Call[];
  unknowns: string[];
}

const reviewedGaps: ReviewedGap[] = [
  {
    symbol: "confirm_customer_booking",
    kind: "rpc",
    reason:
      "SupabaseBookingClient.confirmBooking sends p_booking_id through BookingReminder.rpcName. Database public Functions has no confirm_customer_booking. docs/ios-api-contract.md already records the RPC as agreed and not deployed, and a Release build does not register the reminder action that would call it.",
  },
  {
    symbol: "set_customer_dog_groom_preferences",
    kind: "rpc",
    reason:
      "SupabaseDogsClient.saveGroomPreferences sends p_dog_id and p_text. CustomerFeature.groomPreferencesEnabled is false in every build, and the Swift source says the RPC is not in the database yet. It is absent from Database public Functions.",
  },
  {
    symbol: "dogs.customer_groom_preferences",
    kind: "column",
    reason:
      "SupabaseDogsClient.loadDogs names dogs.customer_groom_preferences only on the true branch of CustomerFeature.groomPreferencesEnabled, which is false. dogs.Row in database.types.ts has no such column.",
  },
];

const swiftRoot = "ios/SmarterDog";

function walkSwift(relative = swiftRoot): string[] {
  const absolute = join(root, relative);
  const found: string[] = [];
  for (const entry of readdirSync(absolute)) {
    const child = `${relative}/${entry}`;
    if (statSync(join(root, child)).isDirectory()) found.push(...walkSwift(child));
    else if (child.endsWith(".swift")) found.push(child);
  }
  return found;
}

function blankMultilineStrings(source: string): string {
  let out = "";
  let i = 0;
  while (i < source.length) {
    if (source.startsWith('"""', i)) {
      const end = source.indexOf('"""', i + 3);
      const stop = end < 0 ? source.length : end + 3;
      for (let j = i; j < stop; j += 1) out += source[j] === "\n" ? "\n" : " ";
      i = stop;
      continue;
    }
    out += source[i];
    i += 1;
  }
  return out;
}

/** Line and block comments removed. String literals, including call names, stay. */
function stripSwiftComments(source: string): string {
  let out = "";
  let i = 0;
  let mode: "code" | "line" | "block" | "string" = "code";
  while (i < source.length) {
    const c = source[i] ?? "";
    const next = source[i + 1] ?? "";
    if (mode === "code") {
      if (c === "/" && next === "/") {
        mode = "line";
        i += 2;
        continue;
      }
      if (c === "/" && next === "*") {
        mode = "block";
        i += 2;
        continue;
      }
      if (c === '"') mode = "string";
      out += c;
      i += 1;
      continue;
    }
    if (mode === "line") {
      if (c === "\n") {
        mode = "code";
        out += c;
      }
      i += 1;
      continue;
    }
    if (mode === "block") {
      if (c === "*" && next === "/") {
        mode = "code";
        i += 2;
        continue;
      }
      if (c === "\n") out += "\n";
      i += 1;
      continue;
    }
    out += c;
    if (c === "\\") {
      if (next) out += next;
      i += 2;
      continue;
    }
    if (c === '"') mode = "code";
    i += 1;
  }
  return out;
}

function prepareSwift(source: string): string {
  return stripSwiftComments(blankMultilineStrings(source));
}

function matchingBrace(source: string, openIndex: number): number {
  const open = source[openIndex];
  const close = open === "{" ? "}" : open === "(" ? ")" : "]";
  let depth = 0;
  let inString = false;
  for (let i = openIndex; i < source.length; i += 1) {
    const c = source[i];
    if (inString) {
      if (c === "\\") {
        i += 1;
        continue;
      }
      if (c === '"') inString = false;
      continue;
    }
    if (c === '"') {
      inString = true;
      continue;
    }
    if (c === open) depth += 1;
    else if (c === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

interface Span {
  name: string;
  start: number;
  end: number;
  signature: string;
  bodyStart: number;
}

function collectSpans(source: string, kind: "func" | "type"): Span[] {
  const keyword = kind === "func" ? "func" : "struct|class|enum|extension";
  const re = new RegExp(
    `(?:^|\\n)[ \\t]*(?:(?:private|fileprivate|internal|public|open|final)[ \\t]+)*(?:(?:static|class|mutating|override)[ \\t]+)*${kind === "func" ? "func" : `(?:${keyword})`}[ \\t]+([A-Za-z_][A-Za-z0-9_]*)`,
    "g",
  );
  const spans: Span[] = [];
  for (const match of source.matchAll(re)) {
    const name = match[1];
    if (!name || match.index === undefined) continue;
    const paren = source.indexOf("(", match.index);
    if (kind === "func" && (paren < 0 || paren > match.index + match[0].length + 80)) continue;
    let signatureEnd = match.index + match[0].length;
    if (kind === "func") {
      const parenEnd = matchingBrace(source, paren);
      if (parenEnd < 0) continue;
      signatureEnd = parenEnd;
    }
    const brace = source.indexOf("{", signatureEnd);
    if (brace < 0) continue;
    const end = matchingBrace(source, brace);
    if (end < 0) continue;
    spans.push({
      name,
      start: match.index,
      end,
      signature: source.slice(match.index, brace),
      bodyStart: brace,
    });
  }
  return spans;
}

function smallestSpan(spans: Span[], index: number): Span | null {
  const hits = spans.filter((span) => span.start <= index && index <= span.end);
  hits.sort((a, b) => a.end - a.start - (b.end - b.start));
  return hits[0] ?? null;
}

function parseSwiftStringConcat(source: string, start: number): string | null {
  let i = start;
  let value = "";
  let any = false;
  while (i < source.length) {
    while (i < source.length && /\s/.test(source[i] ?? "")) i += 1;
    if (source[i] !== '"') return any ? value : null;
    any = true;
    i += 1;
    while (i < source.length) {
      const c = source[i] ?? "";
      if (c === "\\") {
        value += source[i + 1] ?? "";
        i += 2;
        continue;
      }
      if (c === '"') {
        i += 1;
        break;
      }
      value += c;
      i += 1;
    }
    while (i < source.length && /\s/.test(source[i] ?? "")) i += 1;
    if (source[i] !== "+") break;
    i += 1;
  }
  return value;
}

function isStoredProperty(source: string, colonIndex: number): boolean {
  let angle = 0;
  let bracket = 0;
  for (let i = colonIndex + 1; i < source.length; i += 1) {
    const c = source[i];
    if (c === "<") angle += 1;
    else if (c === ">") angle -= 1;
    else if (c === "[") bracket += 1;
    else if (c === "]") bracket -= 1;
    else if (angle === 0 && bracket === 0) {
      if (c === "=" || c === "\n" || c === ";") return true;
      if (c === "{") return false;
    }
  }
  return true;
}

function structFields(source: string, openBrace: number): string[] {
  const close = matchingBrace(source, openBrace);
  if (close < 0) return [];
  const props: string[] = [];
  const coding: string[] = [];
  let sawCoding = false;
  let depth = 0;
  let i = openBrace;
  while (i < close) {
    const c = source[i];
    if (c === '"') {
      i += 1;
      while (i < close && source[i] !== '"') {
        if (source[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (c === "{") {
      depth += 1;
      i += 1;
      continue;
    }
    if (c === "}") {
      depth -= 1;
      i += 1;
      continue;
    }
    if (depth === 1) {
      const rest = source.slice(i, close);
      const codingMatch = /^enum\s+CodingKeys\b/.exec(rest);
      if (codingMatch) {
        sawCoding = true;
        const brace = source.indexOf("{", i);
        const casesEnd = matchingBrace(source, brace);
        const body = source.slice(brace + 1, casesEnd);
        for (const match of body.matchAll(/case\s+([A-Za-z0-9_]+)(?:\s*=\s*"([^"]*)")?/g)) {
          coding.push(match[2] ?? match[1] ?? "");
        }
        i = casesEnd + 1;
        continue;
      }
      const prop = /^(?:let|var)\s+([A-Za-z_][A-Za-z0-9_]*)\s*:/.exec(rest);
      if (prop?.[1]) {
        const lineStart = source.lastIndexOf("\n", i) + 1;
        const linePrefix = source.slice(lineStart, i);
        const colon = i + prop[0].length - 1;
        if (!/\bstatic\b/.test(linePrefix) && isStoredProperty(source, colon)) props.push(prop[1]);
        i += prop[0].length;
        continue;
      }
    }
    i += 1;
  }
  return (sawCoding ? coding : props).filter((name) => name.length > 0);
}

interface StructDef {
  name: string;
  file: string;
  start: number;
  end: number;
  fields: string[];
}

interface ConstDef {
  owner: string;
  name: string;
  value: string;
}

function selectColumns(select: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of select) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  const names: string[] = [];
  for (const part of parts) {
    const embed = /^([a-z0-9_]+)\((.*)\)$/.exec(part);
    if (embed?.[1] && embed[2] !== undefined) {
      for (const column of embed[2].split(",")) {
        const name = column.trim();
        if (name) names.push(`${embed[1]}.${name}`);
      }
    } else if (/^[a-z0-9_]+$/.test(part)) names.push(part);
  }
  return names;
}

function parameterType(signature: string, name: string): string | null {
  const match = new RegExp(`(?:_\\s+)?\\b${name}\\s*:\\s*([A-Za-z_][A-Za-z0-9_]*)\\b`).exec(signature);
  return match?.[1] ?? null;
}

function declarationType(before: string, signature: string, ident: string): string | null {
  const param = parameterType(signature, ident);
  if (param) return param;
  const decls = [
    ...before.matchAll(
      new RegExp(
        `(?:let|var)\\s+${ident}\\s*(?::\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*)?=\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*\\(`,
        "g",
      ),
    ),
  ];
  const last = decls.at(-1);
  if (!last) return null;
  return last[1] || last[2] || null;
}

function lookupFields(structs: StructDef[], file: string, index: number, typeName: string): string[] | null {
  const named = structs.filter((item) => item.name === typeName);
  const earlierInFile = named.filter((item) => item.file === file && item.end < index);
  if (earlierInFile.length > 0) {
    earlierInFile.sort((a, b) => b.end - a.end);
    return earlierInFile[0]?.fields ?? null;
  }
  if (named.length === 1) return named[0]?.fields ?? null;
  return null;
}

function discoverIosCalls(files: Map<string, string>): Discovered {
  const unknowns: string[] = [];
  const calls = new Map<string, Call>();
  const structs: StructDef[] = [];
  const constants: ConstDef[] = [];
  const prepared = new Map<string, { source: string; functions: Span[]; types: Span[] }>();

  function add(kind: CallKind, name: string, file: string, parameters: string[]): void {
    const key = `${kind}\t${name}\t${file}`;
    const existing = calls.get(key);
    const merged = new Set([...(existing?.parameters ?? []), ...parameters]);
    calls.set(key, { kind, name, file, parameters: [...merged].sort() });
  }

  for (const [file, source] of files) {
    const functions = collectSpans(source, "func");
    const types = collectSpans(source, "type");
    prepared.set(file, { source, functions, types });

    for (const match of source.matchAll(
      /(?:^|\n)[ \t]*(?:(?:private|fileprivate|internal|public|open|final)[ \t]+)*struct[ \t]+([A-Za-z_][A-Za-z0-9_]*)/g,
    )) {
      const name = match[1];
      if (!name || match.index === undefined) continue;
      const brace = source.indexOf("{", match.index);
      if (brace < 0) continue;
      const end = matchingBrace(source, brace);
      if (end < 0) continue;
      structs.push({ name, file, start: match.index, end, fields: structFields(source, brace) });
    }

    for (const match of source.matchAll(/static[ \t]+let[ \t]+([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*/g)) {
      const name = match[1];
      if (!name || match.index === undefined) continue;
      const value = parseSwiftStringConcat(source, match.index + match[0].length);
      if (value === null) continue;
      const owner = smallestSpan(types, match.index)?.name;
      if (!owner) {
        unknowns.push(`${file}: static let ${name} is outside a type`);
        continue;
      }
      constants.push({ owner, name, value });
    }
  }

  function constantValue(owner: string, name: string, file: string): string | null {
    const hits = constants.filter((item) => item.owner === owner && item.name === name);
    if (hits.length === 0) {
      unknowns.push(`${file}: missing constant ${owner}.${name}`);
      return null;
    }
    const value = hits[0]?.value;
    if (hits.some((item) => item.value !== value)) {
      unknowns.push(`${file}: ${owner}.${name} has more than one value`);
      return null;
    }
    return value ?? null;
  }

  function fieldsOf(typeName: string, file: string, index: number): string[] | null {
    const fields = lookupFields(structs, file, index, typeName);
    if (!fields) unknowns.push(`${file}: no struct ${typeName} for a call parameter`);
    return fields;
  }

  function resolveSelect(expression: string, file: string, index: number): string[] {
    const literals = [...expression.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((match) =>
      (match[1] ?? "").replace(/\\"/g, '"'),
    );
    if (literals.length > 0) return literals.flatMap(selectColumns);
    const member = /^\s*([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(expression);
    if (!member?.[1] || !member[2]) {
      unknowns.push(`${file}: unrecognised select ${expression.trim().slice(0, 80)}`);
      return [];
    }
    const owner = member[1] === "Self" ? smallestSpan(prepared.get(file)?.types ?? [], index)?.name : member[1];
    if (!owner) {
      unknowns.push(`${file}: Self.select has no enclosing type`);
      return [];
    }
    const value = constantValue(owner, member[2], file);
    return value === null ? [] : selectColumns(value);
  }

  for (const [file, { source, functions }] of prepared) {
    let rpcSites = 0;
    for (const match of source.matchAll(
      /\.rpc\(\s*(?:"([a-z0-9_]+)"|([A-Za-z_][A-Za-z0-9_]*)\.rpcName|([A-Za-z_][A-Za-z0-9_]*))/g,
    )) {
      rpcSites += 1;
      if (match.index === undefined) continue;
      const paren = match.index + match[0].indexOf("(");
      const close = matchingBrace(source, paren);
      const direct = match[1];
      const qualified = match[2];
      const bare = match[3];
      let name = direct ?? "";
      if (qualified) {
        const resolved = constantValue(qualified, "rpcName", file);
        if (!resolved) continue;
        name = resolved;
      } else if (bare) {
        if (bare === "function") continue;
        unknowns.push(`${file}: .rpc(${bare} is not a string, Type.rpcName, or the read() helper`);
        continue;
      }
      let parameters: string[] = [];
      const inner = source.slice(paren + 1, close);
      const paramsAt = inner.search(/\bparams\s*:/);
      if (paramsAt >= 0) {
        const expr = inner.slice(paramsAt).replace(/^\s*params\s*:\s*/, "");
        if (expr.startsWith("[")) {
          parameters = [...expr.matchAll(/"([a-z0-9_]+)"\s*:/g)].map((item) => item[1] ?? "");
        } else {
          const constructed = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(expr);
          if (constructed?.[1]) parameters = fieldsOf(constructed[1], file, match.index) ?? [];
          else unknowns.push(`${file}: unrecognised params for ${name}`);
        }
      }
      add("rpc", name, file, parameters.filter((item) => item.length > 0));
    }

    const rpcTokens = source.match(/\.rpc\(/g)?.length ?? 0;
    if (rpcTokens !== rpcSites) unknowns.push(`${file}: ${rpcTokens} .rpc( calls, ${rpcSites} recognised`);

    for (const match of source.matchAll(/read\(\s*[A-Za-z0-9_]+\.self\s*,\s*"([a-z0-9_]+)"\s*,\s*\[([\s\S]*?)\]/g)) {
      const name = match[1];
      if (!name) continue;
      const parameters = [...(match[2] ?? "").matchAll(/"([a-z0-9_]+)"\s*:/g)].map((item) => item[1] ?? "");
      add("rpc", name, file, parameters);
    }

    for (const match of source.matchAll(/rest\/v1\/rpc\/([a-z0-9_]+)/g)) {
      const name = match[1];
      if (!name || match.index === undefined) continue;
      const fn = smallestSpan(functions, match.index);
      if (!fn) {
        unknowns.push(`${file}: ${name} is outside a function`);
        continue;
      }
      const before = source.slice(fn.start, match.index);
      const encodes = [...before.matchAll(/JSONEncoder\(\)\.encode\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g)];
      const ident = encodes.at(-1)?.[1];
      const type = ident ? declarationType(before, fn.signature, ident) : null;
      if (!type) {
        unknowns.push(`${file}: no Encodable body for ${name}`);
        continue;
      }
      add("rpc", name, file, fieldsOf(type, file, match.index) ?? []);
    }

    for (const match of source.matchAll(/\.functions\.invoke\(\s*"([a-z0-9_-]+)"/g)) {
      const name = match[1];
      if (!name || match.index === undefined) continue;
      const paren = match.index + match[0].indexOf("(");
      const close = matchingBrace(source, paren);
      const inner = source.slice(paren + 1, close);
      const bodyAt = inner.search(/\bbody\s*:/);
      if (bodyAt < 0) {
        add("edge", name, file, []);
        continue;
      }
      const expr = inner.slice(bodyAt).replace(/^\s*body\s*:\s*/, "");
      const constructed = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(expr);
      const fn = smallestSpan(functions, match.index);
      let parameters: string[] | null = null;
      if (constructed?.[1]) parameters = fieldsOf(constructed[1], file, match.index);
      else if (fn) {
        const ident = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(expr)?.[1];
        const type = ident ? declarationType(source.slice(fn.start, match.index), fn.signature, ident) : null;
        parameters = type ? fieldsOf(type, file, match.index) : null;
        if (!type) unknowns.push(`${file}: no body type for ${name}`);
      }
      add("edge", name, file, parameters ?? []);
    }

    const invokeTokens = source.match(/\.functions\.invoke\(/g)?.length ?? 0;
    const invokeNamed = [...source.matchAll(/\.functions\.invoke\(\s*"[a-z0-9_-]+"/g)].length;
    if (invokeTokens !== invokeNamed) unknowns.push(`${file}: an Edge Function invoke has no string name`);

    for (const fn of functions) {
      const slice = source.slice(fn.bodyStart, fn.end);
      const froms = [...slice.matchAll(/\.from\(\s*"([a-z0-9_]+)"/g)];
      froms.forEach((match, index) => {
        const table = match[1];
        if (!table || match.index === undefined) return;
        const absolute = fn.bodyStart + match.index;
        if (/storage\s*$/.test(source.slice(Math.max(0, absolute - 40), absolute))) return;
        const next = froms[index + 1]?.index ?? slice.length;
        const span = slice.slice(match.index, next);
        const parameters: string[] = [];
        for (const select of span.matchAll(/\.select\(/g)) {
          if (select.index === undefined) continue;
          const paren = fn.bodyStart + match.index + select.index + select[0].length - 1;
          const close = matchingBrace(source, paren);
          parameters.push(...resolveSelect(source.slice(paren + 1, close), file, paren));
        }
        for (const filter of span.matchAll(/\.(?:eq|neq|gt|gte|lt|lte|in|like|ilike|contains|order)\(\s*"([a-z0-9_]+)"/g)) {
          if (filter[1]) parameters.push(filter[1]);
        }
        const updates = span.match(/\.update\(/g)?.length ?? 0;
        const namedUpdates = [...span.matchAll(/\.update\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g)];
        if (namedUpdates.length !== updates) unknowns.push(`${file}: .update( on ${table} is not a named value`);
        for (const update of namedUpdates) {
          const ident = update[1];
          const type = ident ? declarationType(source.slice(fn.start, fn.bodyStart), fn.signature, ident) : null;
          if (!type || !ident) {
            unknowns.push(`${file}: no type for update of ${table}`);
            continue;
          }
          parameters.push(...(fieldsOf(type, file, fn.bodyStart) ?? []));
        }
        add("table", table, file, parameters);
      });
    }

    for (const match of source.matchAll(/postgresChange\([\s\S]{0,400}?table:\s*"([a-z0-9_]+)"/g)) {
      if (match[1]) add("table", match[1], file, []);
    }
  }

  const list = [...calls.values()].sort((a, b) =>
    a.kind === b.kind ? (a.name === b.name ? a.file.localeCompare(b.file) : a.name.localeCompare(b.name)) : a.kind.localeCompare(b.kind),
  );
  return { calls: list, unknowns };
}

function extractBraceBlock(source: string, marker: string): string {
  const start = source.indexOf(marker);
  if (start < 0) throw new Error(`database.types.ts has no ${marker.trim()}`);
  const open = start + marker.lastIndexOf("{");
  const close = matchingBrace(source, open);
  if (close < 0) throw new Error(`database.types.ts has an unclosed ${marker.trim()}`);
  return source.slice(open + 1, close);
}

function splitTypeEntries(block: string): { name: string; body: string }[] {
  const markers = [...block.matchAll(/\n {6}([A-Za-z0-9_]+): \{/g)];
  return markers.flatMap((match) => {
    const name = match[1];
    if (!name || match.index === undefined) return [];
    const open = match.index + match[0].length - 1;
    const close = matchingBrace(block, open);
    if (close < 0) return [];
    return [{ name, body: block.slice(open + 1, close) }];
  });
}

function parseArgList(body: string): RpcArg[] {
  return [...body.matchAll(/(?:^|[{\s;])([a-z0-9_]+)(\?)?\s*:/g)].flatMap((match) => {
    const name = match[1];
    if (!name) return [];
    return [{ name, optional: Boolean(match[2]) }];
  });
}

function rpcArguments(body: string): RpcArg[] {
  if (/Args:\s*never\b/.test(body)) return [];
  const argsAt = body.indexOf("Args:");
  if (argsAt < 0) return [];
  const open = body.indexOf("{", argsAt);
  if (open < 0) return [];
  const close = matchingBrace(body, open);
  return parseArgList(body.slice(open + 1, close));
}

function rowColumns(body: string): Set<string> {
  const rowAt = body.indexOf("Row:");
  if (rowAt < 0) return new Set();
  const open = body.indexOf("{", rowAt);
  const close = matchingBrace(body, open);
  const row = body.slice(open + 1, close);
  return new Set([...row.matchAll(/^ +([a-z0-9_]+)\??:/gm)].flatMap((match) => (match[1] ? [match[1]] : [])));
}

interface DatabaseSurface {
  tables: Map<string, Set<string>>;
  functions: Map<string, RpcArg[]>;
}

function parseDatabaseTypes(source: string): DatabaseSurface {
  const tables = new Map<string, Set<string>>();
  for (const entry of splitTypeEntries(extractBraceBlock(source, "\n    Tables: {"))) {
    tables.set(entry.name, rowColumns(entry.body));
  }
  const functions = new Map<string, RpcArg[]>();
  for (const entry of splitTypeEntries(extractBraceBlock(source, "\n    Functions: {"))) {
    functions.set(entry.name, rpcArguments(entry.body));
  }
  return { tables, functions };
}

function callKey(call: Call): string {
  return `${call.kind}\t${call.name}\t${call.file}\t${call.parameters.join(",")}`;
}

function inventorySection(markdown: string): string {
  const start = markdown.indexOf("\n## Calls the app makes");
  if (start < 0) return "";
  const rest = markdown.slice(start + 1);
  const next = rest.slice(1).search(/\n## [^#]/);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

function subsection(section: string, heading: string): string {
  const start = section.indexOf(`\n${heading}`);
  if (start < 0) return "";
  const rest = section.slice(start + 1);
  const next = rest.slice(heading.length).search(/\n### /);
  return next < 0 ? rest : rest.slice(0, heading.length + next);
}

function parseInventory(markdown: string): { calls: Call[]; gaps: string[] } {
  const section = inventorySection(markdown);
  const kindByHeading: Record<string, CallKind> = {
    "### Remote procedure calls": "rpc",
    "### Tables": "table",
    "### Edge Functions": "edge",
  };
  const calls: Call[] = [];
  for (const [heading, kind] of Object.entries(kindByHeading)) {
    for (const line of subsection(section, heading).split("\n")) {
      if (!line.startsWith("|")) continue;
      const cells = line.split("|").map((cell) => cell.trim());
      const name = /`([^`]+)`/.exec(cells[1] ?? "")?.[1];
      if (!name || name === "Call" || name.startsWith("---")) continue;
      const file = /`([^`]+)`/.exec(cells[2] ?? "")?.[1] ?? "";
      const parameters = [...(cells[3] ?? "").matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? "").filter(Boolean).sort();
      calls.push({ kind, name, file, parameters });
    }
  }
  const gaps = [...subsection(section, "### Known gaps").matchAll(/^- `([^`]+)`/gm)].map((match) => match[1] ?? "");
  return { calls, gaps };
}

function columnProblem(
  table: string,
  parameter: string,
  types: DatabaseSurface,
  allowed: Set<string>,
): string | null {
  const embedded = parameter.split(".");
  if (embedded.length === 2) {
    const [embed, column] = embedded;
    if (!embed || !column) return `${table}: bad embed ${parameter}`;
    if (!types.tables.has(embed)) return `embedded table ${embed} is not in database.types.ts`;
    if (!types.tables.get(embed)?.has(column)) return `${embed}.${column} is not a column of ${embed}`;
    return null;
  }
  if (allowed.has(`${table}.${parameter}`)) return null;
  if (!types.tables.get(table)?.has(parameter)) return `${table}.${parameter} is not a column of ${table}`;
  return null;
}

describe("iOS API contract", () => {
  const sources = new Map(walkSwift().map((file) => [file, prepareSwift(readFileSync(join(root, file), "utf8"))]));
  const discovered = discoverIosCalls(sources);
  const types = parseDatabaseTypes(readFileSync(join(root, "src/supabase/database.types.ts"), "utf8"));
  const contract = readFileSync(join(root, "docs/ios-api-contract.md"), "utf8");
  const inventory = parseInventory(contract);
  const allowed = new Set(reviewedGaps.map((gap) => gap.symbol));

  it("recognises every Swift call shape it scans", () => {
    expect(discovered.unknowns).toEqual([]);
    expect(discovered.calls.length).toBeGreaterThan(20);
  });

  it("keeps the select parser's embedded-resource columns", () => {
    expect(selectColumns("id,notification_log(trigger_type,status,sent_at)")).toEqual([
      "id",
      "notification_log.trigger_type",
      "notification_log.status",
      "notification_log.sent_at",
    ]);
  });

  it("reads RPC arguments and table columns from database.types.ts", () => {
    expect(types.functions.get("create_customer_booking_group")?.map((arg) => arg.name).sort()).toEqual([
      "p_booking_date",
      "p_bookings",
    ]);
    expect(types.functions.get("current_customer_booking_rules")).toEqual([]);
    expect(types.tables.get("bookings")?.has("id")).toBe(true);
    expect(types.tables.get("dogs")?.has("customer_groom_preferences")).toBe(false);
  });

  it("still sees the calls the inventory is there to protect", () => {
    const keys = new Set(discovered.calls.map((call) => `${call.kind}:${call.name}:${call.file}`));
    for (const anchor of [
      "rpc:create_customer_booking_group:ios/SmarterDog/SupabaseBookingClient.swift",
      "rpc:cancel_customer_booking:ios/SmarterDog/SupabaseBookingClient.swift",
      "rpc:confirm_customer_booking:ios/SmarterDog/SupabaseBookingClient.swift",
      "rpc:link_customer_to_human:ios/SmarterDog/SupabaseSessionClient.swift",
      "rpc:set_customer_dog_groom_preferences:ios/SmarterDog/SupabaseDogsClient.swift",
      "edge:customer-phone-on-file:ios/SmarterDog/SupabaseSessionClient.swift",
      "edge:register-device-token:ios/SmarterDog/SupabasePushClient.swift",
      "edge:whatsapp-send:ios/SmarterDog/SupabaseStaffDayClient.swift",
      "edge:sms-send:ios/SmarterDog/SupabaseStaffDayClient.swift",
      "table:bookings:ios/SmarterDog/SupabaseStaffDayClient.swift",
      "table:app_messages:ios/SmarterDog/MessengerClient.swift",
      "table:dogs:ios/SmarterDog/SupabaseDogsClient.swift",
    ]) {
      expect(keys.has(anchor), anchor).toBe(true);
    }
  });

  it("matches the inventory in docs/ios-api-contract.md", () => {
    const documented = inventory.calls.map(callKey).sort();
    const actual = discovered.calls.map(callKey).sort();
    expect(documented).toEqual(actual);
  });

  it("lists the same known gaps as the reviewed allowlist", () => {
    expect(inventory.gaps.slice().sort()).toEqual(reviewedGaps.map((gap) => gap.symbol).sort());
  });

  it("keeps every reviewed gap real, explained, and still missing", () => {
    expect(new Set(reviewedGaps.map((gap) => gap.symbol)).size).toBe(reviewedGaps.length);
    for (const gap of reviewedGaps) {
      expect(gap.reason.trim().length, gap.symbol).toBeGreaterThan(80);
      if (gap.kind === "rpc") {
        expect(discovered.calls.some((call) => call.kind === "rpc" && call.name === gap.symbol), gap.symbol).toBe(true);
        expect(types.functions.has(gap.symbol), `${gap.symbol} is in database.types.ts; remove the allowlist entry`).toBe(false);
      } else {
        const [table, column] = gap.symbol.split(".");
        expect(table && column, gap.symbol).toBeTruthy();
        expect(
          discovered.calls.some((call) => call.kind === "table" && call.name === table && call.parameters.includes(column ?? "")),
          gap.symbol,
        ).toBe(true);
        expect(types.tables.get(table ?? "")?.has(column ?? ""), `${gap.symbol} now exists; remove the allowlist entry`).toBe(false);
      }
    }
  });

  it("finds every called table and Edge Function, and every RPC except the reviewed gaps", () => {
    const problems: string[] = [];
    for (const call of discovered.calls) {
      if (call.kind === "rpc") {
        if (allowed.has(call.name)) continue;
        if (!types.functions.has(call.name)) problems.push(`${call.file} calls RPC ${call.name}, which is not in database.types.ts`);
        continue;
      }
      if (call.kind === "table") {
        if (!types.tables.has(call.name)) problems.push(`${call.file} reads table ${call.name}, which is not in database.types.ts`);
        continue;
      }
      const entry = join(root, "supabase/functions", call.name, "index.ts");
      if (!existsSync(entry)) problems.push(`${call.file} invokes Edge Function ${call.name}, which has no supabase/functions/${call.name}/index.ts`);
    }
    expect(problems).toEqual([]);
  });

  it("matches Swift RPC arguments to the generated Args", () => {
    const problems: string[] = [];
    for (const call of discovered.calls) {
      if (call.kind !== "rpc" || allowed.has(call.name)) continue;
      const args = types.functions.get(call.name);
      if (!args) continue;
      const known = new Set(args.map((arg) => arg.name));
      for (const parameter of call.parameters) {
        if (!known.has(parameter)) problems.push(`${call.file} sends ${call.name}.${parameter}, which is not an Args field`);
      }
      for (const arg of args) {
        if (!arg.optional && !call.parameters.includes(arg.name)) {
          problems.push(`${call.file} omits required ${call.name}.${arg.name}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it("matches selected, filtered and written columns to the generated Row types", () => {
    const problems: string[] = [];
    for (const call of discovered.calls) {
      if (call.kind !== "table") continue;
      for (const parameter of call.parameters) {
        const problem = columnProblem(call.name, parameter, types, allowed);
        if (problem) problems.push(`${call.file}: ${problem}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("names the dog-photos bucket beside the inventory, without treating storage as a table", () => {
    const photo = sources.get("ios/SmarterDog/DogPhotoClient.swift") ?? "";
    expect(photo).toContain('bucket = "dog-photos"');
    expect(photo).toContain("storage.from(bucket)");
    expect(discovered.calls.some((call) => call.name === "dog-photos")).toBe(false);
    expect(contract).toContain("`dog-photos`");
  });
});
