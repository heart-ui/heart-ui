<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ContextMenuItemIndicator, ContextMenuRadioItem as RekaContextMenuRadioItem } from 'reka-ui'
import { dropdownMenuItemVariants } from '@/components/ui/dropdown-menu/dropdown-menu.variants'
import { cn } from '@/lib/utils/utils'

interface ContextMenuRadioItemProps {
  value: string
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<ContextMenuRadioItemProps>(), { class: undefined })
const emit = defineEmits<{ select: [event: Event] }>()
</script>

<template>
  <RekaContextMenuRadioItem
    :value="props.value"
    :disabled="props.disabled"
    :class="cn(dropdownMenuItemVariants(), props.class)"
    @select="emit('select', $event)"
  >
    <ContextMenuItemIndicator
      aria-hidden="true"
      class="absolute start-2 flex size-4 items-center justify-center"
    >
      <!-- Drawn by its border, which stays visible when colours are forced. -->
      <span class="size-2 rounded-full border-4 border-current" />
    </ContextMenuItemIndicator>
    <slot />
  </RekaContextMenuRadioItem>
</template>
