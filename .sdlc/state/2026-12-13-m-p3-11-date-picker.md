# 2026-12-13-m-p3-11-date-picker
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-13-m-p3-11-date-picker.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 16 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-13
Base: 0dd9bff
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 0dd9bff tree 9771da945b7261f83dfda3a38622e48d2140a29f
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline

## Handoff
- Reka DateField writes dir from useDirection (default ltr): render DatePickerField as-child onto our div with :dir=undefined, as calendar does (registry/ui/calendar/Calendar.vue)
- Reka segments carry English aria-label ('day,'): a fallthrough aria-label on DatePickerInput wins
- DatePickerRoot provides isDateUnavailable once at setup: pass a stable wrapper of isDateDisabled
- Our PopoverContent forwards attrs to Reka content: @open-auto-focus prevents default and focuses the calendar's tabindex=0 day; :reference anchors to the box

## Tasks
1. **Component, variants, index, item** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010
   - Files: `registry/ui/date-picker/DatePicker.vue`, `registry/ui/date-picker/date-picker.variants.ts`, `registry/ui/date-picker/index.ts`, `registry/ui/date-picker/item.json`, `registry/ui/date-picker/date-picker.api.json`
2. **Spec, demo, tests, baselines, changeset, questions, task status** — AC-011 AC-012
   - Files: `registry/ui/date-picker/date-picker.md`, `registry/ui/date-picker/DatePicker.demo.vue`, `registry/ui/date-picker/DatePicker.test.ts`, `tests/registry-build.test.ts`, `tests/docs-pages.test.ts`, `apps/playground-vite/visual/__screenshots__`, `.changeset/date-picker.md`, `docs/questions.md`, `tasks/phase-3.md`, `apps/playground-vite/visual/demos.spec.ts`

## Public Surface
- export `DatePicker` — AC-001
- export `datePickerVariants` — AC-006

## Test lock
- `registry/ui/date-picker/DatePicker.test.ts` sha256:8fd135ac5a1b604f31b0f8dcbd766e9e1586d796db69fdb18f2a642cc8abc6bb
- `tests/registry-build.test.ts` sha256:2d27bc3b03378a2783b3cb47d612f9a53eeffe16f1d63e8a28a62da8ccf46201

## Gate log
- 2026-12-13 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-13 Stage 2: pass
- 2026-12-13 review: ran security, code, ui (security: .changeset in areas.sensitive; code: Public Surface; ui: .vue files), not asked: low risk
- 2026-12-13 Stage 3: fail — review r1: CR-1 CR-2 CR-4 high, CR-3 UI-M2 UI-M3 bugs
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: fail — review r2: CR2-1 high, CR2-2 CR2-3 medium bugs, CR2-5 in passing
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: fail — review r3: CR3-1 high; user chose one more round
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: fail — review r4: CR4-1 high; user chose one more round
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: pass — review r5 PASS; fixing low CR5-1 test first, closed by verify
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: pass

## Deviations
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: the typing test presses Backspace twice (one digit, then the emptied part), and the limits test waits for the border's colour transition. Why: Reka's Backspace deletes one digit and clears the date only when a part empties; the border read mid-transition. Effect: AC-002 wording and the spec's Backspace row follow Reka.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: Prettier formatting only. Why: the lint step's format check. Effect: none.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: a size-and-invalid test that the button sits at the trailing edge and fills the box's height. Why: the first baselines showed the button squeezed beside the year; Reka's DateFieldRoot ignores as-child, so its group wrapped our row. Effect: the group itself is the flex row; no as-child.
- 2026-12-13 registry/ui/date-picker/DatePicker.vue What: the field's group is Reka's own element, not as-child onto ours. Why: DateFieldRoot declares asChild but never passes it to its Primitive (2.11.0). Effect: until mount (and in server HTML) the group carries dir="ltr"; after mount it carries the computed direction.
- 2026-12-13 apps/playground-vite/visual/__screenshots__/ui-date-picker-*-1024.png What: 12 new baselines (six themes, light and dark). Why: Recipe C step 4; the task names the folder. Effect: listed in the PR for approval.
- 2026-12-13 registry/ui/date-picker/index.ts What: DatePickerVariants and datePickerTriggerVariants are exported beside datePickerVariants. Why: items export their variant helpers and type, as number-input does. Effect: two more public names.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: Prettier formatting of the layout test. Why: the format check. Effect: none.
- 2026-12-13 apps/playground-vite/visual/__screenshots__/ui-date-picker-default-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-default-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-forest-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-forest-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-graphite-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-graphite-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-rose-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-rose-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-sunset-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-sunset-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-violet-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-picker-violet-light-1024.png  What: the 12 new baselines. Why: Recipe C step 4. Effect: listed in the PR for approval.
- 2026-12-13 test-change tests/docs-pages.test.ts What: date-picker moved from the overlay list to the demo-pages list. Why: the first edit put it in the wrong list; the docs mark an overlay only for a .vue file naming a Portal, and the picker's portal comes from popover. Effect: its preview frame has no overlay room (ticket).
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: the FormField test holds its state in shallowReactive. Why: reactive unwraps DateValue's private fields, so the root typecheck rejected it. Effect: none on behaviour.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: review round 1 tests: Gregorian submission of Japanese and Buddhist dates inside min/max, an empty required picker blocking submit, a date-time value showing and submitting its date, the era as text with arrow keys raising no error, and the focused part's primary colours; the era assertions replace the Era spinbutton ones. Why: CR-1 to CR-4, UI-M2, UI-M3. Effect: eraLabel is gone; AC-008 and AC-009 reworded.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: round 2 tests: a date-time value on the min and max day is valid, the submitted date survives form.reset(), and typed or chosen dates fire input and change (a page write none). Why: CR2-1, CR2-2, CR2-3. Effect: none on earlier tests.
- 2026-12-13 registry/ui/date-picker/item.json What: registryDependencies adds form-control. Why: CR2-3, fireFormEvents for FormField, as number-input uses. Effect: the CLI installs form-control with the item.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: round 3 tests: isDateDisabled sees a date-time value as its day, and the hidden input has autocomplete off. Why: CR3-1, CR3-3. Effect: none on earlier tests.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: round 4 test: the open calendar judges a date-time value by its day (max day enabled, booked day disabled, previous month at min's month) and a chosen day keeps the time. Why: CR4-1. Effect: none on earlier tests.
- 2026-12-13 test-change registry/ui/date-picker/DatePicker.test.ts What: round 5 tests: a chosen day keeps the time and calendar of a Japanese date-time and a zoned date-time, and a day from a Japanese calendar lands on a Gregorian date-time as the same day. Why: CR5-1 (unconfirmed: its test passes as the code stands, so no code change) and round 5's test gap. Effect: coverage only.

## Open questions
-
