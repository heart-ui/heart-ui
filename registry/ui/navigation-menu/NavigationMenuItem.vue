<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { NavigationMenuItem } from 'reka-ui'
import { cn } from '@/lib/utils/utils'

interface NavigationMenuItemProps {
  /** Names the item for the menu's `v-model`; a generated id by default. */
  value?: string
  class?: ClassValue
}

const props = withDefaults(defineProps<NavigationMenuItemProps>(), {
  value: undefined,
  class: undefined,
})
</script>

<template>
  <NavigationMenuItem
    :value="props.value"
    data-slot="navigation-menu-item"
    :class="cn('flex', props.class)"
  >
    <slot />
  </NavigationMenuItem>
</template>
