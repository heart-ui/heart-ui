<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  ContextMenuItemIndicator,
  ContextMenuCheckboxItem as RekaContextMenuCheckboxItem,
} from 'reka-ui'
import { dropdownMenuItemVariants } from '@/components/ui/dropdown-menu/dropdown-menu.variants'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'

interface ContextMenuCheckboxItemProps {
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<ContextMenuCheckboxItemProps>(), { class: undefined })
const model = defineModel<boolean>({ default: false })
const emit = defineEmits<{ select: [event: Event] }>()
</script>

<template>
  <RekaContextMenuCheckboxItem
    v-model="model"
    :disabled="props.disabled"
    :class="cn(dropdownMenuItemVariants(), props.class)"
    @select="emit('select', $event)"
  >
    <ContextMenuItemIndicator
      aria-hidden="true"
      class="absolute start-2 flex size-4 items-center justify-center"
    >
      <Icon name="check" class="size-4" />
    </ContextMenuItemIndicator>
    <slot />
  </RekaContextMenuCheckboxItem>
</template>
