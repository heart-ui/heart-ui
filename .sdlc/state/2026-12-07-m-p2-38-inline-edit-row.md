# 2026-12-07-m-p2-38-inline-edit-row
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-07-m-p2-38-inline-edit-row.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-07
Base: 8813f5f
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 8813f5f tree 759fe42f11d8ecf324e31d62556fbdb317a86d5a
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/form-section/FormSection.vue (attrs to root, useId ids); demo pattern: registry/blocks/form-section/FormSection.demo.vue (settings in app-shell, DemoStates @change reset)
- Form (registry/ui/form/Form.vue) awaits onSubmit and exposes setErrors; FormField wires Input's label and aria-invalid

## Tasks
1. **inline-edit-row block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008
   - Files: `registry/blocks/inline-edit-row/inline-edit-row.md`, `registry/blocks/inline-edit-row/InlineEditRow.vue`, `registry/blocks/inline-edit-row/index.ts`, `registry/blocks/inline-edit-row/item.json`, `registry/blocks/inline-edit-row/inline-edit-row.api.json`, `registry/blocks/inline-edit-row/InlineEditRow.demo.vue`, `registry/blocks/inline-edit-row/InlineEditRow.test.ts`, `tests/layout-audit.test.ts`, `tests/registry-build.test.ts`, `.changeset/inline-edit-row.md`, `tasks/phase-2.md`, `docs/questions.md`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-default-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-default-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-default-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-default-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-default-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-default-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-empty-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-empty-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-empty-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-empty-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-empty-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-empty-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-loading-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-loading-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-loading-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-loading-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-loading-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-loading-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-error-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-error-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-error-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-error-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-error-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-error-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-long-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-long-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-long-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-long-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-long-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-inline-edit-row-long-default-dark-1280.png`

## Public Surface
- export `InlineEditRow` — AC-001

## Test lock
- `registry/blocks/inline-edit-row/InlineEditRow.test.ts` sha256:c64f6e046ecb45229b37e9379d925541ae6d6c9befdb5855a83acd801cff17a6
- `tests/layout-audit.test.ts` sha256:87157b32220b07fac3236825af54492234e5151c29a63f9609de560ca4d88501

## Gate log
- 2026-12-07 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-07 Stage 2: pass
- 2026-12-07 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export InlineEditRow) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-07 Stage 3: fail — review r1: code FAIL on CR-001..CR-009 (lost Cancel click, Escape over a control, cancel during save, rejected save, focus bookkeeping, draft sync, novalidate, data-slot); UI FAIL on UI-1 (save message not focused), UI-2 dl, UI-7 blank value; security PASS, dependency audit PASS
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 3: fail — review r2: code FAIL on R2-001 (Save click lost after a save message moves focus to the field), R2-002 (Escape during a save reaches an outer dialog); mediums/lows R2-003 (body focus fallback), R2-004 (null value), R2-005 ticket; UI PASS with lows UI-9 (Cancel looks enabled while saving), UI-10 (kept: wrap-anywhere per gotcha)
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 3: pass

## Deviations
- 2026-12-07 test-change registry/blocks/inline-edit-row/InlineEditRow.test.ts What: the 375 px no-sideways-scroll test expects skeletons, not a row, in the loading demo state. Why: the spec and demo show skeletons shaped like the rows while the profile loads; the test assumed a row in every state but error.
- 2026-12-07 test-change registry/blocks/inline-edit-row/InlineEditRow.test.ts What: the control slot test binds an Input through the slot's field, not value and update; Prettier formatting. Why: heart-ui audit A7 can't see that a control in the block's slot is named by the block's FormField, so the slot now hands out one field binding (v-bind, which A7 accepts), as FormField's slot does.
- 2026-12-07 registry/blocks/inline-edit-row/InlineEditRow.vue What: the control slot's props are { field } (modelValue and onUpdate:modelValue) in place of { value, update }. Why: audit A7 flagged every slotted Input in the demo as unnamed; one v-bind is also simpler for callers. Effect: AC-002 and the Decisions row reworded before Review; spec, item.json and API snapshot follow.
- 2026-12-07 test-change registry/blocks/inline-edit-row/InlineEditRow.test.ts What: review r1 tests (blank value shows emptyLabel; dl term and description; draft follows a value arriving while open; focus to the field on a save message; saveErrorLabel on a rejected save; novalidate; form-field data-slot kept; Cancel and Escape wait for a running save, and the old 'drops a save on Cancel' test now drops only on a caller close; Cancel click survives a blur message; Escape left to a control; no focus steal after focus left to nowhere or after an ignored Edit). Why: code review r1 CR-001..CR-009 and UI review r1 UI-1, UI-2, UI-7; each seen failing first.
- 2026-12-07 registry/blocks/inline-edit-row/InlineEditRow.vue What: saveErrorLabel prop (ten props with class excluded), Cancel aria-disabled and Escape ignored while saving, dl/dt/dd read mode with the value font-medium. Why: code review r1 CR-004, CR-005; UI review r1 UI-2. Effect: spec, item.json and API snapshot follow; inline-edit-row baselines regenerated, inline-edit-row only.
- 2026-12-07 test-change registry/blocks/inline-edit-row/InlineEditRow.test.ts What: the Escape test makes its slot handlers once, outside the slot function. Why: a render-function slot giving the control a new function prop each render makes form's FormField re-render without end (Maximum recursive updates); pre-existing in form (seen with FormField alone), a ticket, not this change.
- 2026-12-07 test-change registry/blocks/inline-edit-row/InlineEditRow.test.ts What: review r2 tests: a null value shows emptyLabel (R2-004); a second mouse click on Save after a save message saves (R2-001); Escape during a save never reaches a window listener and Cancel is data-disabled (R2-002, UI-9); no focus move on a caller close after focus left to nowhere (R2-003). Why: code review r2 and UI review r2; each seen failing first.
- 2026-12-07 registry/blocks/inline-edit-row/InlineEditRow.vue What: mousedown prevented on the whole action row, Escape always stopped by the row (only cancels when not saving), the body focus fallback and hadFocus dropped, a null model read as empty, Cancel data-disabled while saving. Why: code review r2 R2-001..R2-004, UI review r2 UI-9. Effect: no visual change to closed rows; baselines unchanged.

## Open questions
-
