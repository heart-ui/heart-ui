<script setup lang="ts" generic="TData extends RowData">
import type { RowData } from '@tanstack/vue-table'
import type { ClassValue } from 'clsx'
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import type { DataTableColumnApi } from './data-table'

interface DataTableColumnHeaderProps {
  /** The TanStack column it heads. */
  column: DataTableColumnApi<TData>
  /** The column's name. */
  title: string
  class?: ClassValue
}

defineOptions({ name: 'HDataTableColumnHeader' })

const props = withDefaults(defineProps<DataTableColumnHeaderProps>(), { class: undefined })

const direction = computed(() => props.column.getIsSorted())
const icon = computed(() =>
  direction.value === 'asc' ? 'arrow-up' : direction.value === 'desc' ? 'arrow-down' : 'arrow-sort',
)
</script>

<template>
  <!-- The sort state is on the header cell's aria-sort; the button is named by the title alone.
       Its padding hangs into the cell's, so the title lines up with the column's values. -->
  <Button
    v-if="props.column.getCanSort()"
    variant="ghost"
    size="sm"
    data-slot="data-table-column-header"
    :class="cn('-mx-control-px-sm text-inherit max-md:h-control-md', props.class)"
    @click="props.column.toggleSorting(undefined, false)"
  >
    {{ props.title }}
    <Icon
      :name="icon"
      aria-hidden="true"
      :class="cn('size-4', !direction && 'text-muted-foreground')"
    />
  </Button>
  <span v-else data-slot="data-table-column-header" :class="cn(props.class)">{{
    props.title
  }}</span>
</template>
