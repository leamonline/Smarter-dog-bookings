#!/usr/bin/env node
// Shared repository guard. A prompt requests owner review, never grants access.
// Hosted enforcement and separately authorised releases remain independent.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const STAGING_PROJECT_REF = "btjnxvgkpdbfrrqxvkfj";
export const PRODUCTION_PROJECT_REF = "nlzhllhkigmsvrzduefz";
export const AUTHORISED_DEV_REFS = new Set([STAGING_PROJECT_REF]);

const SUPABASE_PROJECTLESS_READ_TOOLS = new Set([
  "list_projects",
  "list_organizations",
  "search_docs",
  "get_organization",
]);

const SUPABASE_PROJECT_READ_TOOLS = new Set([
  "list_tables",
  "list_extensions",
  "list_migrations",
  "get_advisors",
  "get_project_url",
  "get_publishable_keys",
  "generate_typescript_types",
  "list_edge_functions",
  "get_edge_function",
  "list_branches",
  "list_notebooks",
  "get_notebook",
  "get_project",
  "query_logs",
]);

// Connectors can be listed under an opaque ID, so the server name alone cannot
// say whether a call reaches Supabase. These names are guarded on any server.
const SUPABASE_DISTINCT_TOOLS = new Set([
  "execute_sql",
  "deploy_edge_function",
  "create_edge_function_secret",
]);

// Too generic to claim from every server, so only from an ID-named one.
const SUPABASE_BRANCH_TOOLS = new Set([
  "merge_branch",
  "reset_branch",
  "rebase_branch",
  "delete_branch",
]);

const CONNECTOR_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Classifies a `project_id` value strictly without trimming or case folding.
 * Any non-string, empty, whitespace-padded or unrecognised value fails closed.
 */
export function classifyProjectRef(projectId) {
  if (typeof projectId !== "string" || projectId.length === 0) {
    return { kind: "missing", projectId: null };
  }
  if (AUTHORISED_DEV_REFS.has(projectId)) {
    return { kind: "staging", projectId };
  }
  if (projectId === PRODUCTION_PROJECT_REF) {
    return { kind: "production", projectId };
  }
  return { kind: "unknown", projectId };
}

function claudeResponse(permissionDecision, permissionDecisionReason) {
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision,
      permissionDecisionReason,
    },
  };
}

function antigravityResponse(decision, reason) {
  return { decision, reason };
}

function parseJsonObject(raw) {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return { ok: false, error: "empty input" };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      return { ok: false, error: "payload is not a JSON object" };
    }
    return { ok: true, value: parsed };
  } catch {
    return { ok: false, error: "invalid JSON" };
  }
}

function parseArgumentsObject(rawArgs) {
  if (rawArgs === undefined) {
    return { ok: true, value: {} };
  }
  if (typeof rawArgs === "string") {
    return parseJsonObject(rawArgs);
  }
  if (isPlainObject(rawArgs)) {
    return { ok: true, value: rawArgs };
  }
  return { ok: false, error: "Arguments must be an object or JSON object string" };
}

function isSupabaseServerName(serverName) {
  return serverName.includes("supabase");
}

function isApplyMigrationToolName(toolName) {
  return toolName === "apply_migration" || toolName.endsWith("apply_migration");
}

// A named server such as `github` is left alone unless the tool name is
// unmistakable. An ID-named one is also judged by branch tools and our refs.
function isSupabaseCall(serverName, toolName, args) {
  if (
    isSupabaseServerName(serverName) ||
    isApplyMigrationToolName(toolName) ||
    SUPABASE_DISTINCT_TOOLS.has(toolName)
  ) {
    return true;
  }
  if (!CONNECTOR_ID.test(serverName)) return false;
  const target = classifyProjectRef(args.project_id).kind;
  return SUPABASE_BRANCH_TOOLS.has(toolName) || target === "staging" || target === "production";
}

