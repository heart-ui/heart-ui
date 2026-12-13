<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { NavigationMenuTrigger } from 'reka-ui'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import { navigationMenuControlClasses } from './navigation-menu.variants'

interface NavigationMenuTriggerProps {
  /** The trigger can't be pressed or opened, and arrow keys skip it. */
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<NavigationMenuTriggerProps>(), { class: undefined })
</script>

<template>
  <NavigationMenuTrigger
    :disabled="props.disabled"
    data-slot="navigation-menu-trigger"
    :class="cn('group', navigationMenuControlClasses, props.class)"
  >
    <slot />
    <Icon
      name="chevron-down"
      class="size-4 transition-transform duration-fast group-state-open:rotate-180"
    />
  </NavigationMenuTrigger>
</template>
