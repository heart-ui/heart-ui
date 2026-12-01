# Page header

The top of a screen: its title, an optional description, and the page's
actions on the trailing side.

## Use when

Every screen needs one, at the top of its layout's `header` region: the
screen's title, what it is for, and the actions that apply to the whole
page.

## Avoid when

A section inside the page needs a heading: use `form-section` or a
`Card`'s title. The trail of parent pages: use `breadcrumb-bar` in the
`header` slot. Actions on one row: put them in a trailing menu on the row.

## Data

```ts
interface PageHeaderAction {
  /** Sent back by `select`; unique among the header's actions. */
  id: string
  label: string
  /** The Button variant: one `primary` per view, `danger` only with a confirm-dialog. */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  disabled?: boolean
  loading?: boolean
}

interface PageHeaderProps {
  title: string
  description?: string
  actions?: PageHeaderAction[]
  /** The menu that holds the other actions below 768 px. Default "More actions". */
  moreLabel?: string
}
// Event: select(id) when an action is chosen, from a button or the menu.
// Slots: header (above the title, such as a breadcrumb-bar), leading (before
// the title, such as an Avatar), footer (below the description, such as badges).
```

## States

- `long`: a long title and description wrap inside the column, and five
  actions wrap onto more lines from 768 px; below it they collapse into
  the menu. Nothing scrolls sideways.

The header loads nothing itself: a page waiting on its record passes the
title it has, or a `Skeleton` in its own `header` region.

## Responsive

- 1280 px and 768 px: the title and description on the leading side, every
  action as a button on the trailing side, in the order given. When the
  title is too long to share the row, the actions wrap below it, still on
  the trailing side. A menu left open closes when the window grows past
  768 px.
- 375 px, up to 767 px: with one or two actions, both stay buttons. Past
  two, the first `primary` action (or else the last) stays a button and the
  others move into a "More actions" menu just before it, in the same order.
  Every control is `control-md` tall, and a label too long for the row
  truncates.

The title is the screen's one `h1`. Its parts sit `gap-sm` apart; the text
and the actions `gap-md`.

## Built from

`button` for the actions and `dropdown-menu` for the menu below 768 px. It
renders a `header` element inside the page's `main`.

## Usage

```vue
<PageHeader
  title="Customers"
  description="People with an account in this workspace."
  :actions="[
    { id: 'export', label: 'Export', variant: 'outline' },
    { id: 'new', label: 'Add customer', variant: 'primary' },
  ]"
  @select="onAction"
/>
```

## Do

Give the page one primary action, last; the rest are `outline` or
`ghost`, and a destructive one is `danger` and opens a confirm-dialog.

```vue
<PageHeader
  title="Ada Lovelace"
  :actions="[
    { id: 'edit', label: 'Edit', variant: 'outline' },
    { id: 'share', label: 'Share', variant: 'outline' },
    { id: 'delete', label: 'Delete', variant: 'danger' },
    { id: 'order', label: 'New order', variant: 'primary' },
  ]"
  @select="onAction"
>
  <template #footer>
    <Badge variant="success">Active</Badge>
  </template>
</PageHeader>
```

## Do not

Don't add a second `h1` or a second page header further down the page; a
section's heading is an `h2` in its own block.
