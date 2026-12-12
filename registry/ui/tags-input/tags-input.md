# Tags Input

Field that collects short text values as removable tags; choose it for
labels, keywords or email addresses typed freely. Use checkboxes when
the values must come from a short known list.

## Usage

```vue
<Label for="topics">Topics</Label>
<TagsInput id="topics" v-model="topics" placeholder="Add a topic" />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string[]` | `[]` | `v-model` |
| `size` | `sm \| md \| lg` | `md` | |
| `invalid` | `boolean` | `false` | Sets `aria-invalid` and the danger border |
| `disabled` | `boolean` | `false` | |
| `max` | `number` | none | No more tags than this; a further one is refused |
| `removeLabel` | `string` | `Remove` | Accessible name of each tag's remove button, followed by the tag's text |
| `class` | `string` | none | Applied to the wrapper |

Native attributes (`placeholder`, `id`, `aria-*`) fall through to the
text `input`, not the wrapper. `name` submits each tag as its own value
under that name. `required` asks for at least one tag, not for typed
text; `readonly` locks the tags too, shown as on `input` with a muted
box and no remove buttons.

## Slots

None.

## Events

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `string[]` | A tag is added or removed |
| `invalid` | `string` | A tag is refused: it is already there, or `max` is reached |

A tag added or removed fires `input` and `change` on the text field, as
a native field's edit does; a change from the page doesn't.

## Tokens

| Token | Falls back to | Controls |
| --- | --- | --- |
| `--h-input-radius` | `--h-radius-md` | Corner radius |

The box matches `input`: `border-control` border, `background` fill,
`danger` border when invalid, and after a refused tag until the text
changes or a tag is added or removed, focus ring `ring` on the box. Tags are
`muted` with `foreground` text; the tag chosen with the arrow keys has
a `ring` outline. The box grows in height as tags wrap.

## States

default, hover, focus-visible, empty with a placeholder, with tags,
wrapping onto several lines, a tag chosen by the keyboard, a refused
duplicate, at `max`, disabled, invalid; three sizes.

## Keyboard

| Key | Action |
| --- | --- |
| `Enter`, `,` | Adds the typed text as a tag |
| `Backspace` | In an empty field, chooses the last tag; again, removes it |
| `Delete` | Removes the chosen tag |
| `ArrowLeft`, `ArrowRight` | In an empty field, move between tags (reversed in right-to-left text) |

Pasted text splits on commas and line breaks into several tags. Leaving the field adds
what was typed; blank text adds nothing. A press on a tag's remove
button or the box keeps focus, and the typed text, in the field.

## Accessibility

- The component renders no label. Pair it with `label` by `id`, or let
  `form` wire it: inside `form`'s `FormField` the field's label,
  description and `invalid` apply to the text input.
- Each remove button is named `removeLabel` then the tag's text
  ("Remove design"). The buttons stay out of the tab order: the keys
  above remove tags from the field.
- The field follows the page's reading direction and writes no `dir`
  of its own.
- The focus ring is drawn on the wrapper while the text input has focus.

## Do

```vue
<TagsInput
  v-model="recipients"
  :max="10"
  placeholder="Add an email address"
  aria-describedby="recipients-hint"
  @invalid="warn"
/>
```

## Do not

```vue
<!-- Fixed choices typed as free text: misspellings become values; use checkboxes. -->
<TagsInput v-model="countries" placeholder="Type a country" />
```
