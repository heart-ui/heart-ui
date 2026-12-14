<script setup lang="ts" generic="TData extends RowData">
import {
  FlexRender,
  useTable,
  type RowData,
  type RowSelectionState,
  type Updater,
} from '@tanstack/vue-table'
import type { ClassValue } from 'clsx'
import { computed, provide, useId } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableCellVariants,
} from '@/components/ui/table'
import { cn } from '@/lib/utils/utils'
import DataTableColumnHeader from './DataTableColumnHeader.vue'
import {
  dataTableFeatures,
  dataTableKey,
  type DataTableColumn,
  type DataTableContext,
  type DataTableSorting,
} from './data-table'

type Key = string | number

interface DataTableProps {
  /** The rows. With `manual`, the current page, already sorted. */
  data: TData[]
  /** The columns, in order. */
  columns: DataTableColumn<TData>[]
  /** Each row's key, kept in `selected`. Unset, the row's `id` field. */
  rowKey?: (row: TData) => Key
  /** The caller sorts and pages: `data` is shown as given. */
  manual?: boolean
  /** With `manual`, how many rows all pages hold. */
  total?: number
  /** Rows per page. Unset, every row is on one page. */
  pageSize?: number
  /** Adds a first column of checkboxes. */
  selectable?: boolean
  /** Row density, as `table`'s `size`. */
  size?: NonNullable<TableCellVariants['size']>
  /** The header checkbox's accessible name. */
  selectAllLabel?: string
  /** Each row checkbox's accessible name, followed by the row's header cell. */
  selectRowLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HDataTable' })

const props = withDefaults(defineProps<DataTableProps>(), {
  rowKey: undefined,
  total: undefined,
  pageSize: undefined,
  size: 'md',
  selectAllLabel: 'Select all rows on this page',
  selectRowLabel: 'Select row',
  class: undefined,
})
const selected = defineModel<Key[]>('selected', { default: () => [] })
const sorting = defineModel<DataTableSorting>('sorting', { default: () => [] })
const page = defineModel<number>('page', { default: 1 })
const columnVisibility = defineModel<Record<string, boolean>>('columnVisibility', {
  default: () => ({}),
})
defineSlots<{
  caption?(): unknown
  header?(): unknown
  footer?(): unknown
  empty?(): unknown
}>()

// A row with no key can't be selected: an index would name another record on the next page or
// after the data changes.
// Only a string or a finite number is a key: `null` or `NaN` would key every such row alike.
function keyOf(row: TData): Key | undefined {
  const key: unknown = props.rowKey ? props.rowKey(row) : (row as { id?: unknown }).id
  return typeof key === 'string' || (typeof key === 'number' && Number.isFinite(key))
    ? key
    : undefined
}

// TanStack keeps string ids; `selected` keeps the caller's keys, numbers included, so a
// `table-toolbar` bound to the same list sees them as given.
const keysById = computed(() => {
  const map = new Map<string, Key>()
  for (const row of props.data) {
    const key = keyOf(row)
    if (key !== undefined) map.set(String(key), key)
  }
  for (const key of selected.value) map.set(String(key), key)
  return map
})

const total = computed(() =>
  props.manual ? Math.max(0, Math.floor(props.total ?? 0)) : props.data.length,
)
const size = computed(() =>
  props.pageSize && props.pageSize > 0 ? Math.floor(props.pageSize) : Number.MAX_SAFE_INTEGER,
)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / size.value)))
// Brought into range for display without emitting, as `pagination` does.
const current = computed(() => {
  const value = Number.isFinite(page.value) ? Math.round(page.value) : 1
  return Math.min(Math.max(value, 1), pageCount.value)
})

const resolve = <T,>(next: Updater<T>, old: T): T =>
  typeof next === 'function' ? (next as (old: T) => T)(old) : next

