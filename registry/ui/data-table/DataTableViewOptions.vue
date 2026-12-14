<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, inject, useAttrs } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import { dataTableKey } from './data-table'

interface DataTableViewOptionsProps {
  /** The menu button's visible text. */
  triggerLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HDataTableViewOptions', inheritAttrs: false })

const props = withDefaults(defineProps<DataTableViewOptionsProps>(), {
  triggerLabel: 'Columns',
  class: undefined,
})
const context = inject(dataTableKey, undefined)
if (!context) throw new Error('DataTableViewOptions must be inside a DataTable')
const { table } = context

// The menu's root renders no element, so attributes go to the button; never its id, which the
// menu's aria-labelledby names.
const attrs = useAttrs()
const forwarded = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'id'))

// The last shown column stays: without it the rows lose their header and their checkboxes' names.
const columns = computed(() =>
  table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide())
    .map((column) => {
      const { header, meta } = column.columnDef
      return {
        column,
        label: meta?.label ?? (typeof header === 'string' ? header : column.id),
      }
    }),
)
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        v-bind="forwarded()"
        variant="outline"
        data-slot="data-table-view-options"
        :class="cn('ms-auto', props.class)"
      >
        <Icon name="options" aria-hidden="true" class="size-4" />
        {{ props.triggerLabel }}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuCheckboxItem
        v-for="{ column, label } in columns"
        :key="column.id"
        :model-value="column.getIsVisible()"
        :disabled="column.getIsVisible() && table.getVisibleLeafColumns().length === 1"
        @update:model-value="column.toggleVisibility($event)"
      >
        {{ label }}
      </DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
