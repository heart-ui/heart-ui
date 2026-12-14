# 2026-12-13-m-p3-12-date-range-picker
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-13-m-p3-12-date-range-picker.md   (this feature's record for people)
Track: M   (sized up because: Recipe C item: component, spec, demo, tests, baselines, docs lists; footprint: 20 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-13
Base: 2ba7671
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 2ba7671 tree a581746694b41a0a9cd1e0ba00836086d281c16c
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Base for the item: registry/ui/date-picker/DatePicker.vue (field, hidden input, direction observer, form events); registry/ui/calendar/Calendar.vue (month buttons, today mark)
- Reka RangeCalendarRoot emits {start, end: undefined} after the first press; ignore until both ends are set (RangeCalendar/RangeCalendarRoot.js:260)
- Reka DateRangeFieldRoot renders its own hidden input (id, name) and writes dir; pass name='' and our own hidden input submits the Gregorian interval

## Tasks
1. **Spec** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010 AC-011
   - Files: `registry/ui/date-range-picker/date-range-picker.md`
2. **Component, variants, index and item** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010 AC-011
   - Files: `registry/ui/date-range-picker/DateRangePicker.vue`, `registry/ui/date-range-picker/date-range-picker.variants.ts`, `registry/ui/date-range-picker/index.ts`, `registry/ui/date-range-picker/item.json`, `registry/ui/date-range-picker/date-range-picker.api.json`
3. **Tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010 AC-011 AC-012
   - Files: `registry/ui/date-range-picker/DateRangePicker.test.ts`
4. **Demo, docs and registry lists, baselines** — AC-012 AC-013
   - Files: `registry/ui/date-range-picker/DateRangePicker.demo.vue`, `tests/registry-build.test.ts`, `tests/docs-pages.test.ts`, `apps/playground-vite/visual/__screenshots__/`
5. **Record: changeset, questions, task status** — AC-013
   - Files: `.changeset/date-range-picker.md`, `docs/questions.md`, `tasks/phase-3.md`, `docs/sdlc/changes/2026-12-13-m-p3-12-date-range-picker.md`

## Public Surface
- export `DateRangePicker` — AC-001
- export `dateRangePickerVariants` — AC-007
- export `DateRange` — AC-002
- export `DateRangePreset` — AC-006

## Test lock
- `registry/ui/date-range-picker/DateRangePicker.test.ts` sha256:5f34708d8e047b260887cb698666b6289334254f23631c364765e725e00e2980
- `tests/registry-build.test.ts` sha256:fb42d42a118d233f5e9a2d4929d1e52dd7097c771ed3035a8ee711ed3458acba

## Gate log
- 2026-12-13 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-13 Stage 2: pass
- 2026-12-13 review: ran code, security with dependency audit, ui (Public Surface; .changeset in areas.sensitive; .vue files), not asked: low risk
- 2026-12-13 Stage 3: fail — review r1: CR-2 high; CR-1, CR-3, UI-001, UI-002 fixed now
- 2026-12-13 review r1: the first code-reviewer-r1.md was written from a stale P3-11 findings file in the scratchpad (a Write refused an unread path); deleted and rewritten from this round's built-in code-review findings, both FAIL
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: fail — review r2: CR2-1, CR2-2, CR2-3 high; CR2-4, CR2-5 low fixed in passing
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: fail — review r3: CR3-1 high; user chose one more round (Review cap); CR3-2 low fixed in passing
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: fail — review r4: CR4-1 high, CR4-2 unconfirmed; user chose one more round (Review cap)
- 2026-12-13 Stage 2: pass
- 2026-12-14 Stage 3: fail — review r5: CR5-1 high; user chose one more round (Review cap); CR5-2 lows fixed with it
- 2026-12-14 Stage 2: pass
- 2026-12-14 Stage 3: pass

## Deviations
- 2026-12-13 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: Prettier formatting only (line wrapping). Why: the lint step's format check failed on it; no assertion changed.
- 2026-12-13 apps/playground-vite/visual/__screenshots__/ui-date-range-picker-{default,forest,graphite,rose,sunset,violet}-{light,dark}-1024.png What: twelve new baselines for the demo. Why: the visual step needs them; generated with pnpm test:visual --update for this item only. Effect: approved by the human at merge.
- 2026-12-13 apps/playground-vite/visual/__screenshots__/ui-date-range-picker-default-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-default-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-forest-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-forest-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-graphite-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-graphite-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-rose-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-rose-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-sunset-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-sunset-dark-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-violet-light-1024.png apps/playground-vite/visual/__screenshots__/ui-date-range-picker-violet-dark-1024.png What: twelve new baselines for the demo. Why: the visual step needs them; generated with pnpm test:visual --update for this item only. Effect: approved by the human at merge.
- 2026-12-13 task 1 What: the spec was committed on its own (2ba7671) before the state file set Base, so the diff from Base doesn't hold it. Why: the spec goes in first, as for P3-11. Effect: none; the spec is on the branch.
- 2026-12-13 DateRangePickerVariants dateRangePickerDayVariants dateRangePickerTriggerVariants What: the index also exports the variants type and the day and trigger class functions. Why: date-picker exports its variants and type the same way, so an app can style around the parts. Effect: three more exports in the public surface.
- 2026-12-13 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: added tests for review round 1: the band's rounding while picking (UI-001, choosing), a preset keeping each end's time (CR-2) and a preset outside the limits disabled (CR-1, presets), and a reversed range submitting nothing (CR-3, forms). Why: each finding gets a failing test first; no existing assertion changed.
- 2026-12-13 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: the rounding test reads each corner's radius as a number instead of comparing with a '0px' literal. Why: the no-raw-values lint rule refuses pixel literals in registry/; same assertion.
- 2026-12-13 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: added tests for review round 2: reopening on the start after paging or a press, and on a half range's one end (CR2-1, opening); a half value starting a new range and a typed start outside the limits not completing one (CR2-3, choosing and limits); a reversed range drawing no band (CR2-5, limits); presets across calendar systems keeping time and days (CR2-2, presets). Why: each finding gets a failing test first; no existing assertion changed.
- 2026-12-13 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: added tests for review round 3: a range the page wrote while open kept through Escape after a press, after none, and for a half range (CR3-1, choosing); a picker mounted open on its one end (CR3-2, opening); and a page write of a half, end-only or empty range emitting nothing (forms), found while fixing CR3-1: Reka's range field echoes a page write unless both ends are set. Why: each finding gets a failing test first; no existing assertion changed.
- 2026-12-13 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: added tests for review round 4: a page write keeping one end on the same day as another type emits nothing (CR4-1, forms), and a pick still works after an Escape something else kept from closing (CR4-2, choosing). Why: each finding gets a failing test first; no existing assertion changed.
- 2026-12-14 test-change registry/ui/date-range-picker/DateRangePicker.test.ts What: added tests for review round 5: a page rewriting one end as the same instant in another zone across midnight, or the same day in the Japanese calendar, emits nothing (CR5-1, forms); a page write kept through a dispatched Escape, and bare clicks choosing after an Escape kept from closing (CR5-2, choosing). Why: each finding gets a failing test first; no existing assertion changed.

## Open questions
-
