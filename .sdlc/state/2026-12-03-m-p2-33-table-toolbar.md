# 2026-12-03-m-p2-33-table-toolbar
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-03-m-p2-33-table-toolbar.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 12 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-03
Base: 1fac4f0
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 01d09d8 tree 8c013b279eb0001d2cd155b8f38a25a35512d11e
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/filter-bar (FilterBar.vue focus hand-off in clear(), demo in list-filters with DemoStates and meta.demoStates).
- Recurring defects to honour: docs/sdlc/recurring-defects.md lines on focus hand-off, non-interactive fallback and live regions.

## Tasks
1. **table-toolbar block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007
   - Files: ``registry/blocks/table-toolbar/table-toolbar.md``, ``registry/blocks/table-toolbar/TableToolbar.vue``, ``registry/blocks/table-toolbar/table-toolbar.ts``, ``registry/blocks/table-toolbar/index.ts``, ``registry/blocks/table-toolbar/item.json``, ``registry/blocks/table-toolbar/table-toolbar.api.json``, ``registry/blocks/table-toolbar/TableToolbar.demo.vue``, ``registry/blocks/table-toolbar/TableToolbar.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/table-toolbar.md``, ``tasks/phase-2.md``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-table-toolbar-long-default-dark-1280.png``

## Public Surface
- export `TableToolbar` — AC-001 AC-002 AC-003
- export `TableToolbarKey` — AC-002

## Test lock
- `registry/blocks/table-toolbar/TableToolbar.test.ts` sha256:798f1f1d4cadd35c8e37e666dc256852d83396f0397f8cd854acc04a93511e0a
- `tests/layout-audit.test.ts` sha256:2270fee1803cd1c2b675aa0fbd7e58a209d1b19ce61d7fdb87774443db2f98c6

## Gate log
- 2026-12-03 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-03 Stage 2: pass
- 2026-12-03 review: ran security (areas.sensitive: .changeset/**) and code (Public Surface: export TableToolbar), not asked: low risk
- 2026-12-03 Stage 3: fail — code review r1: CR-002 high (focus from a portaled action); CR-001, CR-004 to CR-006 bugs; back to Build
- 2026-12-03 Stage 2: pass
- 2026-12-03 Stage 3: fail — code review r2: CR2-1 high (pointer-opened menu); CR2-2 to CR2-4 bugs; back to Build
- 2026-12-03 Stage 2: pass
- 2026-12-03 code review r3: FAIL — CR3-1 high (toolbar inside a dialog owns its own container); CR3-2, CR3-3 low. Review cap (3) reached: asking the user.
- 2026-12-03 Stage 3: fail — code review r3: CR3-1 high; user chose at the review cap: fix and review once more
- 2026-12-03 Stage 2: pass
- 2026-12-03 Stage 3: pass
- 2026-12-03 Stage 4: fail — user asked to fix the two tickets, CR4-1 and CR4-2: back to Build
- 2026-12-03 Stage 2: pass

## Deviations
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: a non-null assertion on a row checkbox in the demo test. Why: typecheck (noUncheckedIndexedAccess); no behaviour change.
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: tests for code review r1: focus from a menu action (CR-002), the count from the first render with the live region kept mounted (CR-004, replacing the mounted-empty test), a long clearLabel wrapping (CR-005), the selection a state sets after paging (CR-001) and the toolbar row in the loading skeleton (CR-006). Why: code review r1; each seen failing first.
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: four focus tests for code review r2: a pointer-opened menu (CR2-1, seen failing first), another menu after the toolbar's closed (CR2-2; passes in Chromium without the fix, since the menu returns focus to its trigger, so it guards rather than proves), focus an action moved (CR2-3, seen failing first), and a window-switch blur (CR2-4, seen failing first). Why: code review r2.
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: a test that focus stays in a dialog holding the toolbar when the selection empties. Why: code review r3 CR3-1; seen failing first. CR3-2 and CR3-3 (low, unconfirmed) are fixed without a test: neither reproduces in Chromium.
- 2026-12-03 docs/sdlc/recurring-defects.md What: one line on focus hand-off from a portaled action. Why: the lesson of code review rounds 1 to 3. Effect: docs only.
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: tests that a panel open before the toolbar was used keeps focus (CR4-1) and that a dialog a menu item opens after the menu unmounted hands focus to the toolbar (CR4-2). Why: the user asked to fix both tickets; each seen failing first.
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: the test's sample actions grow and wrap their labels, as the spec now asks of a caller. Why: CI (Linux fonts are wider) failed the 375 px check on the test's own unwrapped long action at 396 px; the assertion is unchanged, and the toolbar's own controls fitted.
- 2026-12-03 registry/blocks/table-toolbar/table-toolbar.md What: Do asks callers to let a long action label wrap. Why: a nowrap Button with a long label overflows at 375 px (CI). Effect: docs only.
- 2026-12-03 test-change registry/blocks/table-toolbar/TableToolbar.test.ts What: the menu-to-dialog test runs with Reka's default focus restore (CR5-1; passes in Chromium before the fix, so it guards) and with the restore skipped after a 1.2 s pause on the item (CR5-2, seen failing first); a submenu test returns to the parent after a pause (CR5-2, seen failing first). Why: code review r5.

## Open questions
-
