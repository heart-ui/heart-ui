<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  injectContextMenuRootContext,
  ContextMenuSubTrigger as RekaContextMenuSubTrigger,
} from 'reka-ui'
import { computed } from 'vue'
import { dropdownMenuItemVariants } from '@/components/ui/dropdown-menu/dropdown-menu.variants'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'

interface ContextMenuSubTriggerProps {
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<ContextMenuSubTriggerProps>(), { class: undefined })
// The chevron points where the submenu opens. Reka's direction also drives its arrow keys, so the
// two agree; a CSS direction selector would break in production builds.
const root = injectContextMenuRootContext()
const chevron = computed(() => (root.dir.value === 'rtl' ? 'chevron-left' : 'chevron-right'))
</script>

<template>
  <RekaContextMenuSubTrigger
    :disabled="props.disabled"
    :class="cn(dropdownMenuItemVariants(), 'state-open:bg-muted', props.class)"
  >
    <slot />
    <Icon
      :name="chevron"
      class="ms-auto size-4 text-muted-foreground in-data-disabled:text-disabled-foreground"
    />
  </RekaContextMenuSubTrigger>
</template>
