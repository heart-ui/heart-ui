# Block screenshots in one theme

## Why

**Request (verbatim):** asked before P2-28, the first real block: "Should blocks follow layouts?" The user chose "Default theme only (Recommended): Same rule as layouts: blocks are compositions of components already screenshotted in every theme. Update conventions.md, Recipe B and visualThemes in this PR."

PR #34 cut layouts to the default theme for CI time and left blocks open until the first one came. A block, like a layout, composes components whose own baselines cover all six themes; at six themes each of the 20 blocks would add about 36 screenshots per state and 2 min of CI.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Blocks are screenshotted in the `default` theme only, light and dark, at 375, 768 and 1280 px, in every state; `ui` keeps all six | Six themes for blocks | The user's choice; the same reasoning as layouts. |
| The placeholder block's 150 baselines in the five other themes are deleted | Keeping them | The matrix test fails on a baseline the matrix doesn't name. |
| Definition of done 4 (`docs/conventions.md`) and Recipe B step 4 (`tasks/README.md`) say so | Leaving the docs | The docs would contradict the gate. |

## Acceptance criteria

- **AC-001** Blocks and layouts are in the visual matrix in the `default` theme only; `ui` in all six presets.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/visual-matrix.test.ts › visual matrix covers every theme › shoots blocks and layouts in the default theme only | `pnpm exec vitest run tests/visual-matrix.test.ts -t "blocks and layouts in the default theme only"` |

## Must never break

- Every remaining baseline matches unchanged: no screenshot is regenerated.
- `ui` baselines keep all six themes, and the matrix test still fails on a missing or extra baseline.

## Out of scope

- The page-header block itself (P2-28, its own record on this branch).

## Review

No review ran: no trigger fired.
