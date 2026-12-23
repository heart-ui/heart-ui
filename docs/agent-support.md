# Agent support

Markdown is the source of truth. The MCP server and `llms.txt` are views
over the same files, so they cannot drift apart.

## Agent docs

- Each item's `<name>.md` is published raw at `/docs/<name>.md`.
- `/llms.txt` lists every item: name, type, one-line description, URL.
  Layouts and blocks include `useWhen`.
- `/docs/layout-rules.md` and `/docs/tokens.md` are published from
  [layout-rules.md](layout-rules.md) and [tokens.md](tokens.md).
- A build script generates all of the above from `registry/`. No
  hand-written copies.

## MCP server

Package `@heart-ui/mcp`, stdio transport, built on the official TypeScript
MCP SDK. It reads the hosted registry, `https://registry.heart.tammai.me`
(or a built registry folder with `--registry <dir>`). Tools are read-only
except `audit_screen`, which reads local files: only those inside the folder
the server runs in, the project.

| Tool | Input | Returns |
| --- | --- | --- |
| `search_items` | `query`, optional `type`, `category` | Ranked items: name, type, description, `useWhen` |
| `get_item` | `name` | Item Markdown, `item.json` metadata, file list |
| `get_item_source` | `name` | File contents |
| `get_install_command` | `names[]` | The `heart-ui add` command line |
| `get_layout_rules` | none | `layout-rules.md` |
| `get_tokens` | none | Semantic token names and the utilities that map to them |
| `audit_screen` | `paths[]` | Checklist results, same as `heart-ui audit --json` |

Search is keyword scoring over name, title, description, categories,
`useWhen`, `avoidWhen`, and a layout's `regions`. No embeddings. Each query
word scores the heaviest field it appears in: name 6, title 4, categories
3, `useWhen` 3, description 2, regions 2, `avoidWhen` 1. The sum is
multiplied by the share of query words matched, and by 1.25 for a layout,
since screens start from one. A hyphenated reference to another item
(`use list-filters`) doesn't count as the item's own words.

## Project rule files

