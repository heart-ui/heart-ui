# Slider

A control for choosing a number, or a range between two numbers, by
dragging a thumb along a track or with the arrow keys. Use it where an
approximate value is fine (volume, a price range). Use `input` with
`type="number"` when people need to type an exact value.

## Usage

```vue
<Slider v-model="volume" aria-label="Volume" />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `number \| [number, number]` | none | A number for one thumb; a pair for a range with two thumbs. Without it, one thumb starts at `min` |
| `min` | `number` | `0` | |
| `max` | `number` | `100` | |
| `step` | `number` | `1` | Every value snaps to `min` plus a multiple of `step` |
| `orientation` | `'horizontal' \| 'vertical'` | `horizontal` | A vertical slider is `h-40` tall unless `class` sets a height |
| `disabled` | `boolean` | `false` | |
| `name` | `string` | none | Submits each value under this name in its form: one field, or two for a range |
| `startLabel` | `string` | `Minimum` | A range's first thumb |
| `endLabel` | `string` | `Maximum` | A range's second thumb |
| `class` | `string` | none | Merged last on the root |

Other attributes fall through to the root, except the names:
`aria-label`, `aria-labelledby` and `aria-describedby` go to the thumb of a
single slider. A range's root becomes a `group` that carries them, and
its thumbs take `startLabel` and `endLabel`.

## Slots

None.

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `update:modelValue` | `number \| [number, number]` | Every change, while dragging too |
| `commit` | `number \| [number, number]` | When a change ends: the pointer is released, or a key changed the value. Use it for work too costly to run on every step |

## Tokens

None of its own. The track is `muted-hover`, the filled part `primary`, the
thumb `background` with a `primary` border, and the focus ring `ring`.

## States

single and range; horizontal and vertical; disabled; at `min`, at `max`
and between; left to right and right to left.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves focus to the next thumb |
| `ArrowRight`, `ArrowUp` | One `step` up (`ArrowRight` goes down in right-to-left text) |
| `ArrowLeft`, `ArrowDown` | One `step` down (`ArrowLeft` goes up in right-to-left text) |
| `PageUp`, `PageDown`, `Shift` + arrow | Ten steps |
| `Home`, `End` | To `min` or `max` |

## Accessibility

- Each thumb has `role="slider"` with `aria-valuenow`, `aria-valuemin`,
  `aria-valuemax` and `aria-orientation`.
- Name a single slider with `aria-label`, or `aria-labelledby` pointing at
  a visible label. A range's two thumbs take `startLabel` and `endLabel`,
  inside a `group` named by those attributes.
- A disabled slider's thumbs leave the tab order.
- The slider follows the page's reading direction (the `dir` of an
  ancestor) and writes no `dir` of its own: in right-to-left text the
  track fills from the right.

## Do

```vue
<div class="flex flex-col gap-gap-sm">
  <span id="price-label">Price</span>
  <Slider v-model="price" :max="500" :step="10" aria-labelledby="price-label" />
</div>
```

## Do not

```vue
<!-- An unnamed slider: screen readers hear only "slider, 40". -->
<Slider v-model="volume" />
```
