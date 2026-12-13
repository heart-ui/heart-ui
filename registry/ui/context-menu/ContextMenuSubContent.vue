<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ContextMenuPortal, ContextMenuSubContent as RekaContextMenuSubContent } from 'reka-ui'
import { dropdownMenuContentClasses } from '@/components/ui/dropdown-menu/dropdown-menu.variants'
import { cn } from '@/lib/utils/utils'

interface ContextMenuSubContentProps {
  class?: ClassValue
}

// The root is the portal, so attributes go to the content element by hand; they come after the
// default side offset, so a caller's wins. The height is capped at the room Reka measures beside
// the trigger, and the list scrolls.
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ContextMenuSubContentProps>(), { class: undefined })
const style = { maxHeight: 'var(--reka-context-menu-content-available-height)' }
</script>

<template>
  <ContextMenuPortal>
    <RekaContextMenuSubContent
      :side-offset="4"
      :style="style"
      v-bind="$attrs"
      :class="cn(dropdownMenuContentClasses, props.class)"
    >
      <slot />
    </RekaContextMenuSubContent>
  </ContextMenuPortal>
</template>
