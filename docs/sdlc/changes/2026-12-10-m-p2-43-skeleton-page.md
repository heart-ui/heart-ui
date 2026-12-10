# P2-43 skeleton-page

## Why

**Request (verbatim):** P2-43 skeleton-page block (tasks/phase-2.md, Recipe B), following the same pattern as P2-42 first-run-state

The working loop's next task is P2-43 `skeleton-page` (tasks/phase-2.md, Recipe B): the States block that fills app-shell's `default` region while a page's first data loads ([block catalog](../../layout-rules.md#block-catalog): States, `default`; [States](../../layout-rules.md#states): "Loading uses skeletons that match the final layout"). It builds on `skeleton` (P2-07). Its spec is [skeleton-page.md](../../../registry/blocks/skeleton-page/skeleton-page.md).

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `variant` prop picks the page shape: `list` (default), `detail`, `dashboard`, `form`, each mirroring its layout's regions and gaps (`list-filters`, `detail-page`, `dashboard`, `form-page`) under a page-header shape | One generic shape; slots the page fills with its own skeletons | The rule is "skeletons that match the final layout" (ui-ontology `pat.loading-skeleton`: reserve the final dimensions); a page with its own shape still builds it from `skeleton` in its layout. Logged in `docs/questions.md`. |
| No props for rows, columns or header actions | Counts and toggles per region | Keep to the brief: the shapes reserve the layout's space, not each page's data. Proposal only. |
| Screen readers hear `loadingLabel` (default "Loading") once, from an empty `role="status"` filled after a painted frame; no `aria-busy` on it or any ancestor | `aria-busy` with an `aria-label` on the root | Recurring defects: a live region inserted already filled isn't announced, and `aria-busy` above a status holds its words back. The root is `relative`, so the status's `sr-only` text can't grow a scrolling page. |
| `meta.states` is `loading`; `demoStates` `error`. Demo: a Customers page in `list-filters` inside `app-shell`; `default` shows the loaded page, `loading` this block (with a group to switch its variant), `error` an alert with Retry | The block alone in `default` | The block is the page's loading state; showing the loaded page beside it lets the baselines show the shapes match. |

## Acceptance criteria

