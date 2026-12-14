<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { inject } from 'vue'
import { Pagination } from '@/components/ui/pagination'
import { dataTableKey } from './data-table'

interface DataTablePaginationProps {
  /** The landmark's accessible name. */
  navLabel?: string
  previousLabel?: string
  nextLabel?: string
  /** Each page button's accessible name; every `{page}` becomes its number. */
  pageLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HDataTablePagination' })

const props = withDefaults(defineProps<DataTablePaginationProps>(), {
  navLabel: 'Pagination',
  previousLabel: 'Previous page',
  nextLabel: 'Next page',
  pageLabel: 'Page {page}',
  class: undefined,
})
const context = inject(dataTableKey, undefined)
if (!context) throw new Error('DataTablePagination must be inside a DataTable')
</script>

<template>
  <Pagination
    :page="context.page.value"
    :total="context.total.value"
    :page-size="context.pageSize.value"
    :nav-label="props.navLabel"
    :previous-label="props.previousLabel"
    :next-label="props.nextLabel"
    :page-label="props.pageLabel"
    :class="props.class"
    @update:page="context.setPage"
  />
</template>
