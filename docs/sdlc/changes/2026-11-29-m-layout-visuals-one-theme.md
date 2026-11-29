# Layout screenshots in one theme

## Why

**Request (verbatim):** "Go with 1", choosing: "Test layouts in one theme. Shoot layouts in the default theme, light and dark; the themes are already covered by each component's own screenshots. That cuts a layout from 180 screenshots to 30, which roughly undoes the last three layouts' growth."

CI's `check` job went from 12.8 min (27 Nov) to 26 min (PR #33): each full layout adds 180 screenshots (5 states × 6 themes × 2 modes × 3 widths) and about 2–3 min. Four more layouts and the blocks would pass 30 min. A layout composes components whose own baselines already cover all six themes, so its other five themes repeat what those catch; what a layout adds is arrangement, which one theme shows.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Layouts are screenshotted in the `default` theme only, light and dark, at 375, 768 and 1280 px, in every state. `ui` and blocks keep all six themes | Blocks too; fewer widths or states | The user chose layouts. Blocks have none yet: a later change can apply the same rule when they come. Widths and states are what a layout's arrangement changes with. |
| One helper, `visualThemes(kind)` in `apps/demo-files.ts`, names the themes per kind; the visual spec and the matrix test both read it | Filtering in the spec alone | The matrix test would then demand baselines the spec no longer makes. |
| The matrix test also fails on a baseline the matrix doesn't name | Leaving orphan files | Without it the 510 dropped screenshots could linger or come back unnoticed. |
| Definition of done 4 in `docs/conventions.md` says layouts use the default theme | Leaving the docs | The docs would contradict the gate. |

## Acceptance criteria

- **AC-001** Layouts are in the matrix in the `default` theme only; `ui` and blocks in all six presets.
- **AC-002** Every baseline the matrix names exists, and no baseline outside it does.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/visual-matrix.test.ts › visual matrix covers every theme › shoots layouts in the default theme only | `pnpm exec vitest run tests/visual-matrix.test.ts -t "default theme only"` |
| AC-002 | tests/visual-matrix.test.ts › visual matrix covers every theme › has exactly the baselines the matrix names | `pnpm exec vitest run tests/visual-matrix.test.ts -t "exactly the baselines"` |

## Must never break

- Every remaining baseline matches unchanged: no screenshot is regenerated.
- `ui` baselines keep all six themes.

## Out of scope

- Blocks (none exist yet), CI sharding, and moving the seeded-regression step to main only.

## Review

- **What fired, and who chose it:** none. `## Public Surface` is `- none` (`visualThemes` is a repo test helper, recorded as a deviation), and no file matches `areas.sensitive`. Risk is low.
- **Coverage given up, by the user's choice:** layout screenshots in the forest, graphite, rose, sunset and violet themes: 510 baselines (app-shell 60, list-filters 150, list-detail 150, dashboard 150). Every component's own baselines keep all six themes. That is option 1 of three the user was offered for CI time.
- **Checks:** the full visual suite passed, 642 screenshots, with none regenerated. Verify passed. `tests/visual-matrix.test.ts` now also fails on a baseline the matrix doesn't name.
- **Tickets:** blocks have no demos yet. When the first one comes, decide whether blocks follow layouts (one theme) or components (six).
