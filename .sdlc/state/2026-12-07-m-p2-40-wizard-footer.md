# 2026-12-07-m-p2-40-wizard-footer
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-07-m-p2-40-wizard-footer.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 12 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-07
Base: 68fa230
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 68fa230 tree 2eb9b874e2c5a595066871135e11272d669df841
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- form-page moves focus to the current step after a step change from its footer: registry/layouts/form-page/FormPage.vue:48

## Tasks
1. **Spec** — AC-001 AC-002 AC-003 AC-004 AC-005
   - Files: `registry/blocks/wizard-footer/wizard-footer.md`
2. **Block, index, item.json, API snapshot** — AC-001 AC-002 AC-003 AC-004 AC-005
   - Files: `registry/blocks/wizard-footer/WizardFooter.vue`, `registry/blocks/wizard-footer/index.ts`, `registry/blocks/wizard-footer/item.json`, `registry/blocks/wizard-footer/wizard-footer.api.json`
3. **Demo and tests** — AC-006 AC-007 AC-008
   - Files: `registry/blocks/wizard-footer/WizardFooter.demo.vue`, `registry/blocks/wizard-footer/WizardFooter.test.ts`
4. **Item lists, baselines, changeset, task status** — AC-009
   - Files: `tests/layout-audit.test.ts`, `tests/registry-build.test.ts`, `apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-*.png`, `.changeset/wizard-footer.md`, `tasks/phase-2.md`

## Public Surface
- export `WizardFooter` — AC-001

## Test lock
- `registry/blocks/wizard-footer/WizardFooter.test.ts` sha256:c3ef553876d0dd842d78e2eb3d48e357d68f3245f824f89c2fcc54dabc758ed4
- `tests/layout-audit.test.ts` sha256:4bb1132810bc175b5d1d56856d731fbd607d791740e2c6324a963fee6ba5c527

## Gate log
- 2026-12-07 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-07 Stage 2: pass
- 2026-12-07 review: ran security, code and UI (.changeset in areas.sensitive; Public Surface export WizardFooter; .vue in areas.ui), not asked: low risk
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 3: pass

