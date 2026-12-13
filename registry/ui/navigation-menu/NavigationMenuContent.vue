<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { NavigationMenuContent } from 'reka-ui'
import { provide } from 'vue'
import { cn } from '@/lib/utils/utils'
import { navigationMenuPanelKey } from './navigation-menu.variants'

interface NavigationMenuContentProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<NavigationMenuContentProps>(), { class: undefined })
provide(navigationMenuPanelKey, true)
</script>

<template>
  <NavigationMenuContent
    data-slot="navigation-menu-content"
    :class="
      cn(
        'flex w-72 flex-col gap-0.5 rounded-md border border-border bg-surface-raised p-1 text-foreground shadow-md',
        // Only the viewport fades out: a panel giving way to another leaves at once, or the two
        // would stack in the viewport while it faded.
        'state-open:animate-fade-in',
        props.class,
      )
    "
  >
    <slot />
  </NavigationMenuContent>
</template>
