<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { NavigationMenuRoot, NavigationMenuViewport } from 'reka-ui'
import { onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef } from 'vue'
import { cn } from '@/lib/utils/utils'

interface NavigationMenuProps {
  class?: ClassValue
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<NavigationMenuProps>(), { class: undefined })
/** The `value` of the open item; `''` when none is open. */
const model = defineModel<string>({ default: '' })
const attrs = useAttrs()

// Reka writes dir="ltr" on the nav unless told otherwise. Our element writes only a dir the
// caller set; Reka gets the computed direction, read again whenever a dir changes on the page.
const callerDir = () => attrs.dir as string | undefined
const rootElement = useTemplateRef<HTMLElement>('root')
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!rootElement.value) return
  direction.value = getComputedStyle(rootElement.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
onMounted(() => {
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
})
onBeforeUnmount(() => directionObserver?.disconnect())

// Reka places the open panel by this offset from the nav's left edge, kept on screen; only a
// variable it sets on the viewport can carry it, and lint allows no class that reads one. It is
// physical, not logical, because Reka measures it from the left in either direction.
const viewportStyle = { left: 'var(--reka-navigation-menu-viewport-left, 0)' }
</script>

<template>
  <NavigationMenuRoot v-model="model" :dir="direction" as-child>
    <nav
      ref="root"
      v-bind="attrs"
      :dir="callerDir()"
      data-slot="navigation-menu"
      :class="cn('relative', props.class)"
    >
      <slot />
      <NavigationMenuViewport
        align="center"
        data-slot="navigation-menu-viewport"
        class="absolute top-full z-popover mt-1 state-closed:animate-fade-out"
        :style="viewportStyle"
      />
    </nav>
  </NavigationMenuRoot>
</template>
