# Number Input

Field for a number, with step buttons and locale formatting; choose it
for quantities, prices and measures. Use `slider` when the exact value
matters less than its place in a range, and `input` for codes that are
digits but not numbers (a postcode, a card number).

## Usage

```vue
<Label for="seats">Seats</Label>
<NumberInput id="seats" v-model="seats" :min="1" :max="50" />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `number` | none | `v-model`. Empty when the field is cleared |
| `size` | `sm \| md \| lg` | `md` | |
| `invalid` | `boolean` | `false` | Sets `aria-invalid` and the danger border |
| `min` | `number` | none | A typed value below it is raised to it when the field commits |
| `max` | `number` | none | A typed value above it is lowered to it when the field commits |
| `step` | `number` | `1` | The buttons and arrow keys move by it; a value snaps to `min` (or 0) plus a multiple of it |
| `formatOptions` | `Intl.NumberFormatOptions` | none | How the value is shown and read back, in the locale of Reka's `ConfigProvider` (currency, percent, unit, decimals) |
| `disabled` | `boolean` | `false` | |
| `decreaseLabel` | `string` | `Decrease` | Accessible name of the minus button |
| `increaseLabel` | `string` | `Increase` | Accessible name of the plus button |
| `class` | `string` | none | Applied to the wrapper |

Native attributes (`placeholder`, `id`, `required`, `aria-*`) fall
through to the `input` element, not the wrapper. `name` submits the
number itself, unformatted, through a hidden input; `readonly` also
locks the buttons and keys.

## Slots

None.

## Events

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `number \| undefined` | When a button or key steps the value, and when typed text commits (Enter or leaving the field) |

Native `focus`, `blur`, `keydown`, `input` and `change` pass through from
the `input`. A step by a button or key fires `input` and `change` on it,
as a native number field's spinner does; a change from the page doesn't.

## Tokens

| Token | Falls back to | Controls |
| --- | --- | --- |
| `--h-input-radius` | `--h-radius-md` | Corner radius |

The box matches `input`: `border-control` border, `background` fill,
`danger` border when invalid, focus ring `ring` on the box. The buttons
are `muted-foreground` icons that turn `foreground` on a `muted` hover.
Digits are tabular, so a value doesn't shift as it changes.

## States

default, hover, focus-visible, filled, empty with a placeholder,
disabled, readonly, invalid; three sizes; at `min` and at `max` (that
button disabled); formatted as currency and as a percent.

## Keyboard

| Key | Action |
| --- | --- |
| `ArrowUp`, `ArrowDown` | One step up or down |
| `PageUp`, `PageDown` | Ten steps up or down |
| `Home`, `End` | To `min` or `max`, when set |
| `Enter` | Commits the typed text: parsed, clamped and formatted |

Typing accepts only characters that can form a number in the locale.
The mouse wheel doesn't change the value, so a page scrolled over a
focused field keeps it.

## Accessibility

- The `input` has role `spinbutton`, with `aria-valuenow`,
  `aria-valuemin` and `aria-valuemax`. A screen reader announces it in
  its own language: the field sets no `aria-roledescription` unless the
  caller does.
- The component renders no label. Pair it with `label` by `id`, or let
  `form` wire it: inside `form`'s `FormField` the field's label,
  description and `invalid` apply.
- The buttons stay out of the tab order, since the arrow keys do the
  same; each is named by `decreaseLabel` or `increaseLabel` and is
  disabled at its limit.
- The focus ring is drawn on the wrapper when the `input` has focus.

## Do

```vue
<NumberInput
  v-model="price"
  :min="0"
  :step="0.01"
  :format-options="{ style: 'currency', currency: 'EUR' }"
  aria-label="Price"
/>
```

## Do not

```vue
<!-- A currency sign typed into the placeholder: formatOptions shows it with the value. -->
<NumberInput v-model="price" placeholder="€" />
```
