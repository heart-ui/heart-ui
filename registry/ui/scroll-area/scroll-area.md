# Scroll Area

A box of fixed or capped size whose content scrolls inside it, with thin
scrollbars drawn in the theme's colours instead of the browser's. Use it
for a list, a log or a panel that must not grow the page. A `table`
already scrolls inside its own container; don't wrap one in a scroll area.

## Usage

```vue
<ScrollArea class="h-72" aria-label="Release notes">
  <div class="p-4 pe-gap-md">
    <p v-for="note in notes" :key="note">{{ note }}</p>
  </div>
</ScrollArea>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `orientation` | `'vertical' \| 'horizontal' \| 'both'` | `vertical` | The direction the content scrolls. Content past the other edge is clipped |
| `class` | `string` | none | Merged last on the outer box. Give it a height (`h-*`) or a cap (`max-h-*`); a horizontal area takes its width from its parent |

Other attributes fall through to the scrolling viewport, the element that
takes focus: `aria-label`, `aria-labelledby`, `id`, `data-*`, `style`.

## Slots

| Slot | Notes |
| --- | --- |
| `default` | The content that scrolls |

## Events

None.

## Tokens

None of its own. The scrollbar thumb is `border-control`, a fully rounded
bar along the edge; the focus ring is `ring`.

The bars are drawn over the content's end edge (vertical) and bottom edge
(horizontal), on a transparent track, as is the corner where they meet.
Leave room for them with end or bottom padding (`pe-gap-md`, `pb-gap-md`)
so they never cover text.

## States

vertical, horizontal and both; content that fits and content that
overflows; a height and a cap; left to right and right to left.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves focus to the viewport, only while its content overflows |
| Arrow keys, `Page Up`, `Page Down`, `Home`, `End`, `Space` | Scroll the focused viewport (the browser's own scrolling) |

## Accessibility

- The viewport is a tab stop only while its content overflows in a
  direction it scrolls, so keyboard users can reach content they would
  otherwise only scroll to with a pointer. Content that fits adds no stop,
  and a focused viewport keeps its stop until focus leaves it.
- A caller's `aria-label` or `aria-labelledby` makes the viewport a
  `region` with that name. Name an area that holds more than a few lines,
  so readers hear what they have focused.
- The scrollbars are pointer aids with no role; keyboard and screen
  reader users scroll the viewport itself.
- Content and scrollbars follow the page's reading direction (the `dir`
  of an ancestor); the area writes no `dir` of its own. In right-to-left
  text the vertical bar and the corner sit at the left, the end edge.

## Do

```vue
<ScrollArea orientation="horizontal" aria-label="Team members">
  <ul class="flex w-max gap-gap-sm pb-gap-md">
    <li v-for="member in members" :key="member">{{ member }}</li>
  </ul>
</ScrollArea>
```

## Do not

```vue
<!-- Native overflow has no tab stop for keyboard users and the browser's scrollbars ignore the theme. -->
<div class="h-72 overflow-auto">…</div>
```
