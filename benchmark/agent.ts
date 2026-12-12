import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { run, scrubbedEnv } from './process.ts'
import type { Tools } from './project.ts'
import type { Spec } from './spec.ts'

/** The model and spend cap each agent session runs with (chosen by the maintainer, P2-52). */
export const model = 'claude-sonnet-5-5'
export const budgetUsd = 2

/**
 * What the agent may do; under `dontAsk` everything else is refused. It reads the project, writes
 * only under src/ (package.json, vite.config.ts and the pnpm files stay as set up), and runs the
 * guarded `heart-ui` shim and `pnpm build`. File rules name `root` absolutely (`//`): a relative
 * rule follows the session's folder, so after `cd src` it would no longer match `src/App.vue`.
 */
export const allowedTools = (root: string) => [
  `Read(/${root}/**)`,
  `Edit(/${root}/src/**)`,
  `Write(/${root}/src/**)`,
  // MCP tools load on demand through ToolSearch; it only loads their definitions.
  'ToolSearch',
  'mcp__heart-ui',
  'Bash(heart-ui:*)',
  'Bash(pnpm build)',
]

// The variables that say where Claude Code's login is, or carry it; the agent's commands inherit
// them (docs/agent-support.md says so).
const loginKeys = [
  'USER',
  'CLAUDE_CONFIG_DIR',
  'ANTHROPIC_API_KEY',
  'ANTHROPIC_AUTH_TOKEN',
  'ANTHROPIC_BASE_URL',
  'CLAUDE_CODE_OAUTH_TOKEN',
]

const loginEnv = (from: NodeJS.ProcessEnv) =>
  Object.fromEntries(
    loginKeys.flatMap((key) => (from[key] === undefined ? [] : [[key, from[key]!]])),
  )

/** What one agent session cost and whether it ended in an error. */
export type AgentRun = {
  costUsd: number
  durationMs: number
  /** The agent's last message, cut to 2,000 characters. */
  summary: string
  /** The tool calls the allowlist refused. */
  denied: string[]
  error?: string
}

/**
 * Whether the session ended on Claude Code's usage limit: the maintainer's quota ran out, so it
 * says nothing about the screen, and the specs after it would fail the same way.
 */
export function limitReached(run: { error?: string }): boolean {
  return run.error !== undefined && limitWordings.some((wording) => wording.test(run.error!))
}

// The wordings Claude Code has printed for a usage limit, across versions and plans. `stopReason`
// in run.ts also stops on two sessions in a row that errored at no cost, for one not listed here.
const limitWordings = [
  /hit your [\w -]*limit/i,
  /usage limit reached/i,
  /\blimit reached\s*[∙·•|]/i,
]

/** The prompt: where the page goes, then the spec's body. The frontmatter is never sent. */
export const prompt = (spec: Spec) =>
  `Build the screen described below as this Vue app's only page. src/App.vue is the page; you may add files under src/. \`pnpm build\` must pass. The shell allows only \`heart-ui <command>\` (already on PATH) and \`pnpm build\`, one command at a time, with no pipes or \`&&\`.\n${spec.body}`

/** Runs Claude Code headless in `root` on `spec`, with the Heart UI MCP server and the allowlist. */
export async function runAgent(
  root: string,
  spec: Spec,
  tools: Tools,
  bin: string,
): Promise<AgentRun> {
  const mcpConfig = join(tools.work, 'mcp.json')
  writeFileSync(
    mcpConfig,
    JSON.stringify({
      mcpServers: {
        'heart-ui': {
          command: process.execPath,
          args: [tools.mcp, '--registry', tools.registry],
        },
      },
    }),
  )
  const started = Date.now()
  const ran = await run(
    'claude',
    [
      '-p',
      '--model',
      model,
      '--max-budget-usd',
      String(budgetUsd),
      '--permission-mode',
      'dontAsk',
      '--mcp-config',
      mcpConfig,
      '--strict-mcp-config',
      '--setting-sources',
      'project',
      '--no-session-persistence',
      '--output-format',
      'json',
      '--allowedTools',
      ...allowedTools(root),
    ],
    root,
    {
      allowFailure: true,
      timeout: 1_200_000,
      input: prompt(spec),
      // Claude Code needs the real HOME and what names its login; nothing else of the
      // maintainer's passes.
      baseEnv: {
        ...scrubbedEnv(process.env.HOME ?? '', process.env),
        ...loginEnv(process.env),
        XDG_CACHE_HOME: join(tools.work, 'cache'),
        PATH: `${bin}:${process.env.PATH ?? ''}`,
      },
    },
  )
  try {
    const result = JSON.parse(ran.stdout) as {
      total_cost_usd?: number
      duration_ms?: number
      is_error?: boolean
      subtype?: string
      result?: string
      permission_denials?: { tool_name?: string; tool_input?: unknown }[]
    }
    return {
      costUsd: result.total_cost_usd ?? 0,
      durationMs: result.duration_ms ?? Date.now() - started,
      summary: (result.result ?? '').slice(0, 2000),
      denied: (result.permission_denials ?? []).map(
        (denial) =>
          `${denial.tool_name ?? '?'} ${JSON.stringify(denial.tool_input ?? {}).slice(0, 200)}`,
      ),
      ...(result.is_error ? { error: `${result.subtype ?? 'error'}: ${result.result ?? ''}` } : {}),
    }
  } catch {
    return {
      costUsd: 0,
      durationMs: Date.now() - started,
      summary: '',
      denied: [],
      error: `claude exited ${ran.code}: ${ran.output.slice(-2000)}`,
    }
  }
}
