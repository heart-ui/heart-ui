<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { injectNavigationMenuContext, NavigationMenuList } from 'reka-ui'
import { cn } from '@/lib/utils/utils'

interface NavigationMenuListProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<NavigationMenuListProps>(), { class: undefined })
const menu = injectNavigationMenuContext()

// Reka steps between top-level items in source order whatever the direction, so on a
// right-to-left page ArrowLeft, the next item, is handled here before Reka sees it.
function step(event: KeyboardEvent) {
  if (menu.dir.value !== 'rtl') return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  const list = event.currentTarget as HTMLElement
  const items = [
    ...list.querySelectorAll<HTMLElement>(
      ':scope > [data-menu-item] > [data-reka-collection-item]',
    ),
  ].filter((item) => !item.hasAttribute('disabled'))
  const index = items.indexOf(event.target as HTMLElement)
  if (index === -1) return
  event.preventDefault()
  event.stopPropagation()
  items[index + (event.key === 'ArrowLeft' ? 1 : -1)]?.focus()
}
</script>

<template>
  <NavigationMenuList
    data-slot="navigation-menu-list"
    :class="cn('flex flex-wrap items-center gap-1', props.class)"
    @keydown.capture="step"
  >
    <slot />
  </NavigationMenuList>
</template>
