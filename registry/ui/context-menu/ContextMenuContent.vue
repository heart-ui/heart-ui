<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ContextMenuContent as RekaContextMenuContent, ContextMenuPortal } from 'reka-ui'
import { dropdownMenuContentClasses } from '@/components/ui/dropdown-menu/dropdown-menu.variants'
import { cn } from '@/lib/utils/utils'

interface ContextMenuContentProps {
  class?: ClassValue
}

// The root is the portal, so attributes go to the content element by hand. The height is capped
// at the room Reka measures on screen, and the list scrolls; a caller's style comes after it.
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ContextMenuContentProps>(), { class: undefined })
const style = { maxHeight: 'var(--reka-context-menu-content-available-height)' }
</script>

<template>
  <ContextMenuPortal>
    <RekaContextMenuContent
      :style="style"
      v-bind="$attrs"
      :class="cn(dropdownMenuContentClasses, props.class)"
    >
      <slot />
    </RekaContextMenuContent>
  </ContextMenuPortal>
</template>