const table = useTable({
  features: dataTableFeatures,
  columns: computed(() => props.columns),
  data: computed(() => props.data),
  // Rows with no key get an id no key can spell, for rendering only.
  getRowId: (row: TData, index: number) => {
    const key = keyOf(row)
    return key === undefined ? `\u0000${index}` : String(key)
  },
  enableRowSelection: (row) => keyOf(row.original) !== undefined,
  manualSorting: computed(() => props.manual),
  manualPagination: computed(() => props.manual),
  rowCount: computed(() => (props.manual ? total.value : undefined)),
  autoResetPageIndex: false,
  enableMultiSort: false,
  sortDescFirst: false,
  enableSubRowSelection: false,
  enableRowRangeSelection: false,
  state: computed(() => ({
    sorting: sorting.value,
    rowSelection: Object.fromEntries(selected.value.map((key) => [String(key), true])),
    columnVisibility: columnVisibility.value,
    pagination: { pageIndex: current.value - 1, pageSize: size.value },
  })),
  onSortingChange: (next: Updater<DataTableSorting>) => {
    sorting.value = resolve(next, sorting.value).map(({ id, desc }) => ({ id, desc }))
    // The rows on every page change, so the first page is the one to show.
    if (page.value !== 1) page.value = 1
  },
  onRowSelectionChange: (next: Updater<RowSelectionState>) => {
    const old: RowSelectionState = Object.fromEntries(
      selected.value.map((key) => [String(key), true as const]),
    )
    const ids = Object.keys(resolve(next, old))
    selected.value = ids.map((id) => keysById.value.get(id) ?? id)
  },
  onColumnVisibilityChange: (next: Updater<Record<string, boolean>>) => {
    columnVisibility.value = resolve(next, columnVisibility.value)
  },
})

provide(dataTableKey, {
  // The parts work on columns and pages, never on the row type.
  table: table as unknown as DataTableContext['table'],
  page: current,
  total,
  pageSize: size,
  setPage: (next: number) => {
    page.value = next
  },
})

const id = useId()
const rowHeaderId = (index: number) => `${id}-row-${index}`
const selectLabelId = `${id}-select`

const rows = computed(() => table.getRowModel().rows)
const span = computed(() => table.getVisibleLeafColumns().length + (props.selectable ? 1 : 0))
const headerGroups = computed(() => table.getHeaderGroups())
const allState = computed(() =>
  table.getIsAllPageRowsSelected()
    ? true
    : table.getIsSomePageRowsSelected()
      ? 'indeterminate'
      : false,
)
const ariaSort = (direction: false | 'asc' | 'desc') =>
  direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined
</script>

<template>
  <div data-slot="data-table" :class="cn('flex w-full min-w-0 flex-col gap-gap-md', props.class)">
    <slot name="header" />
    <span v-if="props.selectable" :id="selectLabelId" hidden>{{ props.selectRowLabel }}</span>
    <Table :size="props.size">
      <TableCaption v-if="$slots.caption"><slot name="caption" /></TableCaption>
      <TableHeader>
        <TableRow v-for="(group, depth) in headerGroups" :key="group.id">
          <!-- Once, across every header row, so grouped columns don't repeat it. -->
          <TableHead
            v-if="props.selectable && depth === 0"
            :rowspan="headerGroups.length > 1 ? headerGroups.length : undefined"
            class="w-px"
          >
            <Checkbox
              :model-value="allState"
              :disabled="!rows.some((row) => row.getCanSelect())"
              :aria-label="props.selectAllLabel"
              @update:model-value="table.toggleAllPageRowsSelected($event === true)"
            />
          </TableHead>
          <TableHead
            v-for="header in group.headers"
            :key="header.id"
            :colspan="header.colSpan > 1 ? header.colSpan : undefined"
            :aria-sort="header.isPlaceholder ? undefined : ariaSort(header.column.getIsSorted())"
            :class="header.column.columnDef.meta?.class"
          >
            <template v-if="!header.isPlaceholder">
              <DataTableColumnHeader
                v-if="typeof header.column.columnDef.header === 'string'"
                :column="header.column"
                :title="header.column.columnDef.header"
              />
              <FlexRender v-else :header="header" />
            </template>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <template v-if="rows.length">
          <TableRow
            v-for="(row, index) in rows"
            :key="row.id"
            :data-state="row.getIsSelected() ? 'selected' : undefined"
            :class="row.getIsSelected() && 'bg-muted-hover'"
          >
            <TableCell v-if="props.selectable">
              <Checkbox
                :model-value="row.getIsSelected()"
                :disabled="!row.getCanSelect()"
                :aria-labelledby="`${selectLabelId} ${rowHeaderId(index)}`"
                @update:model-value="row.toggleSelected($event === true)"
              />
            </TableCell>
            <template v-for="(cell, column) in row.getVisibleCells()" :key="cell.id">
              <TableHead
                v-if="column === 0"
                :id="rowHeaderId(index)"
                scope="row"
                :class="cn('text-foreground', cell.column.columnDef.meta?.class)"
              >
                <FlexRender :cell="cell" />
              </TableHead>
              <TableCell v-else :class="cell.column.columnDef.meta?.class">
                <FlexRender :cell="cell" />
              </TableCell>
            </template>
          </TableRow>
        </template>
        <TableRow v-else>
          <TableCell :colspan="span" class="text-center text-muted-foreground">
            <slot name="empty" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <slot name="footer" />
  </div>
</template>
