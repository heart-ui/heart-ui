# Demo screen states

## Why

**Request (verbatim):** do the a5 requires too

Audit A5 judges a block's demo as a screen, so a demo whose screen has a data region must handle loading and error even when the block renders neither. `filter-bar`'s demo (P2-32) did that with branches no gallery, screenshot or axe run ever showed ([docs/questions.md](../../../docs/questions.md), 2026-12-03 P2-32). This adds `meta.demoStates`, so a block's demo can offer its screen's other states and the runners check them.

**The user's words:** asked which way to resolve it, they chose "Demo screen states": an optional `meta.demoStates` in `item.json` that the gallery and the visual, axe and SSR runners read, with `filter-bar`'s demo then offering loading and error.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `meta.demoStates`: optional, on blocks only, a subset of `empty`, `loading`, `error`, `long`; the demo's states are `default`, then the union with `states` in the usual order | Adding the states to `meta.states` | `states` tells agents what the block renders; the bar renders none of them. |
| One place computes the list (`statesFor` in `apps/demo-states.ts`), so the gallery, browser tests, visual and SSR runners agree | A second reader for the new field | Every runner already goes through it. |
| `filter-bar`'s demo: `loading` shows skeleton rows with the data region busy, `error` shows the alert and Retry, which brings the rows back | Leaving Retry inert | Errors offer retry (layout-rules), and a Retry that does nothing would fail a reader. |

## Acceptance criteria

- **AC-001** A block's demo is shown in `default`, then each state in `states` or `demoStates`, in the order `empty`, `loading`, `error`, `long`; a malformed `demoStates` is ignored.
- **AC-002** The registry build accepts `demoStates` on a block and keeps it in the built item's `meta`; it rejects a value outside the four states, and `demoStates` on a `ui` item.
- **AC-003** `filter-bar`'s demo in `loading` keeps the bar and shows skeleton rows in a busy data region; in `error` it shows the alert, and Retry brings the rows back.
- **AC-004** axe reports no violations in each `filter-bar` demo state, `loading` and `error` included, light and dark, and at 375 px.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/demo-states.test.ts › demo states › adds a block's demoStates to its states, in the usual order | `pnpm exec vitest run tests/demo-states.test.ts -t "adds a block"` |
| AC-002 | tests/demo-states.test.ts › demo states › builds a block with demoStates; rejects demoStates outside the four states | `pnpm exec vitest run tests/demo-states.test.ts -t "demoStates"` |
| AC-003 | registry/blocks/filter-bar/FilterBar.test.ts › FilterBar › demo data states | `pnpm test:browser registry/blocks/filter-bar/ -t "demo data states"` |
| AC-004 | registry/blocks/filter-bar/FilterBar.test.ts › FilterBar › axe | `pnpm test:browser registry/blocks/filter-bar/ -t "axe"` |

## Must never break

- Every other item's demo states, baselines and SSR pages stay as they are: no other `item.json` sets `demoStates`.
- `meta.states` keeps its meaning for agents: what the item itself renders.
- No token value or name changes.

## Out of scope

- `demoStates` on layouts: a layout's states are its own data region's, so `states` covers them.

## Review

- **What fired and why:**
  - Security, because the diff touches `areas.sensitive` (`.changeset/**`).
  - Code, because `## Public Surface` adds `config meta.demoStates`.
  - Both chosen by the trigger table (low risk, not asked).
- **Verdicts:**
  - Security: `.sdlc/.work/findings/2026-12-03-m-demo-screen-states/security-r1.md` PASS, no findings.
  - Dependency audit (`pnpm audit --prod`): `dependency-audit-r1.md` PASS. Unchanged from P2-32: every advisory is in the private Nuxt playground's tooling, and the lockfile is unchanged; rated low.
  - Code, round 1 (built-in `code-review high`): `code-reviewer-r1.md` FAIL. CR-001 raised to high (a recurring defect); CR-005 a bug; CR-002 to CR-004 and CR-006 not bugs.
  - Code, round 2 (`sdlc:code-reviewer`): `code-reviewer-r2.md` PASS. Every round 1 fix holds, and the fixes added no bug.
- **Fixed (high):**
  - CR-001: the demo's Retry removed itself and dropped focus to the page. Focus that was on it now moves to the bar's search field. Test: demo retry focus › moves focus to the search field when Retry, chosen by keyboard, goes away.
- **Fixed (medium and low bugs), each with a test first:**
  - CR-005: `statesFor` reads `demoStates` for blocks only, as the build allows.
  - CR-002: comments and meta types in `DemoStates.vue`, `demo-state.ts`, `gallery-rules.ts` and `demo-files.ts` name `demoStates` beside `states`.
  - Self-found while building: the first loading and error baselines showed pagination below a region with no rows. Pagination now shows only while the table has rows. The demo test checks it.
- **Tickets:**
  - CR-003: `demoStates` ships in the published item `meta`. `docs/registry.md` says agents read `states`. Stripping it from the built JSON is the other option.
  - CR2-1: three reworded comments run past 100 columns (cosmetic; Prettier doesn't wrap comments).
- **Drift and manual checks:**
  - Deviations: the test changes, each recorded red at the base; 12 regenerated default and long baselines (the state switch now offers four states); `statesFor`'s parameter; `knowledge/log.md`; CR-002's comment and type edits.
  - CR-004 and CR-006 are process: the owner approves baselines at merge, and Ship makes the branch.
  - No manual ACs. 24 baselines await approval at merge: 12 new (`loading`, `error`) and 12 regenerated (`default`, `long`).
  - `pnpm check:item filter-bar` passed all 8 steps; `pnpm test:ssr` passed.
- **Security:** no findings, no secrets.
- **Lessons filed:** [knowledge/gotchas/test-harness.md](../../../knowledge/gotchas/test-harness.md) (the A5 gotcha now points to `meta.demoStates`).
