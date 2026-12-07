# Inline edit row

One field of a record shown as its label and value, with an Edit button
that swaps the row for the field's control, Cancel and Save.

## Use when

One field of a record is changed on its own, in place: in the `default`
region of `settings`, or a record's `summary`, such as a member's name or
email, each saved by itself.

## Avoid when

Several fields change together or depend on each other: group them in a
`form-section` with one save, or use `form-page`. A field that applies at
once with no draft, such as a toggle: a `switch`. A short blocking
decision: a `dialog`.

## Data

```ts
interface InlineEditRowProps {
  /** Names the field: shown above its value and its control, and in the Edit button's name. */
  label: string
  /** Checks a value on blur and on save; returns the message to show, or nothing. */
  validate?: (value: string) => string | undefined | Promise<string | undefined>
  /** Bind as `@save`. Awaited; a returned message shows under the field and keeps the row open. */
  onSave?: (value: string) => void | string | Promise<void | string>
  editLabel?: string // default 'Edit'
  saveLabel?: string // default 'Save'
  cancelLabel?: string // default 'Cancel'
  /** Shown in place of an empty value. */
  emptyLabel?: string // default 'Not set'
  /** Shown under the field when `@save` rejects, such as on a network failure. */
  saveErrorLabel?: string // default "Couldn't save. Try again."
}
// v-model: the saved value (string). v-model:editing: whether the control shows; optional.
// Slot control ({ field }): replaces the default input; bind field on a control that takes v-model,
// such as an email input or a select.
```

## States

- `empty`: a value not set, or only spaces, shows `emptyLabel` in muted
  text, and Edit still opens the field.
- `long`: a long label and value wrap inside the row, and a long word (an
  email) breaks rather than widening the page.

While it edits, the row has its own states: Save shows loading while
`@save` runs and ignores a second submit, and Cancel and Escape wait for
it, since the server may already have the value; a message from
`validate` or from `@save`, or `saveErrorLabel` when `@save` rejects,
shows under the field, keeps the row open and moves focus to the field.
A value that arrives while the row is open and untouched replaces the
draft. The row loads
nothing itself: a page waiting on its record shows skeletons shaped like
the rows, and a record that couldn't load shows an `alert` with a retry in
place of them.

## Responsive

- The label and value take the row's width and wrap; Edit stays on the
  trailing side, and moves under the value when they don't fit.
- While editing, the field takes the full width, with Cancel and Save on
  the trailing side below it. Every button is the `md` size, so it is
  `control-md` tall below 768 px.

Stack rows in one column with a divider between them, `gap-md` of padding
above and below each.

## Keyboard

| Key | Action |
| --- | --- |
| `Enter` | On Edit, opens the row and focuses the control with its text selected. In a text control, saves |
| `Escape` | In the open row, cancels and keeps the saved value. An Escape the control uses (an expanded list, a composition, one it prevented) is left to it |
| `Tab` | Leaves the control, which validates it; it never saves or cancels |

## Accessibility

The label and value are a `dl` term and its description. Edit is named
by its text and the label ("Edit Email"), and described by the value, so a screen reader reads the value again when focus returns
after a save. The open row is an unnamed `form` with the browser's own checks off
(`novalidate`), so it adds no landmark and every message is the row's;
the control is labelled by `label` and reads its message. Focus moves into
the control when the row opens from Edit, and back to Edit when it closes
by save, Cancel, Escape or the caller, only when focus was in the row. A
handled Escape doesn't reach a drawer or dialog around the row.

## Built from

`form` (one field, its label and message), `input` and `button`.
Attributes and `class` go to the root.

## Usage

```vue
<InlineEditRow
  v-model="profile.email"
  label="Email"
  :validate="(value) => (value.includes('@') ? undefined : 'Enter a full email address.')"
  @save="saveEmail"
>
  <template #control="{ field }">
    <Input v-bind="field" type="email" autocomplete="email" />
  </template>
</InlineEditRow>
```

## Do

Return the server's message from `@save` in the user's words, such as
`'That email is already in use.'` for a conflict, so it shows under the
field; throw nothing the user would see. Let each row save itself: the
page's primary action stays in `page-header`.

```vue
<InlineEditRow v-model="profile.email" label="Email" @save="saveEmail">
  <template #control="{ field }">
    <Input v-bind="field" type="email" autocomplete="email" />
  </template>
</InlineEditRow>
```

## Do not

Don't put a whole form's fields in rows that each save: several fields
that belong together need one save in a `form-section`. Don't wrap rows in
your own `form`: each open row is one.
