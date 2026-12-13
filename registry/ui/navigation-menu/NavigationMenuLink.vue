<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { NavigationMenuLink } from 'reka-ui'
import { cloneVNode, inject, type FunctionalComponent } from 'vue'
import { cn } from '@/lib/utils/utils'
import { navigationMenuControlClasses, navigationMenuPanelKey } from './navigation-menu.variants'

interface NavigationMenuLinkProps {
  /** The page's address. Ignored with `asChild`: the child's link applies. */
  href?: string
  /** The current page: sets `aria-current="page"`. */
  active?: boolean
  /** Renders the child, such as a `RouterLink`, as the link. */
  asChild?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<NavigationMenuLinkProps>(), {
  href: undefined,
  class: undefined,
})
const emit = defineEmits<{
  /** A person follows the link; `preventDefault()` keeps its panel open. */
  select: [event: CustomEvent]
}>()
const inPanel = inject(navigationMenuPanelKey, false)

// Never passed to an asChild child: a RouterLink applies fallthrough attributes after its own
// href, so ours, even undefined, would replace the route's address.
const link = () => (props.href === undefined || props.asChild ? {} : { href: props.href })

// Reka binds aria-current even when the link isn't active, and an unset attribute still replaces
// what a RouterLink computes; only the attributes that hold a value reach the child.
const SetAttrs: FunctionalComponent = (_, { attrs, slots }) => {
  const child = slots.default?.()[0]
  if (!child) return null
  const set = Object.fromEntries(Object.entries(attrs).filter(([, value]) => value !== undefined))
  return cloneVNode(child, set, true)
}
SetAttrs.inheritAttrs = false
</script>

<template>
  <NavigationMenuLink
    :active="props.active"
    :as-child="props.asChild"
    v-bind="link()"
    data-slot="navigation-menu-link"
    :class="
      cn(
        inPanel
          ? [
              'flex flex-col items-start gap-0.5 rounded-sm p-2 text-sm text-foreground outline-hidden',
              'transition-colors duration-fast hover:bg-muted',
              'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-surface-raised',
            ]
          : navigationMenuControlClasses,
        'data-active:bg-muted data-active:font-medium data-active:text-foreground',
        props.class,
      )
    "
    @select="emit('select', $event)"
  >
    <SetAttrs v-if="props.asChild"><slot /></SetAttrs>
    <slot v-else />
  </NavigationMenuLink>
</template>
