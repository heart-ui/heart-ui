# Date Range Picker

A field for a start and an end date that you can type into, with a button
that opens a month in a popover to pick both, and optional presets ("Last
7 days"). Use it for filters and bookings where a period is one field
among others. Use `date-picker` for a single date, and `calendar` when the
month grid should stay on the page.

## Usage

```vue
<Label id="stay-label">Stay</Label>
<DateRangePicker v-model="stay" aria-labelledby="stay-label" />
```

```ts
import type { DateRange } from '@/components/ui/date-range-picker'
import { shallowRef } from 'vue'

const stay = shallowRef<DateRange>({ start: undefined, end: undefined })
```

A range is Reka's `DateRange`, `{ start, end }`, each a `DateValue` from
`@internationalized/date` or `undefined`; hold it in a `shallowRef`. The
field shows both dates in the locale of Reka's `ConfigProvider` and in each
value's own calendar system (Gregorian, Japanese, Buddhist and others),
with the era as text where the calendar has one. A value with a time
(`CalendarDateTime`) shows and edits only its date, keeps its time, and is
judged against `min`, `max` and `isDateDisabled` by its day.

In the calendar, the first day pressed starts a new range and the second
ends it (in either order); the days between are highlighted as focus or
the pointer moves. The range is emitted, and the calendar closes, only once
both ends are chosen; `Escape` before then keeps the range as it was. A
range can't span a day `isDateDisabled` disables.

### Presets

```vue
<DateRangePicker v-model="period" :presets="presets" aria-labelledby="period-label" />
```

```ts
const now = today(getLocalTimeZone())
const presets = [
  { label: 'Last 7 days', value: { start: now.subtract({ days: 6 }), end: now } },
  { label: 'Last 30 days', value: { start: now.subtract({ days: 29 }), end: now } },
]
```

Each preset is a button beside the calendar (above it on narrow screens).
Pressing one emits its range, keeping each end's time as a pick in the
calendar does, and closes the calendar; the preset equal to the current
range, by day, is pressed (`aria-pressed`). A preset the calendar couldn't
pick (an end outside `min` or `max`, or a disabled day in it) is disabled.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `DateRange` | none | The range. Set by typing a whole date into either half, by choosing both ends in the calendar, or by a preset; emptying a part clears that end (`undefined`) |
| `open` | `boolean` | `false` | Whether the calendar is open. Bind `v-model:open` to control it |
| `presets` | `{ label: string; value: DateRange }[]` | none | Ranges offered as buttons beside the calendar; one outside the limits is disabled |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The field's height and text size, as `input`'s |
| `invalid` | `boolean` | `false` | Shows the danger border and sets `aria-invalid` on each part |
| `min` | `DateValue` | none | Earlier days are disabled in the calendar; a typed earlier end marks the field invalid |
| `max` | `DateValue` | none | Later days are disabled in the calendar; a typed later end marks the field invalid |
| `isDateDisabled` | `(date: DateValue) => boolean` | none | Disables more days (weekends, booked days); a typed range that holds one marks the field invalid |
| `disabled` | `boolean` | `false` | Nothing can be typed, the button doesn't open, nothing takes focus |
| `name` | `string` | none | Submits the range as `YYYY-MM-DD/YYYY-MM-DD` (an ISO 8601 interval of the Gregorian days, whatever the values' calendar) in a hidden input; empty until both ends are set, and while the end is before the start |
| `required` | `boolean` | `false` | Blocks the form's submit until both ends are set, in order |
| `startLabel` | `string` | `Start date` | Names the start half's group |
| `endLabel` | `string` | `End date` | Names the end half's group |
| `dayLabel` | `string` | `Day` | Each half's day part |
| `monthLabel` | `string` | `Month` | Each half's month part |
| `yearLabel` | `string` | `Year` | Each half's year part |
| `triggerLabel` | `string` | `Open calendar` | The button's accessible name |
| `calendarLabel` | `string` | `Calendar` | The calendar's accessible name, read before the month shown |
| `previousLabel` | `string` | `Previous month` | The calendar's previous button |
| `nextLabel` | `string` | `Next month` | The calendar's next button |
| `presetsLabel` | `string` | `Presets` | Names the group of preset buttons |
| `class` | `string` | none | Merged last on the field's box |

`id` goes to the hidden input, so a `label` with `for` focuses the first
part. Other attributes (`aria-labelledby`, `aria-describedby`, `data-*`)
go to the field's `group`. Inside `form`'s `FormField`, the field takes
its label, description, id and invalid state.

## Slots

None.

## Events

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `DateRange` | A whole date was typed into a half, both ends were chosen, a preset was pressed, or a part was emptied |
| `update:open` | `boolean` | The calendar opened or closed |

A typed, chosen or preset range also fires bubbling `input` and `change`
events from the picker's box, as a native field does, so `form`'s
`FormField` validates on them; a change the page makes to `v-model` fires
none.

## Tokens

None of its own. The box is `date-picker`'s and `input`'s: `radius-input`,
`border-control` (`danger` when invalid), `background`, the `control-*`
heights and padding, and the `ring` focus ring while a part has focus. A
focused part is `primary` on `primary-foreground`; an empty part shows the
locale's placeholder in `subtle-foreground`; the separators, and the dash
between the halves, are `muted-foreground`. The button sits flush against
the trailing edge behind a `border-control` line, as `date-picker`'s.

In the calendar, the days are `calendar`'s; the range's two ends are
`primary` on `primary-foreground`, and the days between them, chosen or
highlighted while picking, `primary-subtle` on `primary-subtle-foreground`,
joined into one band. Presets are `button`'s `ghost` buttons, the pressed
one on `muted`. All of it sits in `popover`'s content.

## States

default; each size; empty, one end, both ends; a focused part; invalid (the
prop, or a typed range outside `min` or `max`, holding a disabled day, or
ending before it starts); disabled; open, with the start or today focused;
picking (one end chosen, the band following focus); with presets, one
pressed; left to right and right to left; another locale and calendar
system.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves through the start parts, the end parts, then the button |
| Digits | Type the focused part; a full part moves to the next, from the start's last part to the end's first |
| `ArrowUp`, `ArrowDown` | Step the focused part |
| `ArrowLeft`, `ArrowRight` | The previous or next part, across the halves and to the button (mirrored in right-to-left text) |
| `Backspace` | Delete the focused part's last digit; emptying a part clears that end |
| `Enter`, `Space` on the button | Open the calendar, with focus on the start (else the one end set, else today) |
| `Escape` | Close the calendar, keeping the range as it was, and return focus to the button |

In the calendar, the keys are `calendar`'s: `Enter` or `Space` on a day
chooses it as an end. After the second end the calendar closes and focus
returns to the button. `Tab` moves between the presets and the calendar.

## Accessibility

- The field is a `group`; name it with `aria-labelledby` (or put it in a
  `FormField`). It holds two groups named by `startLabel` and `endLabel`,
  each with `spinbutton` parts named by the `*Label` props; an era is plain
  text, not a part. The dash between the halves is hidden from screen
  readers.
- The button is named by `triggerLabel` and reports `aria-expanded`; the
  calendar opens in a `dialog`. Each day is named by its full date; the
  ends and the days between report `aria-pressed`.
- The presets are a `group` named by `presetsLabel`, each a button named
  by its `label`.
- The field follows the reading direction: a `dir` on it, else the page's,
  also when the page flips it later.

## Do

```vue
<DateRangePicker
  v-model="stay"
  aria-labelledby="stay-label"
  :min="today(getLocalTimeZone())"
  name="stay"
  required
/>
```

## Do not

```vue
<!-- No accessible name: the parts would be read as "Start date, Day" with no field. -->
<DateRangePicker v-model="stay" />
```
