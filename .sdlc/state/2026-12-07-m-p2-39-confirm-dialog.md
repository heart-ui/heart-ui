# 2026-12-07-m-p2-39-confirm-dialog
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-07-m-p2-39-confirm-dialog.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 42 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-07
Base: 51ca6ae
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 177ef8c tree 8825a955d8a855a4c160a4479621976a21d03890
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/inline-edit-row/InlineEditRow.vue (run counter for async save, attrs to the visible root); demo pattern: InlineEditRow.demo.vue (app-shell, DemoStates)
- DialogContent (registry/ui/dialog/DialogContent.vue) forwards attrs onto Reka's content after role=dialog, so role=alertdialog and onInteractOutside pass through; dismissible=false blocks Escape and outside click; it emits close after the exit animation

## Tasks
1. **confirm-dialog block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009
   - Files: ``registry/blocks/confirm-dialog/confirm-dialog.md``, ``registry/blocks/confirm-dialog/ConfirmDialog.vue``, ``registry/blocks/confirm-dialog/index.ts``, ``registry/blocks/confirm-dialog/item.json``, ``registry/blocks/confirm-dialog/confirm-dialog.api.json``, ``registry/blocks/confirm-dialog/ConfirmDialog.demo.vue``, ``registry/blocks/confirm-dialog/ConfirmDialog.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/confirm-dialog.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-confirm-dialog-long-default-dark-1280.png``

## Public Surface
- export `ConfirmDialog` — AC-001

## Test lock
- `registry/blocks/confirm-dialog/ConfirmDialog.test.ts` sha256:998afd9d977c3b1bf82ca6609336347ee1d34bc1fa441a19f0c33fec4559c617
- `tests/layout-audit.test.ts` sha256:8b2ed5f9c29a93561d4dc1864cc7d1e63c4ba8eab839ce94bfdeb9992053ad20

## Gate log
- 2026-12-07 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-07 Stage 2: pass
- 2026-12-07 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export ConfirmDialog) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-07 Stage 3: fail — review r1: code FAIL CR-001..CR-006; UI FAIL UI-1 (+ UI-2, UI-3, UI-4); security PASS, dependency audit PASS
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 3: pass
- 2026-12-07 Stage 3: pass

## Deviations
- 2026-12-07 test-change registry/blocks/confirm-dialog/ConfirmDialog.test.ts What: the trigger slot returns an array, and settle waits for every finite animation to end. Why: a render-function slot must return an array (vnodes.some is not a function), and axe read contrast while the dialog was still fading in; the loading spinner never ends, so it is left out.
- 2026-12-07 registry/blocks/confirm-dialog/ConfirmDialog.vue What: opened from a menu item, closing returns focus to the menu's button. Why: AC-006 failed: Reka returned focus to the removed menu item, so it fell to the page. Effect: a Decisions row and AC-002 name it; spec Accessibility follows.
- 2026-12-07 apps/playground-vite/visual/demos.spec.ts What: the demo-state check finds the switch with includeHidden. Why: a demo whose modal is open on load hides the page, the switch included, from the accessibility tree, so the check found nothing. Effect: the same check, for every block and layout; no baseline changes.
- 2026-12-07 test-change registry/blocks/confirm-dialog/ConfirmDialog.test.ts What: Prettier formatting only. Why: the repo's formatter rewraps lines; no assertion changed.
- 2026-12-07 test-change registry/blocks/confirm-dialog/ConfirmDialog.test.ts What: review r1 tests: a non-string onConfirm result closes (CR-001); the message stays during the exit animation (CR-003); a submenu item returns focus to the outer menu button (CR-004); Retry with focus moves it to the first row menu (UI-1); the loading area is aria-busy (UI-3). Why: code review r1 and UI review r1; each seen failing first.
- 2026-12-07 registry/blocks/confirm-dialog/ConfirmDialog.vue What: only a non-empty string result is a message; the message clears on opening, not closing; menu focus return walks up to the outermost menu's button, takes the first labelledby id and clears its record on every close. Why: code review r1 CR-001, CR-003, CR-004. Effect: no API change; baselines of default and long unchanged.
- 2026-12-07 registry/blocks/confirm-dialog/ConfirmDialog.demo.vue What: Retry moves focus to the first row menu when it had focus; the loading area is aria-busy with four skeleton columns; the empty state names New project; with no rows left after a delete, focus goes to New project. Why: UI review r1 UI-1..UI-4, code review r1 CR-005. Effect: empty and loading baselines regenerated, confirm-dialog only.
- 2026-12-07 apps/playground-vite/visual/demos.spec.ts What: includeHidden only while a dialog or alertdialog is on the page. Why: code review r1 CR-006: the first version loosened the check for every demo. Effect: every other demo is checked as before.
- 2026-12-07 registry/blocks/confirm-dialog/confirm-dialog.md What: Do not names a trigger inside a row its action removes, and points to one shared dialog with v-model:open. Why: code review r1 CR-002: the dialog unmounts with the row, so close never fires. Effect: docs only.
- 2026-12-07 docs/questions.md What: entry for the nine-prop count. Why: code review r1 CR-007.
- 2026-12-07 test-change registry/blocks/confirm-dialog/ConfirmDialog.test.ts What: the submenu fixture renders inside one div. Why: the harness's render takes one vnode; an array failed the typecheck.
- 2026-12-07 Review round 2 fix (CR2-001): three menu focus tests added before the fix: a self-labelled menu and two menus labelling each other (both hung the page before the fix), and an unlabelled outer menu keeping the inner button with a two-id aria-labelledby (failed: focus fell to body). outerMenuButton reads each menu once and keeps the last button found. UI-4 leftover: the loading skeleton's actions column is w-control-md.
- 2026-12-07 After the PR opened, at the user's choice (UI-5): registry/lib/icon gains more (fluent:more-horizontal-20-regular) and moves to 0.3.0; the demo's row menus use it. test-change tests/registry-helpers.test.ts adds the more mapping, seen failing first. Effect: confirm-dialog baselines regenerated; no other item changes.
- 2026-12-07 registry/lib/icon/sets/fluent.ts What: the icon set gains more (fluent:more-horizontal-20-regular), generated by pnpm icons; icon item.json moves to 0.3.0. Why: UI-5, the user chose a horizontal more icon for row menus after the PR opened. Effect: the demo's row menus use it; confirm-dialog default and long baselines regenerated; existing icon names unchanged.
- 2026-12-07 test-change tests/registry-helpers.test.ts What: the Icon mapping table adds more to fluent:more-horizontal-20-regular. Why: UI-5, seen failing before the icon was added. Effect: no other assertion changed.
- 2026-12-07 registry/lib/icon/item.json What: meta.version 0.2.0 to 0.3.0. Why: icon gains the more name, and a shared item that changes takes a new version. Effect: projects with icon 0.2.0 keep it; only the confirm-dialog demo uses more.

## Open questions
-
