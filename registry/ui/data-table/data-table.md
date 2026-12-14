# Data Table

Rows of records that people sort, select, page through and choose columns
for, built on `table` with TanStack Table. Use `table` when the rows are
only read, and `data-table` once people need any of those four.

## Usage

```vue
<DataTable
  v-model:selected="selected"
  :data="invoices"
  :columns="columns"
  :page-size="20"
  selectable
>
  <template #caption>Invoices</template>
  <template #header>
    <DataTableToolbar>
      <DataTableViewOptions />
    </DataTableToolbar>
  </template>
  <template #footer>
    <DataTablePagination />
  </template>
  <template #empty>No invoices match.</template>
</DataTable>
```

`columns` are TanStack Table column definitions, typed for the table's
features with `DataTableColumn`:

```ts
import type { DataTableColumn } from '@/components/ui/data-table'

const columns: DataTableColumn<Invoice>[] = [
  { accessorKey: 'number', header: 'Invoice' },
  { accessorKey: 'customer', header: 'Customer' },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ getValue }) => formatAmount(getValue<number>()),
    meta: { class: 'text-end tabular-nums' },
  },
]
```

A string `header` becomes a `DataTableColumnHeader` with that title, which
sorts the column. A function `header` or `cell` renders what it returns
(`h()` or a string). `meta.label` names the column in
`DataTableViewOptions` when its `header` isn't a string; `meta.class` is
added to the column's head and cells. `enableSorting: false` and
`enableHiding: false` turn sorting and hiding off for one column.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `DataTable` | `data` | `TData[]` | none | The rows; required. With `manual`, the current page, already sorted |
| `DataTable` | `columns` | `DataTableColumn<TData>[]` | none | The columns, in order; required |
| `DataTable` | `rowKey` | `(row: TData) => string \| number` | none | Each row's key, kept in `selected`. Unset, the row's `id` field. Only a string or a finite number is a key; a row without one can't be selected |
| `DataTable` | `manual` | `boolean` | `false` | The caller sorts and pages: `data` is shown as given, and `sorting` and `page` only report what people ask for |
| `DataTable` | `total` | `number` | none | With `manual`, how many rows all pages hold; sets the page count |
| `DataTable` | `pageSize` | `number` | none | Rows per page. Unset, every row is on one page |
| `DataTable` | `selectable` | `boolean` | `false` | Adds a first column of checkboxes: one per row, and one in the header for the rows on the page |
| `DataTable` | `size` | `sm \| md \| lg` | `md` | Row density, as `table`'s `size` |
| `DataTable` | `selected` | `(string \| number)[]` | `[]` | The selected rows' keys; `v-model:selected`. Keys of rows not on the page, or no longer in `data`, are kept |
| `DataTable` | `sorting` | `DataTableSorting` | `[]` | The sorted column, `[{ id, desc }]`, or `[]`; `v-model:sorting` |
| `DataTable` | `page` | `number` | `1` | The current page, from `1`; `v-model:page`. A page past the last is shown as the last, without emitting |
| `DataTable` | `columnVisibility` | `Record<string, boolean>` | `{}` | Hidden columns, by id, set to `false`; `v-model:column-visibility` |
| `DataTable` | `selectAllLabel` | `string` | `Select all rows on this page` | The header checkbox's accessible name |
| `DataTable` | `selectRowLabel` | `string` | `Select row` | Each row checkbox's accessible name, followed by the row's header cell |
| `DataTableColumnHeader` | `column` | `DataTableColumnApi<TData>` | none | The TanStack column it heads; required |
| `DataTableColumnHeader` | `title` | `string` | none | The column's name; required |
| `DataTablePagination` | `navLabel` | `string` | `Pagination` | As `pagination`'s |
| `DataTablePagination` | `previousLabel` | `string` | `Previous page` | As `pagination`'s |
| `DataTablePagination` | `nextLabel` | `string` | `Next page` | As `pagination`'s |
| `DataTablePagination` | `pageLabel` | `string` | `Page {page}` | As `pagination`'s |
| `DataTableViewOptions` | `triggerLabel` | `string` | `Columns` | The menu button's visible text |