function evaluateBashCommandForSupabase(command) {
  if (typeof command !== "string") {
    return claudeResponse("deny", "Bash guard blocked non-string command payload.");
  }

  // Split chained shell segments while keeping detection simple and fail-closed.
  let needsApproval = false;
  const segments = command.split(/(?:&&|\|\||[;\n|])/);
  for (const rawSegment of segments) {
    const segment = rawSegment.trim();
    if (!segment) continue;

    // Detect direct Supabase CLI mutations (outside the repository's guarded wrappers).
    const isSupabaseCli = /^(?:env\s+[^\s=]+=[^\s]+\s+)*(?:npx\s+(?:--no-install\s+)?)?(?:\S*\/)?supabase(?:\s|$)/i.test(
      segment,
    );
    if (isSupabaseCli && /\bdb\s+(?:reset|query)\b/i.test(segment) &&
        /--(?:linked|db-url)\b/.test(segment)) {
      return claudeResponse("deny", "Blocked direct linked or URL-based database command.");
    }
    const cliMutation = isSupabaseCli
      ? segment.match(
          /\b(db\s+push|migration\s+(?:up|repair)|functions\s+(?:deploy|delete)|secrets\s+(?:set|unset))\b/i,
        )
      : null;
    if (cliMutation) {
      const subcommand = cliMutation[1].toLowerCase();
      if (subcommand === "db push" || subcommand.startsWith("migration ")) {
        return claudeResponse(
          "deny",
          `Blocked direct \`supabase ${subcommand}\` in agent shell; use disposable local tests or the target-verified migration workflows.`,
        );
      }
      const refs = [...segment.matchAll(/(?:^|\s)--project-ref(?:=|\s+)(\S+)/g)];
      if (refs.length !== 1 || refs[0][1] !== STAGING_PROJECT_REF || segment.includes(PRODUCTION_PROJECT_REF)) {
        return claudeResponse("deny", "Direct Supabase CLI operation requires one exact staging target.");
      }
      needsApproval = true;
    }

    // Detect direct Management API calls targeting production or unverified targets.
    const isReadOnlySearch = /^(?:git\s+(?:grep|log|show|diff)|grep|rg|echo|printf)\b/i.test(
      segment,
    );
    if (!isReadOnlySearch && /api\.supabase\.com\b/i.test(segment)) {
      const urls = [...segment.matchAll(/api\.supabase\.com\b([^\s"']*)/gi)];
      if (segment.includes(PRODUCTION_PROJECT_REF) ||
          urls.some(([, path]) => !/^\/v\d+\/projects\//.test(path) ||
            path.split(/[/?#]/)[3] !== STAGING_PROJECT_REF)) {
        return claudeResponse("deny", "Direct Management API operation requires an exact staging target.");
      }
      needsApproval = true;
    }
  }

  // Inspect all segments first so a later denial wins over any prompt.
  return needsApproval
    ? claudeResponse("ask", "Request owner approval for this staging command.")
    : {};
}

function evaluateSupabaseTool(tool, args, agent) {
  const respond = agent === "antigravity" ? antigravityResponse : claudeResponse;
  const prompt = agent === "antigravity" ? "force_ask" : "ask";
  const target = classifyProjectRef(args.project_id);
  // Even reads through the general connector can expose logs or customer data.
  // Routine unattended inspection uses the independently scoped credentials.
  if (SUPABASE_PROJECT_READ_TOOLS.has(tool) ||
      (SUPABASE_PROJECTLESS_READ_TOOLS.has(tool) && args.project_id === undefined)) {
    return respond(prompt, "Confirm the scope of this Supabase read with the owner.");
  }
  if (target.kind === "staging") {
    return respond(prompt, "Obtain owner approval for this specific staging operation.");
  }
  return respond("deny", "Blocked Supabase operation outside staging. Use the authorised release or access procedure.");
}

function evaluateClaudePayload(payload) {
  if (!isPlainObject(payload.tool_input)) {
    return claudeResponse(
      "deny",
      "Supabase migration guard blocked payload with missing or invalid tool_input (fail-closed).",
    );
  }

  const toolName = payload.tool_name;
  // Cursor names its shell tool "Shell"; Claude Code names it "Bash". Both
  // go through the same command checks.
  if (toolName === "Bash" || toolName === "Shell") {
    return evaluateBashCommandForSupabase(payload.tool_input.command);
  }

  if (toolName === undefined) {
    return claudeResponse("deny", "Missing tool name.");
  }

  if (typeof toolName !== "string") {
    return claudeResponse(
      "deny",
      "Supabase migration guard blocked payload with invalid tool_name (fail-closed).",
    );
  }

  const lower = toolName.trim().toLowerCase();
  const match = lower.match(/^mcp__([^_]+(?:_[^_]+)*)__(.+)$/);
  if (!match) {
    return claudeResponse(
      "deny",
      `Supabase migration guard blocked unexpected tool_name ('${toolName}').`,
    );
  }

  const [, serverName, mcpToolName] = match;
  // The hosted app multiplexes providers on the codex_apps server.
  if (serverName === "codex_apps" && mcpToolName.startsWith("supabase_")) {
    return evaluateSupabaseTool(mcpToolName.slice("supabase_".length), payload.tool_input, "claude");
  }
  if (!isSupabaseCall(serverName, mcpToolName, payload.tool_input)) {
    return {};
  }

  return evaluateSupabaseTool(mcpToolName, payload.tool_input, "claude");
}

function evaluateAntigravityPayload(payload) {
  if (!isPlainObject(payload.toolCall) || typeof payload.toolCall.name !== "string") {
    return antigravityResponse(
      "deny",
      "Supabase migration guard blocked malformed PreToolUse payload (missing toolCall).",
    );
  }

  const toolName = payload.toolCall.name;
  const rawArgs = payload.toolCall.args;
  if (rawArgs !== undefined && !isPlainObject(rawArgs)) {
    return antigravityResponse(
      "deny",
      "Supabase migration guard blocked malformed toolCall.args (expected object).",
    );
  }
  const argsObj = rawArgs ?? {};

  if (toolName === "call_mcp_tool") {
    const serverName =
      typeof argsObj.ServerName === "string"
        ? argsObj.ServerName.trim().toLowerCase()
        : "";
    const mcpToolName =
      typeof argsObj.ToolName === "string"
        ? argsObj.ToolName.trim().toLowerCase()
        : "";

    if (!serverName || !mcpToolName) {
      return antigravityResponse(
        "deny",
        "Supabase migration guard blocked malformed call_mcp_tool payload (missing ServerName or ToolName).",
      );
    }

    const parsedArgs = parseArgumentsObject(argsObj.Arguments);
    if (!isSupabaseCall(serverName, mcpToolName, parsedArgs.ok ? parsedArgs.value : {})) {
      return antigravityResponse(
        "ask",
        `Non-Supabase MCP call (${serverName}/${mcpToolName}) deferred to Antigravity permission settings.`,
      );
    }

    if (!parsedArgs.ok) {
      return antigravityResponse(
        "deny",
        `Supabase migration guard blocked unreadable Arguments (${parsedArgs.error}).`,
      );
    }
    return evaluateSupabaseTool(mcpToolName, parsedArgs.value, "antigravity");
  }

  const directName = toolName.toLowerCase();
  const separator = directName.lastIndexOf("__");
  const server = separator > 0 ? directName.slice(0, separator).replace(/^mcp__/, "") : "";
  const tool = separator > 0 ? directName.slice(separator + 2) : directName;
  const directArgs = parseArgumentsObject(argsObj.Arguments);
  const nestedId = directArgs.ok ? directArgs.value.project_id : undefined;
  if (isSupabaseCall(server, tool, { project_id: argsObj.project_id ?? nestedId })) {
    if (!directArgs.ok) {
      return antigravityResponse(
        "deny",
        `Supabase migration guard blocked unreadable Arguments (${directArgs.error}).`,
      );
    }
    if (argsObj.project_id !== undefined && nestedId !== undefined && argsObj.project_id !== nestedId) {
      return antigravityResponse("deny", "Conflicting project targets.");
    }
    const project_id = argsObj.project_id === undefined ? nestedId : argsObj.project_id;
    const operation = isApplyMigrationToolName(directName) ? "apply_migration" : tool;
    return evaluateSupabaseTool(operation, { project_id }, "antigravity");
  }

  return antigravityResponse(
    "ask",
    `Non-migration tool (${toolName}) deferred to Antigravity permission settings.`,
  );
}

/**
 * Evaluates raw hook stdin JSON for the requested agent (`claude`, `codex`, or `antigravity`).
 * Always returns a fail-closed decision object and never throws.
 */
export function evaluateMigrationGuard(rawInput, agent) {
  if (agent !== "claude" && agent !== "codex" && agent !== "antigravity") {
    return antigravityResponse(
      "deny",
      `Supabase migration guard blocked call for unsupported agent mode ('${String(agent ?? "")}').`,
    );
  }

  const isClaudeLike = agent === "claude" || agent === "codex";
  const parsed = parseJsonObject(rawInput);
  if (!parsed.ok) {
    return isClaudeLike
      ? claudeResponse(
          "deny",
          `Supabase migration guard blocked unreadable hook payload (${parsed.error}).`,
        )
      : antigravityResponse(
          "deny",
          `Supabase migration guard blocked unreadable hook payload (${parsed.error}).`,
        );
  }

  if (!isClaudeLike) return evaluateAntigravityPayload(parsed.value);
  const result = evaluateClaudePayload(parsed.value);
  // Codex can ignore unsupported "ask" and run a pre-approved MCP tool.
  if (agent === "codex" && result.hookSpecificOutput?.permissionDecision === "ask") {
    return claudeResponse(
      "deny",
      "Codex cannot guarantee per-call approval. Use a separately verified owner-controlled route.",
    );
  }
  return result;
}

function resolveAgentArg(argv) {
  const index = argv.indexOf("--agent");
  if (index === -1) return "";
  return argv[index + 1] ?? "";
}

const currentFile = fileURLToPath(import.meta.url);
const entryFile = process.argv[1] ? resolve(process.argv[1]) : "";

if (entryFile === currentFile) {
  const agent = resolveAgentArg(process.argv.slice(2));
  try {
    const raw = readFileSync(0, "utf8");
    const result = evaluateMigrationGuard(raw, agent);
    process.stdout.write(`${JSON.stringify(result)}\n`);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unexpected guard error";
    const fallback =
      agent === "claude" || agent === "codex"
        ? claudeResponse(
            "deny",
            `Supabase migration guard failed closed (${message}).`,
          )
        : antigravityResponse(
            "deny",
            `Supabase migration guard failed closed (${message}).`,
          );
    process.stdout.write(`${JSON.stringify(fallback)}\n`);
  }
}
