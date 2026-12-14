import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  type Column,
  type RowData,
  type ColumnDef,
  type Table,
} from '@tanstack/vue-table'
import type { ComputedRef, InjectionKey } from 'vue'

/** What a column may add through `meta`. */
export interface DataTableColumnMeta {
  /** Names the column in `DataTableViewOptions` when its `header` isn't a string. */
  label?: string
  /** Added to the column's head and cells, such as `text-end tabular-nums`. */
  class?: string
}

// Only the features the table uses, so a copied item bundles nothing else.
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  rowSelectionFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnMeta: metaHelper<DataTableColumnMeta>(),
})

export type DataTableFeatures = typeof dataTableFeatures

/** A column of a `DataTable`: a TanStack Table column definition for its features. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each column has its own value type
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>

/** A TanStack column of a `DataTable`, as `DataTableColumnHeader` takes it. */
export type DataTableColumnApi<TData extends RowData> = Column<DataTableFeatures, TData, unknown>

/** The sorted column, or none: `[{ id, desc }]` or `[]`. */
export type DataTableSorting = { id: string; desc: boolean }[]

export interface DataTableContext {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- parts don't know the row type
  table: Table<DataTableFeatures, any>
  /** The page shown, from 1, within the page count. */
  page: ComputedRef<number>
  /** Rows in all pages: `total` with `manual`, else the data's length. */
  total: ComputedRef<number>
  pageSize: ComputedRef<number>
  setPage: (page: number) => void
}

export const dataTableKey: InjectionKey<DataTableContext> = Symbol('data-table')