- **AC-001** The block draws a page-header shape (a title bar at the title's line height above a shorter description bar) a `section-gap` above its content, with `data-slot="skeleton-page"` on its root; it has no text but the status, and nothing in it takes focus.
- **AC-002** `list` (the default) draws a search bar, then a table shape of seven stacked rows (a header and six) of four columns, each as tall as a real `table` row; `detail` draws one summary card of four fields (one per row below 640 px, two below 1024 px, four from 1024 px) and `dashboard` four stat cards as tall as `stats-row`'s (two per row below 1024 px, four from); both then a main card holding the table shape and an aside card, side by side from 1024 px with main two-thirds wide, stacked below; `form` caps the whole block, header included, at `content-narrow`, with four label-over-field pairs and an action shape at the trailing end a `section-gap` below them.
- **AC-003** Screen readers hear `loadingLabel` (default "Loading") from a `role="status"` that is empty when it mounts and filled after a painted frame; neither it nor any ancestor in the block has `aria-busy`.
- **AC-004** Attributes and `class` go to the root; `class` is merged last.
- **AC-005** Nothing scrolls sideways in any variant at 375, 768 and 1280 px, nor in any demo state at 375 px.
- **AC-006** axe reports no violations in each demo state, light and dark, at 375 px, and in each variant.
- **AC-007** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/skeleton-page/SkeletonPage.test.ts › SkeletonPage › header | `pnpm test:browser registry/blocks/skeleton-page/ -t "header"` |
| AC-002 | registry/blocks/skeleton-page/SkeletonPage.test.ts › SkeletonPage › variants | `pnpm test:browser registry/blocks/skeleton-page/ -t "variants"` |
| AC-003 | registry/blocks/skeleton-page/SkeletonPage.test.ts › SkeletonPage › status | `pnpm test:browser registry/blocks/skeleton-page/ -t "status"` |
| AC-004 | registry/blocks/skeleton-page/SkeletonPage.test.ts › SkeletonPage › attributes | `pnpm test:browser registry/blocks/skeleton-page/ -t "attributes"` |
| AC-005 | registry/blocks/skeleton-page/SkeletonPage.test.ts › SkeletonPage › responsive | `pnpm test:browser registry/blocks/skeleton-page/ -t "responsive"` |
| AC-006 | registry/blocks/skeleton-page/SkeletonPage.test.ts › SkeletonPage › axe | `pnpm test:browser registry/blocks/skeleton-page/ -t "axe"` |
| AC-007 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `skeleton` is unchanged.
- No token value or name changes; no new dependency.

## Out of scope

- Moving the layout demos' own loading shapes onto this block: a follow-up, so their baselines change in their own review.
- `settings`, `list-detail` and `auth` shapes, and a delay before the skeleton shows (the pattern's "about 200 ms"): the page decides when to show it.

## Review

- **Recommended and chosen:** security, code and UI, because the diff touches `.changeset/**` (`areas.sensitive`), `## Public Surface` adds `export SkeletonPage`, and it touches `.vue` files (`areas.ui`); chosen by the trigger list (low risk, not asked).
- **Verdicts:**
  - Round 1: security → `.sdlc/.work/findings/2026-12-10-m-p2-43-skeleton-page/security-r1.md` → PASS (no findings). Code (built-in `code-review high --max-findings all`, rated by the agent) → `code-reviewer-r1.md` → FAIL on CR-001 (high: `detail` drew four cards and fields in main, against the spec's "as in detail-page"), CR-003 (high: `form` capped only the fields, and the action sat `gap-lg` below them, against "as in form-page"), CR-002 and CR-004 (medium bugs: dashboard stat cards, main and aside shorter or shaped unlike the dashboard's). A first code-review run was given the base commit as its target and reviewed that commit, not this change; it doesn't count, and its one finding (in `first-run-state`) is a ticket below. UI → `ui-reviewer-r1.md` → PASS with UI-M1 (medium: gapped table bars taller than a real table), UI-M2 (= CR-001), UI-M3 (= CR-003), lows UI-L1 to UI-L4.
  - Round 2: code (`sdlc:code-reviewer`) → `code-reviewer-r2.md` → PASS, every round 1 finding gone; CR2-001 (medium, unconfirmed: stat cards a few px short of loaded ones) confirmed by its test and fixed; CR2-002, CR2-003, CR2-005 fixed in passing; CR2-004 a ticket.
- **Fixed:** CR-001/UI-M2: `detail` draws one summary card of four fields and a main card of table rows. CR-003/UI-M3: the whole `form` block is capped at `content-narrow`, the action a `section-gap` below. UI-M1: rows stacked at a real table row's height under a caption line, header band first. CR-002, CR-004, CR2-001: stat cards as tall as loaded `stats-row` cards (the change line a Badge's height, the value `leading-snug`); main holds the table shape; aside six two-line entries (CR2-002). CR2-003: card-title bars `leading-snug`. UI-L1: the demo's variant switcher sits below the shapes. UI-L4 and CR2-005: wording. Tests: "draws a search bar, then stacked table rows as tall as a real row", "draws four detail/dashboard summary items above main and aside, main holding table rows", "puts the detail summary fields in one card", "draws dashboard stat cards as tall as loaded stats-row cards", "caps the whole form page at content-narrow"; each seen failing first. AC-002 was reworded to the layouts' real shapes, accepted by the user (trust anchor).
- **Tickets:** (1) `first-run-state`'s demo help link and its spec's Do example are a small tap target at 375 px (layout-rules: `control-md`); (2) `stats-row`'s own loading skeleton is about 4 px shorter than its loaded card (CR2-001's root cause); (3) the layout demos' gapped-bar table skeletons (`list-filters`, `dashboard`, `detail-page`) are taller than the real table (UI-M1's origin); (4) one text-line skeleton style for the system, full line height or a half-height bar (UI-L2); (5) header shapes per variant: an action, a breadcrumb, no description (UI-L3, CR2-004).
- **Drift and manual checks:** deviations: the demo gained an empty state, `meta.demoStates` `empty` and `error`, for `heart-ui audit` A5 (six more baselines); the test file changed for that, for Prettier and for the review fixes, each followed by `verify.py red --at 24c727c`; the shapes, spec, demo and AC-002 changed for the reviews, with the loading baselines regenerated. No `manual` ACs.
- **Security:** no findings; no dependency changed, so no dependency audit ran.
- **Lessons filed:** [docs/sdlc/recurring-defects.md](../recurring-defects.md) (a skeleton copied from another skeleton instead of measured against the loaded content). The base-commit `code-review` target trap is already in [knowledge/gotchas/sdlc-workflow.md](../../../knowledge/gotchas/sdlc-workflow.md).
