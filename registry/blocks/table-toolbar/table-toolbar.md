# Table toolbar

The bar above a table that, while rows are selected, says how many and
offers the actions that apply to all of them.

## Use when

Users select rows in a table to act on several records at once: put it at
the top of the `data` region of `list-filters`, directly above the table
whose rows it acts on.

## Avoid when

Search and filters for the list: use `filter-bar`. Actions on the whole
page, such as creating a record: `page-header`. An action on one row: a
trailing menu on the row.

## Data

```ts
/** A selected row's key, as the table identifies it. */
type TableToolbarKey = string | number

interface TableToolbarProps {
  /** Shown and announced while rows are selected; `{count}` becomes their number. Default "{count} selected". */
  selectedLabel?: string
  /** Default "Clear selection". */
  clearLabel?: string
  /** Names the toolbar's group. Default "Table actions". */
  toolbarLabel?: string
}
// v-model:selected (TableToolbarKey[], default []): the selected rows' keys; "Clear selection"
// empties it.
// Slots: default, shown while nothing is selected (a count of rows, view options); actions
// ({ selected }), the bulk actions, shown only while rows are selected.
```

## States

- `long`: a long count label and long action labels wrap onto more lines;
  nothing scrolls sideways.

The toolbar holds no data of its own: the table below it renders `empty`,
`loading` and `error` (the demo shows them through `meta.demoStates`).

While nothing is selected the toolbar shows its default slot. Once rows
are selected it shows the count ("3 selected", announced politely to
screen readers), the `actions` slot and "Clear selection", which empties
`selected`. The count's live region stays mounted while nothing is
selected, so the first count is announced; a count there from the first
render shows at once, server-rendered too. A long count or "Clear
selection" label wraps rather than being cut off. When the selection
empties while focus is on one of those controls (Clear selection, an
action that clears it, or a menu or dialog an action opened), focus moves
to the toolbar itself, which shows the focus ring, and is no longer
focusable once focus leaves it.

## Responsive

- 375 px: the count and the actions wrap onto as many lines as they need;
  every control is at least `control-md` tall. Nothing scrolls sideways.
- 768 and 1280 px: one row: the count, the actions, then "Clear
  selection".

## Built from

`button` for "Clear selection"; the actions come from the `actions` slot,
usually `button`s. The root is a labelled `group`; attributes go to it.

## Usage

```vue
<TableToolbar v-model:selected="selected">
  <span class="text-muted-foreground">48 customers</span>
  <template #actions="{ selected: keys }">
    <Button @click="exportCustomers(keys)">Export</Button>
  </template>
</TableToolbar>
```

## Do

Put it at the top of the `data` region, above a table whose rows have
checkboxes bound to the same `selected` keys, and a header checkbox that
selects the rows on the page. Show it only while the table has rows.
Give an action with a long or translated label room to wrap, as "Clear
selection" does (`class="h-auto min-h-control-md max-w-full py-1"` and a
label with `whitespace-normal`), so it fits at 375 px.

## Do not

Don't put search or filters in the toolbar: they belong in `filter-bar`.
Don't show bulk actions while nothing is selected.
