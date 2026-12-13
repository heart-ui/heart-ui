<script setup lang="ts" generic="T extends TreeNode">
import type { ClassValue } from 'clsx'
import {
  injectTreeRootContext,
  TreeItem,
  type TreeItemSelectEvent,
  type TreeItemToggleEvent,
} from 'reka-ui'
import { computed } from 'vue'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import type { TreeNode } from './Tree.vue'

interface TreeItemProps {
  /** The item, from the entry's `bind`. */
  value: T
  /** The item's depth, from the entry's `bind`: 1 at the top. */
  level: number
  /** The item can't be chosen or opened, and arrow keys skip it. */
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<TreeItemProps>(), { class: undefined })
const emit = defineEmits<{
  /** Before the item is chosen; `preventDefault()` keeps the choice as it is. */
  select: [event: TreeItemSelectEvent<T>]
  /** Before a branch opens or closes; `preventDefault()` keeps it as it is. */
  toggle: [event: TreeItemToggleEvent<T>]
}>()
defineSlots<{ default(): unknown; leading?(): unknown }>()

const tree = injectTreeRootContext()
const isBranch = computed(() => !!tree.getChildren(props.value))
const closedChevron = computed(() => (tree.dir.value === 'rtl' ? 'chevron-left' : 'chevron-right'))
// The depth is open-ended, so no class can hold it without an arbitrary value.
const indent = computed(() => ({
  paddingInlineStart: `calc(${props.level - 1} * var(--h-gap-lg) + var(--h-control-px-sm))`,
}))
</script>

<template>
  <TreeItem
    v-slot="{ isExpanded, isSelected, isDisabled }"
    :value="props.value"
    :level="props.level"
    :disabled="props.disabled"
    data-slot="tree-item"
    :style="indent"
    :class="
      cn(
        'flex min-h-control-sm cursor-default items-center gap-gap-sm rounded-sm py-1 pe-control-px-sm text-sm outline-hidden select-none',
        'transition-colors duration-fast not-data-disabled:not-data-selected:hover:bg-muted',
        // A disabled row reads as disabled even when chosen; its mark still shows the choice.
        'not-data-disabled:data-selected:bg-primary-subtle not-data-disabled:data-selected:text-primary-subtle-foreground',
        'data-disabled:cursor-not-allowed data-disabled:text-disabled-foreground',
        'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
        props.class,
      )
    "
    @select="emit('select', $event)"
    @toggle="isBranch && emit('toggle', $event)"
  >
    <span
      data-slot="tree-item-chevron"
      aria-hidden="true"
      class="flex size-4 shrink-0 items-center justify-center"
    >
      <Icon v-if="isBranch" :name="isExpanded ? 'chevron-down' : closedChevron" class="size-4" />
    </span>
    <span
      v-if="tree.multiple.value"
      data-slot="tree-item-mark"
      aria-hidden="true"
      :class="
        cn(
          'flex size-4 shrink-0 items-center justify-center rounded-sm border border-border-control bg-background',
          isSelected && 'border-primary bg-primary text-primary-foreground',
          isDisabled && 'opacity-50',
        )
      "
    >
      <Icon v-if="isSelected" name="check-sm" class="size-3" />
    </span>
    <span
      v-if="$slots.leading"
      data-slot="tree-item-leading"
      aria-hidden="true"
      class="flex shrink-0 items-center"
    >
      <slot name="leading" />
    </span>
    <span class="min-w-0 flex-1 wrap-anywhere"><slot /></span>
    <span
      v-if="isSelected && !tree.multiple.value"
      data-slot="tree-item-check"
      aria-hidden="true"
      class="flex shrink-0 items-center"
    >
      <Icon name="check" class="size-4" />
    </span>
  </TreeItem>
</template>
