# P2-33 table-toolbar

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-33 `table-toolbar` (tasks/phase-2.md, Recipe B): the block above a table that offers bulk actions, which `layout-rules.md` (Actions) says appear "only while rows are selected". Its spec is [table-toolbar.md](../../../registry/blocks/table-toolbar/table-toolbar.md).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The toolbar takes the selection as `v-model:selected` keys and renders no table or checkboxes | Owning the table and its selection column | P3-14's `data-table` must work with it unchanged, so it can't depend on one table. |
| Bulk actions come from an `actions` slot with `{ selected }`; the toolbar adds the count and "Clear selection" | An actions prop of labels and events | A slot takes any control (a menu, a danger button with `confirm-dialog`) and keeps text in the caller's hands. |
| A default slot for what shows while nothing is selected | Hiding the toolbar | The row stays put (no jump) and holds a row count or view options. |
| The root is a labelled `group`, not `toolbar` | `role="toolbar"` | That role promises arrow-key movement between controls, which slotted content can't guarantee. |
| The count sits in one polite live region, mounted with the toolbar and kept in the accessibility tree (`sr-only`) while empty, so a later count is announced; a count present from the first render shows at once | A second, screen-reader-only announcer; filling the first count only after a painted frame | One element is both seen and announced, so it isn't read twice. A delayed first count shifted the actions and was missing from server HTML (code review CR-004), and needs no announcement. |
| When the selection empties while focus is on its controls, or in a menu or dialog one of them opened, focus moves to the toolbar, which shows the ring and loses `tabindex` once focus leaves | Leaving focus to fall to the page | Recurring defects: a control removed by its own choice, and a non-interactive fallback that stays focusable. |
| `meta.states: ["long"]`, `meta.demoStates: ["empty", "loading", "error"]` | Listing the table's states in `states` | The toolbar renders none of them; the screen's table does (P2-32's `demoStates`). |
| The demo preselects two rows in `default` and every row on the page in `long` | Nothing selected | Otherwise no screenshot shows the bulk actions. |

## Acceptance criteria

- **AC-001** With nothing selected the toolbar shows its default slot, and no count, actions or "Clear selection".
- **AC-002** With rows selected it shows "{count} selected" in a polite live region, the `actions` slot with the selected keys, and "Clear selection", which empties `selected`; the labels and the group's name come from their props.
- **AC-003** When the selection empties while focus is on "Clear selection", an action, or a menu an action opened, focus moves to the toolbar, with the focus ring; once focus leaves, the toolbar is not focusable. An emptying while focus is elsewhere moves nothing.
- **AC-004** At 375 px nothing scrolls sideways in any demo state, the toolbar's controls are at least `control-md` tall and wrap; at 768 and 1280 px they sit on one row.
- **AC-005** The demo: row checkboxes and a header checkbox (indeterminate when some rows on the page are selected) drive `selected`; "Export" reports how many rows it exported and clears the selection.
- **AC-006** axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-007** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/table-toolbar/TableToolbar.test.ts › TableToolbar › nothing selected | `pnpm test:browser registry/blocks/table-toolbar/ -t "nothing selected"` |
| AC-002 | registry/blocks/table-toolbar/TableToolbar.test.ts › TableToolbar › rows selected | `pnpm test:browser registry/blocks/table-toolbar/ -t "rows selected"` |
| AC-003 | registry/blocks/table-toolbar/TableToolbar.test.ts › TableToolbar › focus | `pnpm test:browser registry/blocks/table-toolbar/ -t "focus"` |
| AC-004 | registry/blocks/table-toolbar/TableToolbar.test.ts › TableToolbar › responsive | `pnpm test:browser registry/blocks/table-toolbar/ -t "responsive"` |
| AC-005 | registry/blocks/table-toolbar/TableToolbar.test.ts › TableToolbar › demo | `pnpm test:browser registry/blocks/table-toolbar/ -t "demo"` |
| AC-006 | registry/blocks/table-toolbar/TableToolbar.test.ts › TableToolbar › axe | `pnpm test:browser registry/blocks/table-toolbar/ -t "axe"` |
| AC-007 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are.
- No token value or name changes; no new dependency.

## Out of scope

- A "select all N matching" offer beyond the page: `data-table` (P3-14) owns selection across pages.
- Confirming destructive bulk actions: `confirm-dialog` is P2-39.

## Review

- **What fired and why:** security, because the diff touches `areas.sensitive` (`.changeset/**`); code, because `## Public Surface` exports `TableToolbar` and `TableToolbarKey`. Both chosen by the trigger table (low risk, not asked).
- **Verdicts:**
  - Security: `.sdlc/.work/findings/2026-12-03-m-p2-33-table-toolbar/security-r1.md` PASS, no findings.
  - Dependency audit (`pnpm audit --prod`): `dependency-audit-r1.md` PASS; the lockfile is unchanged, and every advisory is in the private playground's tooling.
  - Code, round 1 (built-in `code-review high`): FAIL. CR-002 raised to high (recurring defect: focus from a portaled action); CR-001, CR-004 to CR-006 bugs; CR-003 not a bug.
  - Code, round 2 (`sdlc:code-reviewer`): FAIL on CR2-1 (high); CR2-2 to CR2-4 bugs.
  - Code, round 3: FAIL on CR3-1 (high); CR3-2, CR3-3 low. The 3-round cap was reached: the user chose "Fix and review once more".
  - Code, round 4: `code-reviewer-r4.md` PASS. CR3-1 to CR3-3 are gone.
- **Fixed (high), each with a test seen failing first:**
  - CR-002: an action in a menu or dialog that clears the selection hands focus to the toolbar.
  - CR2-1: the same for a menu opened by pointer where the clicked button doesn't take focus (Safari, Firefox on macOS); the toolbar owns an overlay after a press or focus in its controls.
  - CR3-1: a dialog that holds the toolbar is not taken as an overlay it opened.
- **Fixed (medium and low):**
  - CR-001: switching demo states after paging kept the state's selection; CR-003 (dead cross-page code) went with it.
  - CR-004: the count renders from the first render, server HTML too; the live region stays mounted (sr-only while empty).
  - CR-005: a long "Clear selection" label wraps; the button grows past `control-md`.
  - CR-006: the loading skeleton holds the toolbar's row.
  - CR2-2: ownership ends on a press or focus outside; its test passes in Chromium without the fix (the menu returns focus to its trigger), so it guards rather than proves.
  - CR2-3: the deferred hand-off moves focus only while it is lost or still in the closing overlay.
  - CR2-4: a window switch no longer removes the toolbar's `tabindex`.
  - CR3-2 and CR3-3 (unconfirmed, no Chromium repro, so no test): ownership doesn't pass on from a closed overlay; the toolbar stays focusable only if focus lands on it.
- **Fixed after the PR opened (the user asked to fix both tickets):**
  - CR4-1: an overlay counts as the toolbar's only if it wasn't open at the last press or focus in its controls, so a panel already open keeps focus.
  - CR4-2: ownership passes from an owned overlay to one it opens while it is open (a submenu, and back) or within 1 s of the last key, press or focus in it after it closed (a menu item that opens a dialog).
  - Code, round 5 (`code-reviewer-r5.md`, PASS) found two mediums in that fix, both fixed with tests:
    - CR5-1: the overlay it owns is left out of the snapshot. Its test passes in Chromium without the fix, so it guards.
    - CR5-2: the window applies only once the overlay has closed, and a key press in it restarts the window (seen failing first).
  - CI on the first push failed the 375 px check on the test's own unwrapped long action (Linux fonts are wider). The test's sample actions now wrap, as the spec now asks of callers. The assertion is unchanged.
- **Tickets:**
  - CR5-3 (low, unconfirmed): an overlay a consumer keeps mounted but hidden before the press (`forceMount` with `v-show`) is never owned. No Heart UI component does this.
- **Drift and manual checks:**
  - Deviations: each test change, recorded red at the base; AC-003 widened to menus an action opens (accepted by the user at the trust anchor).
  - No manual ACs. 30 new baselines await approval at merge.
  - `pnpm check:item table-toolbar` passed all 8 steps; `pnpm test:ssr` passed.
- **Security:** no findings, no secrets.
- **Lessons filed:** [docs/sdlc/recurring-defects.md](../recurring-defects.md): focus hand-off from an action's portaled overlay.
