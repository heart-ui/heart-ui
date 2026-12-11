# P2-50 Project rule files

## Why

**Request (verbatim):** Merge PR #70 into main; then go on to P2-50 project rule files. (The working loop's next ready task, tasks/phase-2.md.)

The task is [tasks/phase-2.md, P2-50](../../../tasks/phase-2.md#p2-50-project-rule-files): "`init` writes `AGENTS.md` (rules plus the API index from P2-59) and the skill, and links `AGENTS.md` from an existing `CLAUDE.md`; never overwrites user content." Accept: "e2e test asserts both cases (no file, existing file)." Check: `pnpm test:cli-e2e`. The rules are in [agent-support.md, Project rule files](../../agent-support.md#project-rule-files): `AGENTS.md` carries the API itself, since an always-loaded index beat on-demand skills, and `init` rewrites the index's default aliases to the project's.

P1-14 already writes the rules block into `AGENTS.md` (created, or appended once behind a marker) and adds a pointer to an existing `CLAUDE.md`. Three parts are still missing:
- the API index in `AGENTS.md`
- the skill
- the end-to-end test

P2-59 publishes both at `/agents/api-index.md` and `/skills/heart-ui/SKILL.md`.

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| **Fetching.** `init` fetches the index and the skill from the `@heart-ui` registry, beside the `r/` folder its item template names, the same way `list` finds `registry.json`. The registry client gains a `fetchText(path, check)` that shares the JSON fetch's rules:<ul><li>https only, and every redirect hop checked</li><li>30-second timeout and 5 MiB cap</li><li>cache fallback on a network error or a 5xx</li><li>a 404 means "not found"</li></ul>A body that doesn't start as the file should is refused, as a captive portal's page would be: the index must start with `# Heart UI API`, and the skill with frontmatter `name: heart-ui`. Either failure stops `init` before it writes anything. | Bundling copies in the CLI | The registry is what the CLI's items come from. A copy bundled in the CLI would go stale between releases. |
| **AGENTS.md.** The Heart UI block holds the rules, then the index. The index's headings drop one level (`# Heart UI API` becomes `## API`). The default aliases in its kind headings (`` `@/components/ui` `` and the others) become the project's `heart-ui.json` aliases. The rules stay under 40 lines. | A link to the index | "`AGENTS.md` carries the API itself." |
| **The skill.** It goes to `.agents/skills/heart-ui/SKILL.md` and `.claude/skills/heart-ui/SKILL.md`, as written:<ul><li>`.agents/skills/` is where `npx skills add` keeps a project skill, and Codex, Cursor, GitHub Copilot, Gemini CLI and OpenCode read it.</li><li>Claude Code reads `.claude/skills/`.</li></ul>The paths come from vercel-labs/skills (its README, `docs/agents.md` and `docs/commands.md`) and agentskills.io/specification, read 2026-12-11. Both are copies, not links, because links need privileges on Windows. A `SKILL.md` that already exists at either path is left as it is and named in the output, so a skill installed with `npx skills add`, or edited, survives. | Only `.agents/skills` (Claude Code wouldn't load it); links | Two plain files reach every agent the skills CLI lists, on every OS. |
| **The end-to-end test.** It runs `init` on the committed templates against the locally served registry build:<ul><li>**No file:** on the Vite template, `AGENTS.md` is created holding the rules and the index, and both skills equal the served `SKILL.md`.</li><li>**Existing file:** on the Nuxt template, before `init` runs, the test writes an `AGENTS.md`, a `CLAUDE.md` and a `.claude/skills/heart-ui/SKILL.md` of its own. After it, `AGENTS.md` starts with the user's text and holds the block once, `CLAUDE.md` starts with the user's text and points at `AGENTS.md` once, the user's skill is unchanged, and `.agents/skills/heart-ui/SKILL.md` is written.</li></ul>The templates stay as committed. | A new template | The task's two cases, on the apps the e2e already builds. |
| The unit tests' fake registry serves any built file, not only `r/<name>.json`. The P1-14 test "writes AGENTS.md with the rules, under 40 lines" now measures the rules part, which ends where the index begins. | — | The 40-line limit is on the rules ("The rules, under 40 lines"); `AGENTS.md` now carries the index too. |
| `docs/agent-support.md` names the skill paths. A `heart-ui` minor changeset. | — | — |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** `init` writes the API index into the Heart UI block of `AGENTS.md`, after the rules:
  - The index comes from the registry's `agents/api-index.md`, with its headings one level down and its kind aliases set to the project's.
  - The rules part stays under 40 lines.
  - With no `AGENTS.md`, the file is created. With one that doesn't hold the block, the block is appended and the user's text is kept as it was.
- **AC-002** `init` writes the registry's `skills/heart-ui/SKILL.md` to `.agents/skills/heart-ui/SKILL.md` and to `.claude/skills/heart-ui/SKILL.md`. An existing `SKILL.md` at either path is left unchanged, and the output names it. When one link makes both paths the same file (`.claude/skills` → `.agents/skills`), it is written once. A skill path that leads through a link outside the project, or through a dangling link, stops `init` with an error naming it, and nothing is written.
- **AC-003** If the index or the skill can't be fetched, or isn't what it should be (a wrong start, or an index holding the block's markers), `init` stops with an error naming it and writes nothing. A `--registry` template that names items outside its file name (`…/item.json?name={name}`) has no folder to find them in: `init` sets up without the index and the skill, and its output names them as skipped.
- **AC-004** End to end, against the served registry build:
  - On the Vite template with no rule files, `init` creates `AGENTS.md` with the rules and the index, and both skills equal the served `SKILL.md`.
  - On the Nuxt template with the user's own `AGENTS.md`, `CLAUDE.md` and `.claude/skills/heart-ui/SKILL.md`, the user's text stays at the head of the first two and the skill is unchanged. `AGENTS.md` holds the block once, `CLAUDE.md` points at `AGENTS.md` once, and `.agents/skills/heart-ui/SKILL.md` is written.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | packages/cli/test/init.test.ts › AC-001 | `pnpm exec vitest run packages/cli/test/init.test.ts -t "P2-50 AC-001"` |
| AC-002 | packages/cli/test/init.test.ts › AC-002 | `pnpm exec vitest run packages/cli/test/init.test.ts -t "P2-50 AC-002"` |
| AC-003 | packages/cli/test/init.test.ts › AC-003 | `pnpm exec vitest run packages/cli/test/init.test.ts -t "P2-50 AC-003"` |
| AC-004 | tests/cli-e2e.test.ts › AC-004 | `pnpm test:cli-e2e` |

## Definition of Done

Not configured (`brief.py` prints no `definition of done`). The project's own [definition of done](../../conventions.md#definition-of-done) applies through `pnpm check`, which includes the CLI end to end.

## Must never break

- `init` never overwrites or truncates a file it didn't create:
  - `AGENTS.md` and `CLAUDE.md` are only appended to, once.
  - An existing skill is left alone.
- `init` still writes nothing when any fetch fails, and `heart-ui.json` is still written last.
- `add`, `list` and `audit` are unchanged.

## Failure modes

- **A captive portal or proxy answers 200 with its own page:** the start check refuses it → AC-003.
- **The registry is unreachable, but a cached copy exists:** the copy is used, with a warning, as for items.
- **An older registry has no `agents/api-index.md` (404):** `init` stops, naming the file → AGENTS.md isn't half-written.
- **A `.claude/skills/heart-ui` link made by `npx skills add`:** it exists, so it is left alone → AC-002.
- Concurrency, migration and deploy: none apply.

## Out of scope

- Updating `AGENTS.md` or the skill on a later `init` or `add` (an `update` command).
- Skills for agents with their own folders, other than Claude Code (Windsurf and others).

## Review
