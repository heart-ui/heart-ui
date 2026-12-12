# P2-53 Benchmark fix loop

## Why

**Request (verbatim):** P2-53 Benchmark fix loop (tasks/phase-2.md): do a full `pnpm benchmark` run; for every failure find the cause (docs gap, missing block, unclear rule, tool bug) and fix it in the library or docs, without editing specs or pass conditions; accept when the pass rate is at or above 80% on two consecutive full runs.

The task is [tasks/phase-2.md, P2-53](../../../tasks/phase-2.md#p2-53-benchmark-fix-loop). The beta gate (P2-56) needs the benchmark at or above 80%. The pass conditions are in [agent-support.md, Benchmark](../../agent-support.md#benchmark).

**Run 1** (`benchmark/results/2026-12-11.json`, commit 6ca60b6) passed 2 of 20 (10%). The failures, each traced to a cause:

| Specs | What failed | Cause | Kind |
|---|---|---|---|
| 01, 10, 20 | Every condition: `src/App.vue` was still the empty starter | The temp projects live under `os.tmpdir()`, which on macOS is `/var/…`, a symlink to `/private/var/…`. The agent's file tools resolve the real path, `/private/var/…/src/App.vue`, and the allowlist's `Write(./src/**)` refused every write. | Tool bug (runner) |
| 07, 08, 09, 11, 12, 16, 18 | render: `Cannot destructure property 'body' of 'fluent[name]' as it is undefined` | `Icon` looks its name up in a set of 15 names and destructures the result. Agents guessed names such as `calendar`, `archive` and `arrow-left`. The `IconName` type would catch them, but `vite build` doesn't type-check, so the whole page throws at mount. | Library bug, plus a docs gap: nothing lists the names |
| 02, 04–07, 09, 12, 14–18 | axe: `landmark-one-main`, `region`, `landmark-banner-is-top-level` | The content layouts (`list-filters`, `list-detail`, `dashboard`, `form-page`, `settings`, `detail-page`) render a `div` and leave the page's `main` to `app-shell`. A screen rooted at a content layout, which audit A1 accepts and names, has no `main` landmark. Agents that wrapped the layout in a `<main>` were told by A1 to make the layout the root, and then lost the landmark. | Library gap: the A1 rule and the layouts disagree |
| 11 | audit: A1 and A5 on `src/components/app/RangeCalendar.vue` | The agent split a part into its own file; audit applies A1 to every file. The gap P2-52 logged in docs/questions.md. | Tool gap |
| 13 | layout: no layout | The agent used `app-shell` with no content layout for the billing page. | Agent choice |
| 18 | axe: `label-content-name-mismatch` | The agent's own `aria-label` on its buttons doesn't contain their visible text. | Agent mistake |

The first three causes account for 17 of the 18 failures. This change fixes them and reruns. A cause that still fails specs on the next run is traced and fixed in the same way, and is added to this record before Review.

**Run 2** (2026-12-11, not kept): specs 01–04 ran before the maintainer's Claude usage limit stopped every later agent session, so it is not a full run. 02 now passed. Two causes remained:

| Specs | What failed | Cause | Kind |
|---|---|---|---|
| 01 | Every condition: `Write` to `src/App.vue` refused again, at the real path | The agent ran `cd src` (Claude Code allows it), and the allowlist's relative rules (`./src/**`) then resolve against `src/`, so `src/App.vue` no longer matches. Reproduced with a headless session; rules anchored to the project's absolute path (`//<root>/src/**`) allow it after `cd src` and still refuse a write outside `src/`. The same cause explains run 1's 10 and 20, whose agents wrote `cat > App.vue` from inside `src/`. | Tool bug (runner) |
| 04 | render: `Injection Symbol(FieldRootContext) not found` | A `FormDescription` placed outside any `FormField`. It wraps Reka's `FieldDescription`, which requires a field, so the page throws at mount. `FormLabel` (Reka's `FieldLabel`) does the same. | Library bug |

