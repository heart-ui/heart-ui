<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ContextMenuItem as RekaContextMenuItem } from 'reka-ui'
import {
  dropdownMenuItemVariants,
  type DropdownMenuItemVariants,
} from '@/components/ui/dropdown-menu/dropdown-menu.variants'
import { cn } from '@/lib/utils/utils'

interface ContextMenuItemProps {
  variant?: NonNullable<DropdownMenuItemVariants['variant']>
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<ContextMenuItemProps>(), {
  variant: 'default',
  class: undefined,
})
const emit = defineEmits<{ select: [event: Event] }>()
</script>

<template>
  <RekaContextMenuItem
    :disabled="props.disabled"
    :class="cn(dropdownMenuItemVariants({ variant: props.variant }), props.class)"
    @select="emit('select', $event)"
  >
    <span
      v-if="$slots.leading"
      data-slot="leading"
      aria-hidden="true"
      class="absolute start-2 flex size-4 items-center justify-center"
    >
      <slot name="leading" />
    </span>
    <slot />
    <span
      v-if="$slots.trailing"
      data-slot="trailing"
      class="ms-auto ps-gap-md text-xs text-muted-foreground in-data-disabled:text-disabled-foreground"
    >
      <slot name="trailing" />
    </span>
  </RekaContextMenuItem>
</template>