## Deviations
- 2026-12-07 test-change registry/blocks/wizard-footer/WizardFooter.test.ts What: the two loading tests click with force, and Prettier rewrapped lines. Why: Playwright waits for an aria-disabled button to be enabled, so the click timed out before it could show the block ignores it; confirm-dialog and inline-edit-row tests do the same. Effect: no assertion changed.
- 2026-12-07 apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-default-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-default-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-default-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-default-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-default-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-default-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-error-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-error-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-error-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-error-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-error-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-error-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-loading-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-loading-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-loading-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-loading-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-loading-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-loading-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-long-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-long-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-long-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-long-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-long-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-wizard-footer-long-default-light-768.png  What: the 24 new baselines of the demo's default, loading, error and long states, light and dark, at 375, 768 and 1280 px. Why: Recipe B step 4; task 4 named them by a glob the drift check doesn't match. Effect: they need human approval in the PR.
- 2026-12-07 test-change registry/blocks/wizard-footer/WizardFooter.test.ts What: review r1 tests: Back and Next clicks kept when a blur message moves the footer (CR-001); the focus-yield test moves focus after the footer's watcher (CR-002); demo tests for focus after Back to step 1 (UI L1), the status cleared on Back and a blank form after a create (CR-003, UI L2), the failure alert gone after a successful retry (UI M1), a long status wrapping at 375 px (UI M2); the name message uses a straight apostrophe (UI L3). Why: code review r1 and UI review r1; each new test seen failing first except L1's, which passed and stays as coverage. Effect: no assertion weakened.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.vue What: both buttons keep focus in the field on mousedown; the block is named HWizardFooter. Why: code review r1 CR-001 (high, the lost click on a blur message), CR-004. Effect: a press no longer focuses the button; form-page still moves focus to the current step.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.demo.vue What: the failure alert follows a failed ref the save clears; Back clears the status; a created customer resets the form to a blank step 1; the long state shows a long draft status; straight apostrophe. Why: UI review r1 M1, M2, L2, L3 and code review r1 CR-003. Effect: long baselines regenerated.
- 2026-12-07 registry/blocks/wizard-footer/wizard-footer.md What: Responsive says the buttons move to their own line and labels stay short; Keyboard says a press keeps focus in the field. Why: UI review r1 M2 and code review r1 CR-001. Effect: docs only.
- 2026-12-07 scope cut round 2 task 2 What: the block's own focus hand-off when Back goes away (AC-004), its code and its three focus tests. Why: review r2 CR2-005 (high): round 1's press fix left the hand-off, keyed to Back's focus, unreachable by mouse; the user chose to cut scope. Effect: the footer moves no focus; the spec puts it in form-page, which moves focus to the current step; outside form-page the caller moves focus.
- 2026-12-07 test-change registry/blocks/wizard-footer/WizardFooter.test.ts What: the focus describe (AC-004) removed with the cut; new tests for a field that writes only when left submitting its typed value on a mouse press of Next (CR2-001), no message on the first keystroke after a create with focus on the first step (CR2-002), a demo state chosen during a save kept (CR2-003). Why: review r2; each new test seen failing first. Effect: no remaining assertion weakened.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.vue What: the focus hand-off removed (scope cut); the primary button leaves the focused field on click, before submit. Why: review r2 CR2-005 cut, CR2-001. Effect: a lazy field commits before the step validates.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.demo.vue What: a create remounts the Form (keyed), focuses the first step and fills the status after a frame; a run counter drops a save that lands after a state switch; the status comment reworded. Why: review r2 CR2-002, CR2-003, CR2-007. Effect: no baseline change expected.
- 2026-12-07 registry/blocks/wizard-footer/wizard-footer.md What: Keyboard says a mouse press keeps focus in the field, the primary button leaves it before submit, and the footer moves no focus itself (form-page does). Why: review r2 CR2-006 and the scope cut. Effect: docs only.
- 2026-12-07 scope cut round 3 task 2 What: the primary button leaving the focused field on click (the lazy-field commit), and the demo's keyed Form remount after a create with its hand-moved focus and status. Why: review r3 CR3-001 (high, Enter's implicit click left the field) and CR3-004, CR3-005 came from round 2's fixes; the user chose to cut scope. Effect: a lazy field keeps its old value on a mouse press (spec note, todo); the demo clears its draft in the same Form, whose left fields validate on input.
- 2026-12-07 test-change registry/blocks/wizard-footer/WizardFooter.test.ts What: the lazy-field test and the blank-form first-keystroke test removed with the round 3 cut. Why: their behaviour was cut. Effect: the remaining tests unchanged.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.vue What: commitField removed. Why: round 3 cut (CR3-001). Effect: a press keeps focus in the field and does nothing else.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.demo.vue What: the keyed remount, its focus move and its delayed status removed; a create clears the draft and returns to step 1 in the same Form, which keeps the status mounted. Why: round 3 cut (CR3-004, CR3-005). Effect: form-page moves focus to step 1; the status is announced.
- 2026-12-07 .changeset/wizard-footer.md What: no longer promises a focus hand-off; names the press keeping focus in the field. Why: review r3 CR3-002 after the round 2 cut. Effect: release notes match the block.
- 2026-12-07 registry/blocks/wizard-footer/wizard-footer.md What: Keyboard says a lazy field keeps its old value on a mouse press. Why: round 3 cut. Effect: docs only.
- 2026-12-07 test-change registry/blocks/wizard-footer/WizardFooter.test.ts What: a demo test that a state switch clears the last state's messages. Why: review r4 CR4-002 (low bug), seen failing first. Effect: no other test changed.
- 2026-12-07 registry/blocks/wizard-footer/WizardFooter.demo.vue What: changeState clears the Form's errors through its exposed clear(). Why: review r4 CR4-002. Effect: no baseline change.

## Open questions
-
