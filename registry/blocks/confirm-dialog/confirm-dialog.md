# Confirm dialog

A small alert dialog that asks before an action runs: a title naming the
action, what it changes, Cancel, and a confirm button that waits for the
action and shows its message.

## Use when

An action needs a yes before it runs: a destructive one (delete, remove,
revoke) from a row menu or a page header, or one that signs the user out
or sends something that can't be recalled.

## Avoid when

The action can be undone: run it and offer undo in a `toast`. A choice
with fields to fill: a `dialog` with a `form`. A warning that needs no
answer: an `alert`.

## Data

```ts
interface ConfirmDialogProps {
  /** The question, naming the action and what it acts on: "Delete Website redesign?". */
  title: string
  /** What the action changes and whether it can be undone. */
  description?: string
  /** The confirm button's variant: `danger` for a destructive action. */
  variant?: 'danger' | 'primary' // default 'danger'
  /** Bind as `@confirm`. Awaited; a returned message shows in the dialog and keeps it open. */
  onConfirm?: () => void | string | Promise<void | string>
  confirmLabel?: string // default 'Confirm'
  cancelLabel?: string // default 'Cancel'
  /** Shown in the dialog when `@confirm` rejects, such as on a network failure. */
  confirmErrorLabel?: string // default "Couldn't finish. Try again."
}
// v-model:open: whether the dialog shows; optional.
// Event close: after the dialog has closed and played its exit animation.
// Slot trigger: the control that opens the dialog, such as a Button; optional.
```

## States

- `long`: a long title and description wrap inside the dialog, and a
  long word (a file name, an email) breaks rather than widening it.

While it confirms, the dialog has its own states: the confirm shows
loading while `@confirm` runs and ignores another click; Cancel looks
disabled, and Cancel and Escape wait for it, since the server may already
be acting. A message `@confirm` returns, or `confirmErrorLabel` when it
rejects, shows in a `danger` alert above the buttons and keeps the dialog
open; the next confirm or the next opening clears it. The dialog loads
nothing itself: the list behind it has its own `empty`, `loading` and
`error` states.

## Responsive

The dialog is the `sm` dialog: centred, at most 24 rem wide, and the full
width less the page margin at 375 px. Cancel and the confirm sit on the
trailing side and wrap onto a second line when they don't fit. Both are
the `md` size, so they are `control-md` tall below 768 px.

## Keyboard

| Key | Action |
| --- | --- |
| `Enter`, `Space` | On the focused button, cancels or confirms |
| `Escape` | Cancels, except while the action runs |
| `Tab`, `Shift+Tab` | Move between Cancel and the confirm, inside the dialog |

## Accessibility

The dialog is an `alertdialog`, named by `title` and described by
`description`. Focus starts on Cancel, so a stray Enter never runs the
action, and a click outside the dialog does nothing. Closing returns
focus to the control that opened it, or, when a menu item opened it, to
that menu's button. When the confirmed action removes that control (a
deleted row's menu), move focus in `@close` to a control that is still
there, such as the next row's menu. The message from
`@confirm` is in a `role="alert"` region, read as it appears, while focus
stays on the confirm.

## Built from

`dialog` (its `sm` content, header, description and footer), `button` and
`alert`. Attributes and `class` go to the dialog box.

## Usage

```vue
<ConfirmDialog
  v-model:open="open"
  title="Delete Website redesign?"
  description="This removes the project and its 12 files for everyone. You can't undo this."
  confirm-label="Delete project"
  @confirm="deleteProject"
  @close="focusNextRow"
/>
```

## Do

Name the action and its object in `title` and `confirmLabel` ("Delete
project", not "OK"), and say in `description` whether it can be undone.
Return the server's reason from `@confirm` in the user's words, such as
`'Billing portal has open invoices. Close them, then delete the
project.'`; throw nothing the user would see.

```vue
<ConfirmDialog
  title="Sign out of every device?"
  description="You'll need to sign in again on each of them."
  variant="primary"
  confirm-label="Sign out everywhere"
  @confirm="signOutEverywhere"
>
  <template #trigger><Button variant="outline">Sign out everywhere</Button></template>
</ConfirmDialog>
```

## Do not

Don't put a dialog with a `trigger` inside each row when its action
removes that row: removing the row removes the open dialog with it, so it
never plays its exit animation or emits `close`, and focus is lost. Keep
one dialog outside the list, open it with `v-model:open` from the row's
menu, and move focus in `@close`, as the demo does.

Don't open it from inside another dialog: ask in the same dialog, or close
the first one. Don't ask before an action that can be undone; offer undo
instead.
