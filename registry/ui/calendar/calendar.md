# Calendar

A month grid for picking one date, shown on the page. Use it where the
calendar itself is the control (a booking page, a schedule's side panel).
Use `date-picker` when a field should open the calendar in a popover.

## Usage

```vue
<Calendar v-model="date" calendar-label="Delivery date" />
```

```ts
import { getLocalTimeZone, today, type DateValue } from '@internationalized/date'
import { shallowRef } from 'vue'

const date = shallowRef<DateValue>(today(getLocalTimeZone()))
```

Dates are `DateValue` objects from `@internationalized/date` (a
`CalendarDate` for a plain day), which the item installs. Build them with
`today()`, `parseDate('2026-12-13')` or `new CalendarDate(2026, 12, 13)`,
and hold one in a `shallowRef`: `ref` unwraps the class's private fields,
so its type no longer matches `v-model`.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `DateValue` | none | The chosen day. Pressing it again clears it (`undefined`). The calendar opens on its month; without it, on today's |
| `min` | `DateValue` | none | Days before it are disabled, and the previous button stops at its month |
| `max` | `DateValue` | none | Days after it are disabled, and the next button stops at its month |
| `isDateDisabled` | `(date: DateValue) => boolean` | none | Disables more days (weekends, booked days) |
| `disabled` | `boolean` | `false` | No day can be chosen and nothing takes focus |
| `calendarLabel` | `string` | `Calendar` | The calendar's accessible name, read before the month shown ("Delivery date, December 2026") |
| `previousLabel` | `string` | `Previous month` | The previous button's accessible name |
| `nextLabel` | `string` | `Next month` | The next button's accessible name |
| `class` | `string` | none | Merged last on the root |

Month names, weekday names and the first day of the week come from the
locale of Reka's `ConfigProvider` (`locale`), and the reading direction
from the page. The grid always shows six weeks, so its height doesn't
change from month to month.

Other attributes fall through to the root.

## Slots

None.

## Events

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `DateValue \| undefined` | A day was chosen, or the chosen day pressed again |

## Tokens

None of its own. The month buttons are `button`'s `ghost` variant. A day
is `control-md` square and `radius-md`. The chosen day is `primary` on
`primary-foreground`, a hovered day `muted`, and today's date carries a
bar under its number as well as a `font-semibold` weight, so it doesn't
rest on colour. Days of the next and previous months are
`muted-foreground`; disabled days are `muted-foreground` with a line
through them. In a disabled calendar no day is struck through, and the
chosen day keeps a `border-control` outline on `muted`, so it still
shows. The focus ring is `ring`.

## States

default; a chosen day; today; a day of another month; a disabled day
(before `min`, after `max`, or by `isDateDisabled`); the whole calendar
disabled; the previous or next button at `min` or `max`; hover and
focus-visible on a day; left to right and right to left; another locale.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves between the previous button, the next button and the grid's one focusable day (the chosen day, else today, else the first day of the month) |
| `ArrowLeft`, `ArrowRight` | The day before or after (mirrored in right-to-left text), into the next month when needed |
| `ArrowUp`, `ArrowDown` | The same weekday a week before or after |
| `Home`, `End` | The first or last day of the week |
| `PageUp`, `PageDown` | The same day a month before or after |
| `Enter`, `Space` | Choose the focused day, or clear it when it is already chosen |

Disabled days are skipped.

## Accessibility

- Inside the root, a `group` is named by `calendarLabel` and the month
  shown; the month heading is also visible above the grid.
- Each day is a button named by its full date in the locale ("Sunday,
  December 13, 2026"). The chosen day has `aria-selected="true"` on its
  cell, today's date `aria-current="date"`, and a disabled day
  `aria-disabled="true"`.
- The previous and next buttons stay focusable at `min` and `max`, with
  `aria-disabled="true"`, so focus doesn't fall to the page when a press
  reaches the end.
- The calendar follows the reading direction: a `dir` on the calendar,
  else the page's, also when the page flips it later. In right-to-left
  text the days run from the right, `ArrowLeft` goes to the next day and
  the month arrows point the other way.

## Do

```vue
<Calendar
  v-model="date"
  calendar-label="Delivery date"
  :min="today(getLocalTimeZone())"
  :is-date-disabled="(day) => isWeekend(day, 'en-US')"
/>
```

## Do not

```vue
<!-- A JavaScript Date: the calendar takes DateValue objects only. -->
<Calendar :model-value="new Date()" />
```
