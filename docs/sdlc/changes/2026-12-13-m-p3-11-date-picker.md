# P3-11 Date picker

## Why

**Request (verbatim):** continue

Task [P3-11](../../../tasks/phase-3.md#tier-3-components), Recipe C: `date-picker`. Catalog row: Reka DatePicker, `popover`, `calendar`, no parts, `size` and `invalid`; the task adds "tests cover a non-Gregorian locale and a right-to-left locale". The spec is [registry/ui/date-picker/date-picker.md](../../../registry/ui/date-picker/date-picker.md), committed on its own (0dd9bff). Forms and filters need a date field that can be typed into or picked from a calendar.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Reka's `DatePickerRoot`, `DatePickerField`, `DatePickerInput` and `DatePickerTrigger` for the typed field; our `popover`'s `PopoverContent` holding our `calendar`, bound to the same value | Reka's `DatePickerContent` and `DatePickerCalendar` grid | The catalog names `popover` and `calendar`; reusing `calendar` keeps its month buttons, labels, today mark and direction fixes. Focus on open moves to the calendar's focusable day, as Reka's content does |
| Choosing a day closes the calendar; choosing the chosen day keeps it | `calendar`'s press-again-to-clear | A picker that clears on a repeat press loses the date the user meant to confirm; clearing is by the field |
| A typed date before `min`, after `max` or named by `isDateDisabled` is still emitted, and the field shows invalid (`aria-invalid` on each part, the danger border) | Rejecting it | Reka's field emits it; the page's validation decides, and the field says it is out of range |
| The trigger's icon is `chevron-down` | A new `calendar` icon | The icon set has no calendar glyph, and an item can't rely on a newer version of an installed `icon` (registry-items gotcha). Proposal: add a calendar icon in its own task |
| Segment names by `dayLabel`, `monthLabel`, `yearLabel`, `eraLabel`; the button by `triggerLabel` | Reka's English "day," "month, " "year, " | Text enters by prop |
| `id` goes to Reka's hidden input; other attributes to the field's `group`; `class` and a caller's `dir` to our box | Attributes on the box | `label for` then focuses the first part (Reka moves focus from its hidden input), and `aria-labelledby` names the group |
| Reka and the calendar get the computed direction, read again on any `dir` change; our box writes only a caller's `dir` | Reka's default `dir="ltr"`; `as-child` onto our element as in `calendar` | The recurring defect on Reka roots that write `dir`. Reka 2.11's `DateFieldRoot` declares `asChild` but ignores it, so its group stays its own element (see Failure modes) |

## Acceptance criteria

- **AC-001** Spec, Props and Accessibility: the field is a `group` named by `aria-labelledby`, its parts are `spinbutton`s in the locale's order named `Month`, `Day`, `Year` (or the `*Label` props), showing the value; the button is named `Open calendar` (or `triggerLabel`) and reports `aria-expanded`.
- **AC-002** Spec, Keyboard (typing): typing a whole date emits it as a `CalendarDate`; `Backspace` deletes a part's last digit, and emptying the part emits `undefined`.
- **AC-003** Spec, Keyboard (opening): the button opens a dialog holding the calendar named `Calendar, <month>`, with focus on the chosen day (today without a value) and `update:open` `true`; `Escape` closes it, returns focus to the button and emits `update:open` `false`.
- **AC-004** Spec, Accessibility (choosing): a day chosen by click or keyboard is emitted, the calendar closes and focus returns to the button; choosing the chosen day emits nothing and closes.
- **AC-005** Spec, Props `min`, `max`, `isDateDisabled`: those days are disabled in the calendar; a typed date outside them marks each part `aria-invalid="true"` and the box's border `danger`, and a date inside them doesn't.
- **AC-006** Spec, Props `size`, `invalid`: each size has `input`'s height for that size; `invalid` gives the `danger` border and `aria-invalid="true"` on each part.
- **AC-007** Spec, Props `disabled`: nothing in a disabled picker takes focus, and pressing the button opens nothing.
- **AC-008** Spec, Props `name`, `required` and `FormField`: a form submits the value as its Gregorian `YYYY-MM-DD` under `name` (once, whatever the value's calendar, and a date with a time as its date only), a date inside `min` and `max` never blocks the submit, and an empty `required` picker does; inside a `FormField` the group is named by its label and described by its description, and the field's error sets `aria-invalid` on each part.
- **AC-009** Task acceptance (locale): in `ja-JP-u-ca-japanese` a Japanese-calendar value shows its era as text (not a focusable part) and the era year, which arrow keys step without errors, the calendar's heading is Japanese, and a chosen day keeps the Japanese calendar; on a right-to-left page (`he-IL`), with no provider and with one without `dir`, nothing writes `dir="ltr"`, `ArrowLeft` moves to the next part, and the calendar's month arrows point the other way.
- **AC-010** Spec, Props `class` and attributes: the component is one element (`v-show` hides it); `class` merges on the box; other attributes reach the group; `id` reaches the hidden input, so a `label for` focuses the first part.
- **AC-011** Definition of done 3: axe reports no violations closed (each size, invalid, disabled), open (light and dark), right to left, in `ja-JP`, and in the demo (light and dark).
- **AC-012** Definition of done 1, 4–6 and the docs page: the registry build includes `date-picker`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › field | `pnpm test:browser registry/ui/date-picker/ -t "field"` |
| AC-002 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › typing | `pnpm test:browser registry/ui/date-picker/ -t "typing"` |
| AC-003 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › opening | `pnpm test:browser registry/ui/date-picker/ -t "opening"` |
| AC-004 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › choosing | `pnpm test:browser registry/ui/date-picker/ -t "choosing"` |
| AC-005 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › limits | `pnpm test:browser registry/ui/date-picker/ -t "limits"` |
| AC-006 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › size and invalid | `pnpm test:browser registry/ui/date-picker/ -t "size and invalid"` |
| AC-007 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › disabled | `pnpm test:browser registry/ui/date-picker/ -t "disabled"` |
| AC-008 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › forms | `pnpm test:browser registry/ui/date-picker/ -t "forms"` |
| AC-009 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › locale and direction | `pnpm test:browser registry/ui/date-picker/ -t "locale and direction"` |
| AC-010 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › attributes | `pnpm test:browser registry/ui/date-picker/ -t "attributes"` |
| AC-011 | registry/ui/date-picker/DatePicker.test.ts › DatePicker › axe | `pnpm test:browser registry/ui/date-picker/ -t "axe"` |
| AC-012 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- Every other item, `calendar` and `popover` included, keeps its files, baselines and docs page.
- A change the page makes to `v-model` never emits `update:modelValue`.

## Failure modes

- **SSR on a right-to-left page:** until mount, Reka's group carries `dir="ltr"` (it ignores `as-child`, so it can't be overridden), so in server HTML the parts run left to right; after mount they follow the page.
- **SSR:** an empty field's placeholder date (which a step key starts from) comes from the server's clock, as `calendar`'s opening month does (ticket CR2-2 of P3-10). The parts render empty, so nothing visible differs.

## Out of scope

- A time part, `readonly`, a clear button, presets, several months, a calendar icon, and changes to `calendar` or `popover`.

## Review

**What fired:** Security (the diff adds `.changeset/date-picker.md`, in `areas.sensitive`), Code (Public Surface names `DatePicker` and `datePickerVariants`) and UI (`.vue` files). All three ran without asking (low risk); the dependency audit ran with Security.

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS, no findings.
- **Dependency audit** (`pnpm audit --prod`): PASS. The same 33 advisories as before, all under the private `playground-nuxt`; the change adds no dependency.
- **UI** (`sdlc:ui-reviewer`): PASS, with four medium and four low findings.
- **Code** (built-in `code-review high`): FAIL. CR-1, CR-2 and CR-4 rated high; CR-3 a medium bug.

| Finding | Fix |
|---|---|
| CR-1 (high): `name` submitted a Japanese date as `0008-12-13` (Reka writes the value's own calendar fields) | Reka's root gets `name=""`; our own hidden input submits the Gregorian day; tested for Japanese and Buddhist values |
| CR-2 (high): the era was a focusable spinbutton, and every key on it threw (Reka has no era handler) | The era renders as text; a test steps the year of a Japanese date with no error |
| CR-4 (high): Reka's hidden `type=date` input checked a Japanese value against a Gregorian `min`, blocking a valid submit | Reka gets no `min`, `max`, `required` or availability check; the component judges the range; a test checks `form.checkValidity()` |
| CR-3 / UI-M2: a value with a time brought hour and minute parts named by raw English keys | `granularity="day"`; the label fallback is gone |
| UI-M3: a focused part was `muted`, about 1.1:1 on white | `primary` on `primary-foreground`, tested |

**Round 2** (`sdlc:code-reviewer`): FAIL on CR2-1 (high): a date-time value on the `max` day read as later, since the range check compared the time. Fixed by comparing days. Also fixed, test first: CR2-2, `form.reset()` emptied the hidden input (now `:value.attr`); CR2-3, no `input`/`change` fired, so a `FormField` never validated on a pick (now `fireFormEvents` for user changes only, `form-control` added to the item's dependencies); CR2-5, `form` reached the group.

**Round 3:** FAIL on CR3-1 (high): `isDateDisabled` still got the value with its time. Fixed by judging the model by its day once. Also `autocomplete="off"` on the hidden input (CR3-3) and the spec's Events line (CR3-5). Past the round cap, the owner chose one more round.

**Round 4:** FAIL on CR4-1 (high): the open calendar still got the value with its time, so it disabled the `max` day and enabled a booked one. The owner chose one more round over cutting date-time values. Fixed at the root: the field's checks and the calendar all see days (`modelDay`, `minDay`, `maxDay`), and a chosen day takes the value's time back, tested.

**Round 5:** PASS. It listed CR5-1 (low, unconfirmed): a day from a calendar in another system copied onto a date-time value. Its test passes as the code stands, so no code changed; the test stays, with round 5's coverage of Japanese and zoned date-times.

**Tickets**

- CR3-2 (low): each typed year digit makes a whole date (year 2, 20, 202, 2026) and fires `change`, so a `Form` validating on change can flash an error mid-typing, as a native date field does.
- CR3-4 (low, existed before): when the parent rejects a typed date, the parts keep showing it.
- CR5-2 (low): after a cleared field, a typed date keeps the old time (Reka's placeholder) and a chosen day doesn't; the spec should pick one rule.
- UI-M1: `chevron-down` reads as a dropdown; add a calendar icon in its own task.
- UI-M4 (medium): the baselines show only the closed demo (as for `combobox` and `select`); the open, right-to-left and `ja-JP` states are covered by axe in browser tests.
- UI-L2 (low): the button's hover corner is one border width off the box's inner curve.
- UI-L4 (low, in `calendar`): a day's focus ring is offset against `background`, so inside the popover's `surface-raised` it shows a darker band in dark mode.
- Docs: the docs mark an overlay preview only for a `.vue` file naming a Portal, so the picker's page frame (its portal comes from `popover`) has no overlay room.
- The SSR direction failure mode above: Reka 2.11's `DateFieldRoot` ignores `as-child`, so its group carries `dir="ltr"` until mount.

**Drift:** recorded in `## Deviations`. The test file changed after each round, each red again at Base. AC-002 follows Reka's Backspace. AC-008 and AC-009 were reworded after round 1 (the owner accepted them at the trust-anchor check). `eraLabel` is gone, `form-control` joined the dependencies, and two more variant names are exported. Rounds 4 and 5 ran past the cap of 3 at the owner's choice.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (Reka DatePicker and DateField traps) and two lines in `docs/sdlc/recurring-defects.md` (a hidden native input written from a non-Gregorian date's raw fields; a date-only picker that compares values with their time).