Every part takes `class`, merged last. `DataTable` renders a `div` around
its `header` slot, the `table` and its `footer` slot, and puts `class` and
other attributes on that `div`. `DataTableToolbar` renders a `div`,
`DataTableColumnHeader` a `button` (a `span` when the column doesn't sort),
`DataTablePagination` a `pagination` and `DataTableViewOptions` the menu's
`button`. The parts read the table from `DataTable`, so they go in its
`header` and `footer` slots, or in a column's `header`.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `DataTable` | `caption` | The table's name, in its `caption` |
| `DataTable` | `header` | Above the table: a `DataTableToolbar`, a `table-toolbar` |
| `DataTable` | `footer` | Below the table: a `DataTablePagination` |
| `DataTable` | `empty` | Shown across the body while there are no rows |
| `DataTableToolbar` | `default` | Controls for the table: a search field, `DataTableViewOptions` |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `DataTable` | `update:selected` | `(string \| number)[]` | A checkbox selects or clears rows |
| `DataTable` | `update:sorting` | `DataTableSorting` | A column header changes the sort |
| `DataTable` | `update:page` | `number` | Pagination changes the page, or a new sort moves it back to `1` |
| `DataTable` | `update:columnVisibility` | `Record<string, boolean>` | `DataTableViewOptions` shows or hides a column |

## Tokens

None of its own. The table is `table`'s; a selected row is filled with
`muted-hover`, a step past the `muted` of neutral badges and hovers.
Column headers that sort are `ghost` buttons at `sm` height (`control-md`
below 768 px), with an arrow showing the direction; the title lines up
with the column's values. The view options button is an `outline` button
at `md` height. On a selected row a `secondary` button's hover and a
`ghost` button's press match the fill, and cell text stays
`foreground` or `muted-foreground`: `subtle-foreground` falls below AA
there.

## States

At rest; sorted ascending and descending; rows selected, some and all of
the page (the header checkbox mixed, then checked); a hidden column; the
view options menu open; several pages, on the first and last; 1,000 rows
on the client; `manual` with a `total`; no rows (the `empty` slot);
`sm`, `md` and `lg`; light and dark; 375 px; RTL.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves through the header's controls, the column headers that sort, the checkboxes, the controls in cells, then the footer's |
| `Enter` / `Space` | On a column header, sorts ascending, then descending, then not at all; on a checkbox, toggles it |
| `Enter` / `Space` / `ArrowDown` | On the view options button, opens the menu; in it, `Space` or `Enter` shows or hides a column and arrow keys move |
| `Escape` | Closes the view options menu, focus back on its button |

## Accessibility

- Name the table with the `caption` slot; give it `class="sr-only"` content
  when a heading above already names it, as `table` advises.
- A column that sorts has a `button` in its header cell, named by its
  title. The header cell of the sorted column has `aria-sort`
  (`ascending` or `descending`); the arrow is hidden from screen readers.
- The first column after the checkboxes is the row's header
  (`th scope="row"`). Each row checkbox is named by `selectRowLabel` and
  that cell, as "Select row 1042".
- The header checkbox is mixed while some rows of the page are selected,
  and selects the page's rows when pressed; it is disabled while no row on
  the page can be selected.
- Sorting moves to page `1`, since the rows on the page change.
- The view options menu lists the columns that hide as checkbox items, each
  checked while its column shows. The last column shown can't be hidden.
- A selected row is filled, and its checkbox says so; colour is not the
  only cue.
- Show the count of selected rows with `table-toolbar` bound to the same
  `selected`.

## Do

```vue
<DataTable v-model:selected="selected" :data="customers" :columns="columns" selectable>
  <template #caption><span class="sr-only">Customers</span></template>
  <template #header>
    <TableToolbar v-model:selected="selected">
      <span class="text-muted-foreground">{{ customers.length }} customers</span>
      <template #actions="{ selected: keys }">
        <Button @click="exportCustomers(keys)">Export</Button>
      </template>
    </TableToolbar>
  </template>
</DataTable>
```

## Do not

```vue
<!-- Sorting the page in the client while the server pages the rows: only the page's rows reorder. -->
<DataTable :data="pageOfOrders" :columns="columns" :page-size="25" />
```
