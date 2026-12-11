# P2-52 Benchmark runner

## Why

**Request (verbatim):** Merge PR #72 into main; then go on to P2-52 benchmark runner. (The working loop's next ready task, tasks/phase-2.md.)

The task is [tasks/phase-2.md, P2-52](../../../tasks/phase-2.md#p2-52-benchmark-runner):
- **Deliver:** `benchmark/run.ts` and the scorer; `pnpm benchmark` and `pnpm benchmark --spec <n>`; results written to `benchmark/results/`.
- **Accept:** a hand-built passing screen and a hand-built failing screen score correctly for each of the five pass conditions.
- **Check:** `pnpm benchmark --self-test`.

[agent-support.md, Benchmark](../../agent-support.md#benchmark) says the runner:
- creates a fresh project per spec
- runs `heart-ui init`
- starts Claude Code headless with the spec and the MCP server
- scores the result on five conditions:
  1. build and render at 375, 768 and 1280 px without console errors
  2. `heart-ui audit` clean
  3. axe zero violations
  4. layout in `acceptedLayouts`
  5. `mustInclude` by role and accessible name, matched as written there

**The user's words:**
- **Agent access:** "Allowlist (Recommended)". The agent may edit files in the temp project, use the Heart UI MCP server, and run only `heart-ui`, `pnpm build` and `pnpm exec vue-tsc`; anything else is refused.
- **Budget:** "$2 cap, Sonnet (Recommended)", meaning `--max-budget-usd 2` and `--model claude-sonnet-5-5` per spec.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| **Files.** All in `benchmark/`:<ul><li>`spec.ts`: reads a spec file (`readSpec`), shared with `tests/benchmark-specs.test.ts` (P2-51's CR-011).</li><li>`project.ts`: builds the registry, CLI and MCP server once; serves `dist/registry` on loopback; copies the committed Vite template (`tests/cli-e2e/templates/vite`) to a temp folder; installs it with pnpm, preferring the offline store; runs `heart-ui init --yes --registry <served>/r/{name}.json`.</li><li>`agent.ts`: runs Claude Code headless.</li><li>`score.ts`: the five conditions.</li><li>`run.ts`: arguments, the loop and the results file.</li></ul>`pnpm benchmark` runs `node benchmark/run.ts`, as the repo's other scripts run. | Reusing `tests/cli-e2e.test.ts` code | That file is a test with module-level state. The runner copies its `serve` and `startPreview` pattern. |
| **The screen.** The agent builds the spec as the app's only page, starting from `src/App.vue`; it may add files under `src/`. | A route or a named file | The template mounts `App.vue`, and one page per project keeps scoring simple. |
| **The agent run.** `claude -p <prompt>` in the project folder, with:<ul><li>`--model claude-sonnet-5-5` and `--max-budget-usd 2`</li><li>`--permission-mode dontAsk` and `--allowedTools`, as in AC-007 after review round 1: `Read(./**)`, `Edit(./src/**)`, `Write(./src/**)`, `ToolSearch`, `mcp__heart-ui`, `Bash(heart-ui:*)` and `Bash(pnpm build)`. `ToolSearch` loads the MCP tools' definitions on demand and runs nothing; without it, the first run (spec 8) was refused its MCP tools and stopped in 19 s. That is narrower than the answer: the template has no `vue-tsc`. The project copy gets a `build` script that runs `vite build` under `env -i`, with PATH and a HOME of its own (review round 2, S-9).</li><li>`--mcp-config` naming the built MCP server on the local registry build, with `--strict-mcp-config`</li><li>`--setting-sources project`, so the user's own plugins and hooks don't load</li><li>`--no-session-persistence` and `--output-format json`</li></ul>The prompt is the spec's body, after a few lines saying where the page goes, that `pnpm build` must pass, and what the shell allows (`heart-ui …` on PATH and `pnpm build`, one command at a time). The second spec 8 run spent its turns on `npx heart-ui … | tail`, which the allowlist refuses; `npx` isn't allowed, since it could fetch the published package instead of this build. `heart-ui` reaches the built CLI through a shim on `PATH`. Each result records the model, the cost and the duration from the JSON output. | `--bare` | It skips CLAUDE.md discovery, which the benchmark measures (P2-50), and accepts only an API key. |
| **Condition 1.** `vite build`, then `vite preview`. At 375, 768 and 1280 px, the page has to render (`#app` not empty) with no console error and no page error. | — | As written. |
| **Condition 2.** The built CLI's `heart-ui audit --json` on the screen's `.vue` files, with no failure. These are the files under `src/` outside the folders `heart-ui.json`'s aliases name, where the installed items live. | Importing `auditFiles` | The CLI is what a user runs. |
| **Condition 3.** axe-core 4.14.0 (the version the playground pins), run at 1280 px, with zero violations. | — | Named in agent-support.md. |
| **Condition 4.** The layouts the screen uses are the import specifiers in `src/` under `heart-ui.json`'s `aliases.layouts`; the name is the first path segment. `app-shell` doesn't count: it frames every screen. Of the rest, exactly one layout must be used, and it must be in `acceptedLayouts`. | A `data-layout` attribute on every layout | Reading imports needs no registry change. A screen with no layout or two layouts chose none. |
| **Condition 5.** At 1280 px, at load, each element passes when at least one visible element has its role and a name matching `^<name>(?=$\|[\s\p{P}])`, ignoring case (agent-support.md). | — | As written in P2-51. |
| **Results.** `benchmark/results/<date>.json` holds:<ul><li>the date, model, budget and pass rate</li><li>per spec: the number, the file, pass or fail, each condition's result and reason, the cost, the duration, the agent's last message and the tool calls the allowlist refused</li></ul>`--spec <n>` runs one spec and writes `<date>-spec-<n>.json`. | — | One run per day is the expected rhythm (P2-53's two consecutive runs). |
| **Self-test.** `benchmark/self-test/` holds:<ul><li>a spec in the same format: a customer list, `acceptedLayouts: ["list-filters"]`, four required elements</li><li>a passing screen</li><li>nine failing screens, each breaking one condition, each with the text its reason must hold:<ul><li>a console error at mount, an error thrown at mount, nothing rendered</li><li>a raw value, and a raw value in a second file of the screen</li><li>an image with no name</li><li>the `detail-page` layout</li><li>a missing required button, and the required button hidden</li></ul></li></ul>`--self-test` sets up one project, adds the items the screens use, scores each screen and exits 1 unless:<ul><li>the passing screen passes all five conditions</li><li>each failing screen fails its own condition</li><li>every failing screen passes audit and layout, and every one that renders passes the other four too</li></ul>It writes no results file and doesn't run the agent. | Scoring against spec 01 | Its own small spec keeps the hand-built screens short. |
| **Dependencies.** `benchmark/package.json` gains:<ul><li>`axe-core` 4.14.0 (agent-support.md names axe)</li><li>`playwright` 1.65.0 (the root pins it)</li></ul> | — | The task names axe; the rest are already in the workspace. |

| **Containing the agent (after review round 1, S-1, S-2, S-3).** The user chose "Harden + document":<ul><li>The allowlist became `Read(./**)`, `Edit(./src/**)` and `Write(./src/**)` (probed with a real session: reads and writes outside, and edits to `package.json`, are refused).</li><li>`heart-ui` is `benchmark/shim.ts`, which refuses `init`, `--cwd`, `--registry`, and (round 2, S-10) audit paths outside the project by real path.</li><li>The agent's own `pnpm build` clears environment variables but PATH and its own HOME (round 2, S-9). That clears variables only; it is not a sandbox.</li><li>The run ends its children on SIGINT, SIGTERM, SIGHUP and exit (round 2, S-12).</li><li>Glob and Grep: this CLI version has no such tools, and the probe showed the agent listing files through the MCP server and `Read`.</li><li>Claude runs with the maintainer's environment variables left out, but keeps the real HOME, which it needs to sign in.</li><li>The scorer's build, preview and audit run with a scrubbed environment and a temp HOME.</li><li>Children lead their own process groups and are killed as groups.</li><li>The results are redacted and written after each spec; one spec's error fails that spec, and the run goes on.</li></ul> | A container | It needs Docker and the agent's login inside it; the user chose to harden and document instead. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** `readSpec` reads a spec's `acceptedLayouts`, `mustInclude` and body, and `tests/benchmark-specs.test.ts` uses it.
- **AC-002** `namePattern(name)` matches an accessible name equal to the given name, or starting with it followed by a space or punctuation, ignoring case. "Unread 35" matches "Unread"; "Unread" doesn't match "Read".
- **AC-003** `layoutsUsed(root)` returns the layout names imported under the project's `aliases.layouts` in `src/`, and the layout condition passes only when, leaving out `app-shell`, exactly one layout is used and it is accepted.
- **AC-004** `parseArgs` accepts no flag, `--spec <n>` (1 to 20) or `--self-test`, and refuses anything else with a usage message.
- **AC-005** `pnpm benchmark --self-test`:
  - the hand-built passing screen passes all five conditions
  - each hand-built failing screen fails its own condition: render, audit, axe, layout or required elements
  - every failing screen passes audit and layout, and every one that renders passes the other four too
- **AC-006** `pnpm benchmark` and `--spec <n>` set up a project per spec, run the agent with the allowlist, budget and model above, score it, and write the results file. *Manual:* one spec run end to end (`pnpm benchmark --spec 8`), with its results file read.

- **AC-007** The agent is kept to its project:
  - its file tools are `Read(./**)`, `Edit(./src/**)` and `Write(./src/**)`, with no bare file or Bash rule
  - the `heart-ui` shim refuses `init`, `--cwd`, `--registry`, and audit paths outside the project (by real path)
  - the agent's `pnpm build` clears environment variables except PATH and its own HOME
  - the scorer's builds and previews run with a scrubbed environment: only PATH, LANG, TMPDIR, CI, a temp HOME and a temp cache
- **AC-008** Every run keeps its results:
  - a run that finds `<date>.json` already there writes `<date>-2.json`, then `-3`
  - one spec's error fails that spec and the run goes on
  - the file is written after each spec
  - paths under the work folder and the home folder are redacted

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/benchmark-runner.test.ts › AC-001 | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "AC-001"` |
| AC-002 | tests/benchmark-runner.test.ts › AC-002 | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "AC-002"` |
| AC-003 | tests/benchmark-runner.test.ts › AC-003 | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "AC-003"` |
| AC-004 | tests/benchmark-runner.test.ts › AC-004 | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "AC-004"` |
| AC-007 | tests/benchmark-runner.test.ts › AC-007 | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "AC-007"` |
| AC-008 | tests/benchmark-runner.test.ts › AC-008 | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "AC-008"` |
| AC-005 | benchmark/self-test.ts › selfTest | `pnpm benchmark --self-test` |
| AC-006 | manual | `pnpm benchmark --spec 8` (spends up to $2) |

## Definition of Done

Not configured. `pnpm check`'s unit tests and lint apply, plus the task's check, `pnpm benchmark --self-test`.

## Must never break

- No registry item, package API or build output changes.
- The agent's tools stay inside its temp project: reads in the project, writes under `src/`, and only the guarded `heart-ui` and `pnpm build` in the shell. Code it writes under `src/` still runs at build and in the browser, and agent-support.md says so.

## Failure modes

- **An agent that runs past its budget:** `--max-budget-usd` stops it. The spec scores what's on disk.
- **An agent or build that hangs:** each step has a timeout (agent 20 min, build 5 min). The spec fails with the reason, and the run goes on.
- **A process left holding a port:** every child is tracked and killed on exit, as in the e2e test.
- **Concurrency:** specs run one after another.
- **Persisted data, migration and deploy:** none apply.

## Out of scope

- A full run and the fixes it leads to (P2-53).

## Review

- **Recommended and chosen:** security and code, by the trigger list (high risk: the runner starts an agent and builds the code it writes; not asked). The UI review didn't fire, since the only `.vue` file is a self-test fixture.
- **Verdicts:** the security and code reviews ran together (`sdlc:code-reviewer` on opus), with reports in `.sdlc/.work/findings/2026-12-11-l-p2-52-benchmark-runner/`.
  - **Round 1** (`code-reviewer-r1.md`): FAIL on S-1, S-3, CR-001 to CR-005, CR-007 and CR-008.
  - **Round 2** (`code-reviewer-r2.md`): FAIL on CR-011 and S-12. At the cap, the user chose one more round.
  - **Round 3** (`code-reviewer-r3.md`): FAIL on CR-017, a missing test. The user chose "Fix and ship" without a fourth round. The fixes after it are tests and docs.
- **Fixed:**
  - **S-1:** the agent's writes are confined to `src/`. The user chose "Harden + document", not a container.
  - **S-2:** the file tools are scoped. A live probe confirmed it.
  - **S-3, S-10:** the shim refuses `init`, `--cwd`, `--registry`, and audit paths outside the project.
  - **S-4:** results are redacted.
  - **S-6:** the shim is quoted.
  - **S-8, S-12:** children run in process groups and are ended on SIGINT, SIGTERM, SIGHUP and exit.
  - **S-9, S-14:** the scorer's builds and the agent's own build run with environment variables cleared. The docs say this is not a sandbox.
  - **CR-001, CR-011:** one spec's error doesn't stop the run, and results are saved after each spec. Both are tested.
  - **CR-002:** in-page steps have timeouts.
  - **CR-003:** a new results file per run, on the local date, recording the commit.
  - **CR-004:** the entry check compares real paths.
  - **CR-005:** comments and relative imports are handled.
  - **CR-007, CR-016:** the self-test has ten screens, each with its expected reason.
  - **CR-008:** the agent's cache is separate.
  - **CR-009:** the aliases are validated.
  - **CR-014, CR-018:** results are fsynced, then renamed, and the temp file is ignored.
  - **CR-017, CR-019:** the scorer's environment and the shim's symlink check are tested.
  - **FP-1 to FP-6.**
- **Not fixed** (follow-ups for P2-53, as the user chose):
  - **CR-006:** checks run at networkidle plus 1 s, so a screen with a deliberate loading delay can score differently between runs.
  - **CR-010:** the temp projects are not removed. A tool safety check refused code that deletes folders.
  - **CR-012:** files the agent edits inside the item folders escape audit.
  - **CR-013:** a browser crash fails the rest of the run.
  - **CR-015:** the layout check reads imports with a regex.
  - **S-5:** the agent's code can reach the network from Chromium. Documented.
  - **S-11:** shell chaining after `heart-ui` is unprobed.
  - **S-13:** commands the agent's Bash starts may outlive the group kill.
- **Trust anchor:** the user accepted the changed criteria and tests after rounds 1 and 2. This round's test changes are asked about next.
- **Drift and manual checks:**
  - **Deviations:** every file, export and dependency, and each test change with its red run recorded again against the base.
  - **AC-006, manual:** `pnpm benchmark --spec 8` run end to end. Five runs cost about $0.82 in all:
    - one refused ToolSearch
    - one spent its turns on piped `npx` commands
    - one had no login after the environment scrub
    - two passed with the final sandbox
  - **AC-005:** `pnpm benchmark --self-test` passes all ten screens.
  - **Full suite:** `tests/registry-publish.test.ts`, which this change doesn't touch, timed out at 5 s twice under machine load (load average about 30). It passed alone three times, and on the later full runs.
- **Security:** two existing workspace packages were added to the benchmark package, at their pinned versions.

