---
'heart-ui': minor
---

Add the `data-table` component on `table` and TanStack Table 9 (`@tanstack/vue-table`): `DataTable` takes `data` and `columns` (`DataTableColumn`), sorts by a column (`v-model:sorting`, with `aria-sort` on the sorted header), selects rows with checkboxes (`selectable`, `v-model:selected` holding each row's key from `rowKey` or its `id`, a string or finite number; a row without one can't be selected, so `table-toolbar` binds to the same list), pages them (`pageSize`, `v-model:page`) and hides columns (`v-model:column-visibility`). `manual` leaves sorting and paging to a server, with `total` for the page count. Parts: `DataTableToolbar`, `DataTableColumnHeader`, `DataTablePagination` and `DataTableViewOptions` (P3-14).

The `icon` item gains `arrow-up`, `arrow-down`, `arrow-sort` and `options` and moves to 0.5.0.