`heart-ui init` writes `AGENTS.md` (and appends a pointer to an existing
`CLAUDE.md`) and installs the Heart UI skill at
`.agents/skills/heart-ui/SKILL.md` (where `npx skills add` keeps it, read by
Codex, Cursor, GitHub Copilot, Gemini CLI and OpenCode) and
`.claude/skills/heart-ui/SKILL.md` (Claude Code). It fetches both from the
registry, adds to `AGENTS.md` and `CLAUDE.md` only once, and leaves a skill
already at either path as it is. `AGENTS.md` is always in the
agent's context, so it carries the API itself, not only pointers to it: an
index in `AGENTS.md` beat on-demand skills in
[Vercel's agent evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals).

The API index, generated from each item's `<name>.api.json`: under a heading
per kind naming its import alias, one line per item with its path, its named
exports and its props as literal unions and booleans, at most 8 KB. Item
descriptions live in the skill's table, not here.

The skill (`SKILL.md`), generated from the registry: the conventions and a
"need X → use Y" table built from each item's `useWhen`.

`registry:build` generates both (`scripts/agent-context.ts`) and the
registry publishes them at `/agents/api-index.md` and
`/skills/heart-ui/SKILL.md`. The skill follows the Agent Skills format
(agentskills.io): `name` matches its folder, `description` stays under
1,024 characters, the body under 500 lines. The conventions in it are
hand-written in `scripts/skill-template.md`; the table is generated. The
build fails when the index passes 8 KB. The index names the default aliases
(`@/components/ui`, `@/lib`); `init` rewrites them to the project's
`heart-ui.json` aliases when it writes `AGENTS.md`, as `add` rewrites item
imports.

The rules, under 40 lines:

- Where components, blocks, and layouts live in this project.
- The screen workflow from [layout-rules.md](layout-rules.md#screen-workflow).
- "Use `heart-ui list` or the MCP `search_items` tool before writing new UI."
- The hard rules: semantic token utilities only, no raw values, one
  primary action, all four states.
- The command to verify: `heart-ui audit <files>`.

## Audit checklist

`heart-ui audit` checks screen files statically. Each check has an id used
in output and in benchmark scoring. A1 and A5 are screen checks: a `.vue`
file the named screen imports, such as a chart split out of it, passes
them, and the screen answers for them. A script that imports a screen
(an entry, a router) doesn't make it a part.

| Id | Check |
| --- | --- |
| `A1` | Uses a Heart UI layout as the root, or sits in a route under one |
| `A2` | No raw values (same rule as `no-raw-values`) |
| `A3` | No UI element built from bare HTML where a Heart UI component exists (`button`, `input`, `select`, `dialog`, `table`) |
| `A4` | At most one `variant="primary"` button per view |
| `A5` | Data regions handle `empty`, `loading`, and `error` |
| `A6` | No `reka-ui` import in app code |
| `A7` | Interactive elements have accessible names |
| `A8` | No modal opened from inside a modal |
| `A9` | Headings go down one level at a time: none more than one level below the heading before it |

## Benchmark

`benchmark/specs/` holds 20 written screen specs. `benchmark/run.ts`
creates a fresh project per spec, runs `heart-ui init`, starts Claude Code
headless with the spec and the MCP server, then scores the result.

A spec passes when all of these hold:

1. The project builds and the screen renders at 375, 768, and 1280 px
   without console errors.
2. `heart-ui audit` reports no failures.
3. axe reports zero violations.
4. The layout chosen is in the spec's `acceptedLayouts` list.
5. Every element in the spec's `mustInclude` list is present, checked by
   role and accessible name.

The agent receives a spec's body only, never its frontmatter, so
`acceptedLayouts` doesn't give away the answer. Condition 5 is checked at
1280 px, at load, before any interaction: each element passes when at
least one visible element has its role and an accessible name that,
ignoring case, equals the given name or
starts with it followed by a space or punctuation ("Unread 35" matches
"Unread"; "Unread" doesn't match "Read").

Run it with `pnpm benchmark` (all 20), `pnpm benchmark --spec <n>` (one),
or `pnpm benchmark --self-test` (hand-built screens, no agent). A session that
ends on Claude Code's usage limit stops the run after that spec: the
results file keeps what was scored and records `stopped`, and the command
exits 1, since it is not a full run. Each agent
session runs `claude-sonnet-5-5` with a $2 cap, under `dontAsk`:

- It may read the project, write only under `src/`, and use the MCP server.
- Its only shell commands are `heart-ui …` and `pnpm build`. The
  `heart-ui` it gets refuses `init`, `--cwd`, `--registry`, and audit
  paths outside the project. `pnpm build` runs `vite build` with its
  environment variables cleared but PATH and a HOME of its own. That
  clears variables only: build-time code still runs as the maintainer and
  can read their files by absolute path.
- Its environment leaves out the maintainer's variables, except the real
  HOME and the ones that name Claude Code's login (`CLAUDE_CONFIG_DIR`,
  an API key or OAuth token when set). Its commands inherit those.

The scorer's build and preview run with only PATH, LANG, TMPDIR, CI, a
temp HOME and a temp cache.

What stays exposed: the agent's code in `src/` runs during `vite build`
and in Chromium, where it can reach the network. Run the benchmark on a
machine where that is acceptable.

The screen is `src/App.vue` and the files it adds outside the item
folders. Audit covers those files only, and `app-shell` doesn't count as
the layout. Results go to `benchmark/results/<date>.json` (`-2`, `-3` for
later runs that day; a one-spec run writes `<date>-spec-<n>.json`,
replacing that day's earlier one). Each file records the commit, is
written after each spec, and has its paths redacted. The temp projects
stay in the system temp folder for reading.

Pass rate = passed specs / 20. Results are summarized in the release notes.

Spec list:

| # | Screen | Accepted layouts |
| --- | --- | --- |
| 1 | Customer list with search, status filter, bulk delete | `list-filters` |
| 2 | Order detail with line items and timeline | `detail-page` |
| 3 | Sales dashboard with four stats and two charts | `dashboard` |
| 4 | Create-project form with eight fields | `form-page` |
| 5 | Four-step onboarding wizard | `form-page` |
| 6 | Account settings with profile, password, notifications | `settings` |
| 7 | Inbox with message list and reading pane | `list-detail` |
| 8 | Sign-in page with email, password, and reset link | `auth` |
| 9 | Product catalog as cards with category filter | `list-filters` |
| 10 | Team members table with invite dialog and role edit | `list-filters` |
| 11 | Invoice list with date range filter and export | `list-filters` |
| 12 | User profile page with activity feed | `detail-page` |
| 13 | Billing settings with plan cards and payment method | `settings` |
| 14 | Support ticket queue with assignee quick-edit drawer | `list-filters`, `list-detail` |
| 15 | File manager with upload panel and empty state | `list-filters` |
| 16 | Analytics page with date picker and data table | `dashboard`, `list-filters` |
| 17 | Edit-article form with autosave status and delete | `form-page` |
| 18 | Notification center with read and unread tabs | `list-filters`, `list-detail` |
| 19 | API keys page with create, reveal-once, and revoke | `settings`, `list-filters` |
| 20 | Admin audit log with filters and long content | `list-filters` |

Each spec file states the user, the primary task, the data shape, the
required elements, and the states to show. It never names a component.