**Run 3** (`benchmark/results/2026-12-12.json`) passed 17 of 20 (85%). All three failures (03, 11, 16) have one cause, the gap P2-52 logged: the agent put a chart or a calendar in its own component (`src/components/sales/ChannelChart.vue`, `src/components/RangeCalendar.vue`), and audit gave it the screen checks A1 (a layout at the root) and A5 (loading, error and empty states). The part's screen has both. Kind: tool gap (audit). With it fixed, runs 4 and 5 are the two consecutive runs, on the final code.

**Run 4** (2026-12-12, not kept): specs 01–10 all passed, then the maintainer's 5-hour usage limit stopped every later session. The runner scored those sessions as failures and printed "Pass rate 50%", so a cut-off run reads like a real score. Kind: tool bug (runner).

**Run 5** (`benchmark/results/2026-12-12-2.json`) passed 18 of 20 (90%), before review. Neither failure has a library cause. In 13 the agent's billing page showed no card on file, so it had no "Update card" button to find; in 16 the agent's own `aria-label` didn't contain a button's visible text (the same agent mistake as run 1's 18). **Run 6** was stopped by hand after 7 specs (all passed) when review round 1 changed the audit and the layouts, so it is not kept. AC-005 counts only runs on the code review passed.

**Run 7** (not kept) passed 01–03, then the usage limit stopped it at 04; the new stop (AC-009, AC-012) ended the run and marked it not full. **Runs 8 and 9**, on the code review round 2 passed (working tree from HEAD 481430a, unchanged between them but for `docs/sdlc/todo.md`): run 8 (`benchmark/results/2026-12-12-3.json`) passed 19 of 20 (95%), run 9 (`benchmark/results/2026-12-12-4.json`) 20 of 20 (100%). AC-005 is met. Run 8's one failure, 15, has run 5's 13's cause: the agent showed the empty state on first load, so the search field and the table the spec requires weren't there. Nothing in the agent docs says a screen's first render is its populated state. Fixing it would have changed the code between the two counted runs, so it is a follow-up in `docs/sdlc/todo.md`.

**The user's words:** None beyond the request. The working agreement ([agent-runs.md](../../../knowledge/conventions/agent-runs.md)) delegates in-flow decisions.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| **The runner makes its work folder under the real temp path** (`realpathSync(tmpdir())`). | Allowing both spellings in the allowlist | One path, so every tool and the allowlist agree; the allowlist stays as P2-52 wrote it. |
| **`Icon` renders nothing for a name not in its set** instead of throwing. In development it warns, naming the unknown name. Its doc comment lists the names. | Throwing a clearer error; adding the names agents guessed | An icon is decorative (`aria-hidden`), so a missing one must not take the page down. A clearer error still breaks the screen. Adding icons on guesses isn't a fix: the next agent guesses others. |
| **A content layout renders the page's `main` landmark when it is not inside `app-shell`**, and a `div` inside it, as now. `app-shell` provides an injection key from a new lib item, `registry/lib/landmark/`, and the layouts read it. | Docs only (tell agents to wrap the screen in `app-shell`); an `as` prop; making A1 refuse a content layout at the root | A1 accepts a content layout at the root, and a Nuxt page under `app-shell` is one, so A1 can't tell the cases apart in a single file. The layout can, at render time and on the server too. An `as` prop asks every caller to know the landmark rule. Logged in docs/questions.md. |
| **The injection key is its own lib item, `landmark`**, a dependency of the seven layouts. | A dependency of each layout on `app-shell`; a second file in `utils` | `app-shell` would install the sidebar and drawer with every layout. The agent API index names a lib by its one top-level module, so a second file in `utils` would hide `cn`. |
| **The runner's file rules are absolute**, anchored at each project's root with `//`, as Claude Code reads an absolute path. | Refusing `cd` | `cd` is harmless, and refusing it would leave the rule's meaning tied to the session's folder. |
| **`FormLabel` and `FormDescription` outside a `FormField` render plain text** (`Label`, and a `p` with the description's classes) instead of throwing; inside one they are Reka's field parts, as now. | Throwing a clearer error | A misplaced help text must not blank the page; `Input` already works with or without a field. |
| **Audit skips A1 and A5 for a part:** a `.vue` file that another file named in the same `audit` call imports. Imports are read with the script parser; a relative path resolves from the importer, and an `@/` or `~/` path matches a named file by its path suffix. Every other check still applies to the part, and a file audited alone is a screen, as before. | Skipping A1 for every file that isn't `App.vue` or under `pages/` | Only the named set shows what renders what; a file nobody imports may be a screen. A suffix match needs no alias lookup, and only named files can match. |
| **The runner stops at a usage limit**: when an agent session ends with Claude Code's usage-limit message, the run stops after that spec, keeps what it scored, records `stopped` with the reason, says the run is not a full one and exits 1. | Scoring the rest as failures; retrying after the reset | A limit is the maintainer's quota, not the library: scoring it hides that, and waiting hours inside a run ties up the terminal. |
| **Not fixed here:** the missing layout (13) and the agent's own `aria-label` (18) in run 1. Each is one spec and an agent choice the rules already cover; neither recurred in run 3. | — | — |

## Acceptance criteria

- **AC-001** The benchmark's work folder is a real path, with no symlink in it, so a file tool that resolves the real path writes inside the allowlist.
- **AC-002** `Icon` with a name not in its set renders nothing and doesn't throw; a known name still renders its SVG.
- **AC-003** Each of the six content layouts renders one `main` landmark when mounted on its own, and none inside `app-shell`, so the page has exactly one `main`.
- **AC-004** The layout specs, `layout-rules.md` and the agent docs say a content layout renders the page's `main` outside `app-shell`, and the `Icon` doc comment lists its names.
- **AC-006** The agent's file rules are anchored to its project's absolute path, so they still allow writes under `src/` after the agent changes folder, and none is relative.
- **AC-007** `FormLabel` and `FormDescription` outside a `FormField` render their text and log no error.
- **AC-008** `heart-ui audit` passes A1 and A5 for a `.vue` file that another named file imports, by a relative or an `@/` path; a named file nothing imports, or a part audited alone, still gets them.
- **AC-009** A session ended by the usage limit stops the run after that spec, keeping the specs scored so far; any other agent error still scores as a failure and the run goes on.
- **AC-010** Every demo, in the galleries and the test harness, renders exactly one `main`: the wrapper adds none around a demo that uses any layout.
- **AC-011** Audit makes a part only of a named `.vue` file reachable, through value imports in named `.vue` files, from a named `.vue` screen that no named `.vue` file imports. A script importer (`main.ts`, a router), a type-only import, or files that only import each other make no part, and `@/` or `~/` names one file under `src/`, `app/` or the project root.
- **AC-012** The runner stops on each usage-limit wording Claude Code prints, and on two sessions in a row that end in an error at no cost; a spec the limit cut off is left out of the pass rate.
- **AC-013** The runner refuses a temp folder whose real path holds glob characters, which the agent's file rules would read as a pattern.
- **AC-014** A content layout inside `auth` renders no second `main`.
- **AC-005** Two consecutive full runs of `pnpm benchmark` each pass at or above 80%, with no spec, pass condition or scorer changed to raise the score.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/benchmark-runner.test.ts › makes its work folder at a real path | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "work folder at a real path"` |
| AC-002 | tests/icon.test.ts › AC-002 | `pnpm exec vitest run tests/icon.test.ts` |
| AC-003 | registry/layouts/app-shell/AppShell.test.ts › page landmark | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts ../../registry/layouts/app-shell/AppShell.test.ts -t "page landmark"` |
| AC-006 | tests/benchmark-runner.test.ts › keeps the agent to the project | `pnpm exec vitest run tests/benchmark-runner.test.ts -t "keeps the agent to the project"` |
| AC-007 | registry/ui/form/Form.test.ts › outside a field | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts ../../registry/ui/form/Form.test.ts -t "outside a field"` |
| AC-008 | packages/cli/test/audit.test.ts › a part another named file imports | `pnpm exec vitest run packages/cli/test/audit.test.ts -t "a part another named file imports"` |
| AC-009 | tests/benchmark-limit.test.ts | `pnpm exec vitest run tests/benchmark-limit.test.ts` |
| AC-010 | apps/playground-vite/test/demos.browser.test.ts › page landmark | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts test/demos.browser.test.ts -t "page landmark"` |
| AC-011 | packages/cli/test/audit-parts.test.ts | `pnpm exec vitest run packages/cli/test/audit-parts.test.ts` |
| AC-012 | tests/benchmark-stop.test.ts › usage limit | `pnpm exec vitest run tests/benchmark-stop.test.ts -t "usage limit"` |
| AC-013 | tests/benchmark-stop.test.ts › work folder | `pnpm exec vitest run tests/benchmark-stop.test.ts -t "work folder"` |
| AC-014 | registry/layouts/auth/Auth.test.ts › leaves the only main to auth | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts ../../registry/layouts/auth/Auth.test.ts -t "leaves the only main to auth"` |
| AC-004 | manual | Docs: read in the diff |
| AC-005 | manual | `pnpm benchmark`, twice; each run spends up to $40. The results files are committed. |

## Review

**Round 1** (code review FAIL, security FAIL; dependency audit one medium in `playground-nuxt` only, out of this change):

- **CR-001 (high):** the BreadcrumbBar and PageHeader demos rendered two `main`s, since the gallery wrapper only knew `app-shell` and `auth` render one. Fixed: the wrapper reads the tag list from every layout's demo folder (AC-010).
- **CR-002, S1, S2, S3, CR-009 (medium):** audit made a file a part when any named file imported it, so `main.ts` or a router importing `App.vue`, a cycle, or a suffix match switched A1 and A5 off for a real screen. Fixed: a part is reachable through `.vue` value imports from a named `.vue` file nothing imports; `@/` and `~/` resolve under `src/`, `app/` or the root (AC-011).
- **CR-005, CR-007, CR-008:** the stop knew one usage-limit wording, and a cut-off spec counted as a failure. Fixed: more wordings, a stop after two zero-cost errors in a row, and the limit-cut spec left out of the rate (AC-012).
- **S4 (low):** glob characters in the temp path would widen the agent's file rules. Fixed: refused (AC-013).
- **CR-011:** a content layout inside `auth` added a second `main`. Fixed: `auth` provides the landmark (AC-014).
- **CR-003, CR-004, CR-010, CR-012, CR-013, FP-1–4:** a form-page note on leaving its `Form` unnamed, the changeset's note to update `app-shell` with the layouts, a test that the Icon comment lists the set, the audit-parts step in the agent templates, test clean-up, and wording.

**Round 2** (code review PASS, security PASS). FP-A and FP-B (a test title, two long lines) fixed. Left as follow-ups in `docs/sdlc/todo.md`: S5 (medium, a decoy root file nothing imports can still make the real screen a part), S6 (low, unconfirmed: `(`, `)` and `,` in TMPDIR), CR-014 (low: the stop path end to end) and CR-015 (low, unconfirmed: the fallback stop's specs in the rate). S5 needs an agent writing a file on purpose to dodge the audit; no benchmark agent did, and closing it means choosing which files are always screens, a decision of its own.

## Definition of Done

Not configured. `pnpm check`'s unit tests and lint apply, plus the task's check, `pnpm benchmark`.

## Must never break

- No benchmark spec, pass condition or scorer changes (the task forbids it).
- A content layout inside `app-shell` renders exactly as before: a `div`, so the visual baselines stay as they are.
- `Icon` with a known name renders the same SVG as before.
- The agent's tools stay inside its temp project.

## Failure modes

- **A user's own shell with its own `main`** gets a second `main` from a content layout inside it. `layout-rules.md` already puts every signed-in screen inside `app-shell`; the changeset names the change.
- **SSR:** the landmark is chosen from an injected value, which works on the server; no DOM is read.
- **Persisted data, concurrency, migration and deploy:** none apply.

## Out of scope

- Changing any spec, pass condition or the scorer.
- Adding icons to the set.
