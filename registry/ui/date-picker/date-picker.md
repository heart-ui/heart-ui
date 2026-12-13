# Date Picker

A date field you can type into, with a button that opens a `calendar` in
a popover. Use it in forms and filters where a date is one field among
others. Use `calendar` when the month grid should stay on the page, and
`date-range-picker` for a start and an end.

## Usage

```vue
<Label id="due-label">Due date</Label>
<DatePicker v-model="due" aria-labelledby="due-label" />
```

```ts
import { type DateValue } from '@internationalized/date'
import { shallowRef } from 'vue'

const due = shallowRef<DateValue>()
```

Dates are `DateValue` objects from `@internationalized/date`, as in
`calendar`; hold one in a `shallowRef`. The field shows the date in the
locale of Reka's `ConfigProvider` and in the value's own calendar system
(Gregorian, Japanese, Buddhist and others), with the era as text where the
calendar has one; the year part steps within its era, and the calendar
moves across eras. A value with a time (`CalendarDateTime`) shows and edits
only its date, keeps its time, and is judged against `min`, `max` and
`isDateDisabled` by its day.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `DateValue` | none | The date. Set by typing a whole date or choosing a day; emptying a part clears it (`undefined`) |
| `open` | `boolean` | `false` | Whether the calendar is open. Bind `v-model:open` to control it |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The field's height and text size, as `input`'s |
| `invalid` | `boolean` | `false` | Shows the danger border and sets `aria-invalid` on each part |
| `min` | `DateValue` | none | Earlier days are disabled in the calendar; a typed earlier date marks the field invalid |
| `max` | `DateValue` | none | Later days are disabled in the calendar; a typed later date marks the field invalid |
| `isDateDisabled` | `(date: DateValue) => boolean` | none | Disables more days (weekends, booked days); a typed one marks the field invalid |
| `disabled` | `boolean` | `false` | Nothing can be typed, the button doesn't open, nothing takes focus |
| `name` | `string` | none | Submits the date as `YYYY-MM-DD` in a hidden input, as its Gregorian day whatever the value's calendar |
| `required` | `boolean` | `false` | Blocks the form's submit while no date is set |
| `triggerLabel` | `string` | `Open calendar` | The button's accessible name |
| `calendarLabel` | `string` | `Calendar` | The calendar's accessible name, read before the month shown |
| `previousLabel` | `string` | `Previous month` | The calendar's previous button |
| `nextLabel` | `string` | `Next month` | The calendar's next button |
| `dayLabel` | `string` | `Day` | The day part's accessible name |
| `monthLabel` | `string` | `Month` | The month part's accessible name |
| `yearLabel` | `string` | `Year` | The year part's accessible name |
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
| `update:modelValue` | `DateValue \| undefined` | A whole date was typed or a day chosen, or a part was emptied |
| `update:open` | `boolean` | The calendar opened or closed |

A typed or chosen date also fires bubbling `input` and `change` events
from the picker's box, as a native date field does, so `form`'s `FormField`
validates on them; a change the page makes to `v-model` fires none.

## Tokens

None of its own. The box is `input`'s: `radius-input`, `border-control`
(`danger` when invalid), `background`, the `control-*` heights and
padding, and the `ring` focus ring while a part has focus. A focused part
is `primary` on `primary-foreground`; an empty part shows the locale's placeholder (`mm`, `dd`,
`yyyy`) in `subtle-foreground`, and the separators between parts are
`muted-foreground`. The button sits flush against the
trailing edge behind a `border-control` line, `muted-foreground` turning
`foreground` on `muted` when hovered. The calendar sits in `popover`'s
content.

## States

default; each size; empty, partly typed and whole; a focused part;
invalid (the prop, or a typed date outside `min`, `max` or
`isDateDisabled`); disabled; open, with the chosen day or today focused;
left to right and right to left; another locale and calendar system.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves through the parts, then the button |
| Digits | Type the focused part; a full part moves to the next |
| `ArrowUp`, `ArrowDown` | Step the focused part |
| `ArrowLeft`, `ArrowRight` | The previous or next part, the button included (mirrored in right-to-left text) |
| `Backspace` | Delete the focused part's last digit; emptying a part clears the date |
| `Enter`, `Space` on the button | Open the calendar, with focus on the chosen day (else today) |
| `Escape` | Close the calendar and return focus to the button |

In the calendar, the keys are `calendar`'s; choosing a day closes it and
returns focus to the button.

## Accessibility

- The field is a `group`; name it with `aria-labelledby` (or put it in a
  `FormField`). Each part is a `spinbutton` named by its `*Label` prop;
  an era is plain text in the group, not a part.
- The button is named by `triggerLabel` and reports
  `aria-expanded`; the calendar opens in a `dialog`.
- Choosing the day already chosen keeps it and closes the calendar.
- The field follows the reading direction: a `dir` on it, else the
  page's, also when the page flips it later.

## Do

```vue
<DatePicker
  v-model="due"
  aria-labelledby="due-label"
  :min="today(getLocalTimeZone())"
  :invalid="!!dueError"
  aria-describedby="due-error"
/>
```

## Do not

```vue
<!-- No accessible name: each part would be read as "Day", "Month", "Year" with no field. -->
<DatePicker v-model="due" />
```
