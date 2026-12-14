# P3-12 Date range picker

## Why

**Request (verbatim):** continue

Task [P3-12](../../../tasks/phase-3.md#tier-3-components), Recipe C: `date-range-picker`. Catalog row: Reka DateRangePicker, no parts, `size`, `invalid`, optional `presets`; the task adds "tests cover a non-Gregorian locale and a right-to-left locale". The spec is [registry/ui/date-range-picker/date-range-picker.md](../../../registry/ui/date-range-picker/date-range-picker.md), committed on its own. Filters and bookings need a period as one field that can be typed or picked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Reka's `DateRangePickerRoot`, `DateRangePickerField`, `DateRangePickerInput` and `DateRangePickerTrigger` for the field; our `popover`'s `PopoverContent` holding a month built from Reka's `RangeCalendar` parts, styled with `calendar`'s day look and month buttons | Reka's `DateRangePickerContent` and calendar parts; a range mode in `calendar` | Mirrors `date-picker` (our popover, our month buttons with labels and `aria-disabled` ends). `calendar` is single-date and changing it is outside this task. Proposal: a shared range calendar if a third date item needs one |
| One month shown | Two months side by side | Two months (about 600 px wide) don't fit a 375 px screen beside presets; the catalog asks for none |
| The calendar emits only a complete range, then closes; `Escape` mid-pick keeps the old range; the same range chosen again emits nothing | Emitting `{ start, end: undefined }` after the first press | A half range would clear the field's end and fire form events for a value nobody chose |
| Each half is a `group` named `Start date` / `End date` holding `Month`, `Day`, `Year` parts; an `aria-hidden` en dash between the halves | One label per part (`Start day`); concatenating labels | Group names keep each part's label short and avoid word order that differs by language. The dash is punctuation, like the parts' separators |
| `name` submits one `YYYY-MM-DD/YYYY-MM-DD` value (ISO 8601 interval, Gregorian days), empty until both ends are set | Two inputs (`name` and a second name prop); Reka's `start - end` | One value keeps `required` simple (blocks a half range) and is a standard format servers parse |
| Invalid: the prop, a `FormField` error, an end outside `min`/`max`, an end or a day between disabled by `isDateDisabled`, or an end before the start | Only the ends checked against `isDateDisabled` | Matches the calendar, which refuses a range across a disabled day |
| Presets are a `group` of ghost buttons beside the calendar (above it below `sm`); the one equal to the range by day is `aria-pressed` | A select; no pressed state | Visible, one press each; the pressed state says which period is shown |
| `chevron-down` on the trigger, as `date-picker` | A calendar icon | The icon set has none (P3-11 proposal stands) |

## Acceptance criteria

- **AC-001** Spec, Props and Accessibility: the field is a `group` named by `aria-labelledby` holding groups `Start date` and `End date` (or `startLabel`, `endLabel`), each with `spinbutton`s in the locale's order named `Month`, `Day`, `Year` (or the `*Label` props) showing that end; the dash between them is `aria-hidden`; the button is named `Open calendar` (or `triggerLabel`) and reports `aria-expanded`.
- **AC-002** Spec, Keyboard (typing): typing a whole start then a whole end emits a range of two `CalendarDate`s, moving from the start's last part to the end's first; emptying an end's part emits that end `undefined` and keeps the other.
- **AC-003** Spec, Keyboard (opening): the button opens a dialog holding the calendar named `Calendar, <month>`, with focus on the start (today without one) and `update:open` `true`; `Escape` closes it, returns focus to the button and emits `update:open` `false`.
- **AC-004** Spec, Usage and Tokens (choosing): the first day pressed marks a start and emits nothing; the second (before or after it) emits the ordered range, closes the calendar and returns focus to the button; it works by keyboard; `Escape` after one press keeps the old range; the same range chosen again emits nothing; the ends paint `primary` and the days between `primary-subtle`, and report `aria-pressed`.
- **AC-005** Spec, Props `min`, `max`, `isDateDisabled`: those days are disabled in the calendar, and a range across a disabled day can't be completed there; a typed range with an end before `min` or after `max`, a disabled day in it, or an end before its start marks each part `aria-invalid="true"` and the box's border `danger`, and one inside them doesn't; values with a time are judged and shown by their day and keep their time when days are chosen.
- **AC-006** Spec, Presets: with `presets` the dialog holds a group `Presets` (or `presetsLabel`) of buttons named by their labels; pressing one emits its range, closes and returns focus to the button; the one equal to the current range by day is `aria-pressed="true"`; without `presets` no group renders.
- **AC-007** Spec, Props `size`, `invalid`: each size has `input`'s height; the button sits at the trailing edge, as tall as the box; `invalid` gives the `danger` border and `aria-invalid="true"` on every part.
- **AC-008** Spec, Props `disabled`: nothing in a disabled picker takes focus, and pressing the button opens nothing.
- **AC-009** Spec, Props `name`, `required`, Events and `FormField`: a form submits `YYYY-MM-DD/YYYY-MM-DD` under `name` (once, as Gregorian days whatever the calendar, dates only), empty with one end; a range inside `min` and `max` never blocks the submit, and an empty or half `required` picker does; the value survives `form.reset()`; typed, chosen and preset ranges fire `input` and `change`, a page write fires none; inside a `FormField` the group is named by its label and described by its description, and its error sets `aria-invalid` on each part.
- **AC-010** Task acceptance (locale): in `ja-JP-u-ca-japanese` Japanese-calendar ends show their era as text (not parts) and the era year, which arrow keys step without errors, the calendar's heading is Japanese, and a chosen range keeps the Japanese calendar; on a right-to-left page (`he-IL`), with no provider and with one without `dir`, nothing writes `dir="ltr"`, `ArrowLeft` moves to the next part, and the month arrows point the other way.
- **AC-011** Spec, Props `class` and attributes: the component is one element (`v-show` hides it); `class` merges on the box; other attributes reach the group; `id` reaches the hidden input, so a `label for` focuses the first part.
- **AC-012** Definition of done 3: axe reports no violations closed (each size, invalid, disabled, empty), open (light and dark, with presets), right to left, in `ja-JP`, and in the demo (light and dark).
- **AC-013** Definition of done 1, 4–6 and the docs page: the registry build includes `date-range-picker`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › field | `pnpm test:browser registry/ui/date-range-picker/ -t "field"` |
| AC-002 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › typing | `pnpm test:browser registry/ui/date-range-picker/ -t "typing"` |
| AC-003 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › opening | `pnpm test:browser registry/ui/date-range-picker/ -t "opening"` |
| AC-004 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › choosing | `pnpm test:browser registry/ui/date-range-picker/ -t "choosing"` |
| AC-005 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › limits | `pnpm test:browser registry/ui/date-range-picker/ -t "limits"` |
| AC-006 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › presets | `pnpm test:browser registry/ui/date-range-picker/ -t "presets"` |
| AC-007 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › size and invalid | `pnpm test:browser registry/ui/date-range-picker/ -t "size and invalid"` |
| AC-008 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › disabled | `pnpm test:browser registry/ui/date-range-picker/ -t "disabled"` |
| AC-009 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › forms | `pnpm test:browser registry/ui/date-range-picker/ -t "forms"` |
| AC-010 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › locale and direction | `pnpm test:browser registry/ui/date-range-picker/ -t "locale and direction"` |
| AC-011 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › attributes | `pnpm test:browser registry/ui/date-range-picker/ -t "attributes"` |
| AC-012 | registry/ui/date-range-picker/DateRangePicker.test.ts › DateRangePicker › axe | `pnpm test:browser registry/ui/date-range-picker/ -t "axe"` |
| AC-013 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- Every other item, `date-picker`, `calendar` and `popover` included, keeps its files, baselines and docs page.
- A change the page makes to `v-model` never emits `update:modelValue` or fires form events.

## Failure modes

- **SSR on a right-to-left page:** as `date-picker`, Reka's field group carries `dir="ltr"` until mount (it ignores `as-child`).
- **Calendar systems:** the hidden input and every range check convert to Gregorian days first (recurring defect on hidden native inputs); a value with a time is taken by its day at the entry point (recurring defect on date-only controls).

## Out of scope

- Several months, a time part, `readonly`, a clear button, `allowNonContiguousRanges`, `maximumDays`, a calendar icon, and changes to `calendar`, `date-picker` or `popover`.

## Review

**What fired:** Security (the diff adds `.changeset/date-range-picker.md`, in `areas.sensitive`), Code (Public Surface names `DateRangePicker`, `dateRangePickerVariants`, `DateRange` and `DateRangePreset`) and UI (`.vue` files). All three ran without asking (low risk); the dependency audit ran with Security.

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS, no findings.
- **Dependency audit** (`pnpm audit --prod`): PASS. The same 33 advisories as before, all under the private `playground-nuxt`; the change adds no dependency.
- **UI** (`sdlc:ui-reviewer`): PASS, with two medium and three low findings.
- **Code** (built-in `code-review high`): FAIL. CR-2 rated high; CR-1 and CR-3 medium bugs.

| Finding | Fix |
|---|---|
| CR-2 (high): a preset replaced a date-time value's ends with its own dates, losing the time the spec keeps | A preset keeps each end's time as a pick does; tested |
| CR-1: a preset could choose a range the calendar refuses (outside `min`/`max`, or holding a disabled day) | Such a preset is disabled; the spec says so; tested for each limit |
| CR-3: a range ending before it starts was submitted as a malformed interval | The hidden input stays empty then, so `required` blocks it; tested |
| UI-001: a lone start was squared on one side while picking | An end squares toward the band only once both ends are chosen; the highlight draws it while picking; tested |
| UI-002: presets were native buttons styled as `button` | They are `Button`s |

The first `code-reviewer-r1.md` was written from a stale P3-11 findings file left in the scratchpad (my mistake); it was deleted and rewritten from this round's findings, both FAIL (Gate log).

**Round 2** (`sdlc:code-reviewer`): FAIL on three highs, all fixed test first.

- CR2-1: the calendar's month lived in the picker, so a reopening showed the last month and focused its day. Each opening now starts on the start, else the one end set, else today.
- CR2-2: the round 1 time fix copied one calendar's raw fields into another (a Japanese value with a Gregorian preset threw; a Buddhist preset moved a Gregorian value to 2569). The day is converted to the value's calendar first.
- CR2-3: a half value seeded the calendar, so the first press completed a range, unchecked against the limits. The calendar is seeded only with a whole, ordered range. The lows CR2-4 (presets' refusal recomputed per render) and CR2-5 (a reversed range drawn as a band) were fixed with it.

**Round 3:** FAIL on CR3-1 (high): a page write while the calendar was open, then Escape, emitted Reka's stale restore range. Past the round cap, the owner chose one more round. Completions from Reka's Escape restore are ignored. While fixing it, the tests showed Reka's range field echoing a page write of a half, end-only or empty range back as an update with form events (its guard needs both ends): such echoes are dropped. CR3-2 (low: a picker mounted open skipped the opening reset) was fixed too.

**Round 4:** FAIL on CR4-1 (high): an end rewritten as the same day in another type still echoed. The owner chose one more round. Field updates are merged per end, keeping the page's value for an end on the same day. CR4-2 (the Escape flag outliving an Escape that didn't close) was confirmed by its test and fixed.

**Round 5:** FAIL on CR5-1 (high): the same instant in another zone across midnight, with a half write, still echoed. The owner chose one more round. The merge now mirrors Reka's own keep rule (same day, or `compare` equal), so every echo is caught by construction. CR5-2 (lows on the Escape flag: a dispatched Escape, bare clicks) fixed: the flag lasts to the end of the Escape's own task.

**Round 6:** PASS, no high or medium.

**Tickets**

- CR5-3 and CR6-1 (low): when the page rewrites an end as the same instant in another calendar or zone, Reka's field keeps its old copy (it compares by `compare`), so the parts show the old calendar's numbers or day while the value and the submitted interval are right. The fix is a remount of Reka's field keyed on each end's calendar, zone and local day (it drops focus), or a change upstream.
- UI-003 (low): the pressed preset's `muted` fill matches a hovered one; the design system could give pressed ghost buttons a stronger look (`primary-subtle`), which changes the spec.
- UI-004 (low): below `sm` the presets stack above the month; a wrapping row would be shorter.
- The baselines show only the closed demo, as for `date-picker`; the open, picking, preset, right-to-left and `ja-JP` states are covered by browser tests and axe.
- The proposals in `## Decisions`: a shared range calendar, and a calendar icon (P3-11's).

**Drift:** recorded in `## Deviations`. The spec was committed before Base; three more variant exports; twelve baselines; the test file grew after each round, red again at Base each time. The spec gained the presets' limits and time, the reversed-range submission and the half-range focus. Rounds 4 to 6 ran past the cap of 3 at the owner's choice.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (Reka DateRangePicker and RangeCalendar traps) and four lines in `docs/sdlc/recurring-defects.md` (fields copied across calendar systems by `set`; popover content state held by the parent across openings; a primitive seeded with half state it never validates; a primitive echoing a page write back as an update).

