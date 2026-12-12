<script lang="ts">
import type { InjectionKey, Ref } from 'vue'

/** The trigger's element, which the menu reads its direction from. */
export const triggerElementKey: InjectionKey<Ref<HTMLElement | undefined>> =
  Symbol('context-menu-trigger')
</script>

<script setup lang="ts">
import { ContextMenuRoot, injectConfigProviderContext } from 'reka-ui'
import { onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

interface ContextMenuProps {
  /** `false` keeps the page usable while the menu is open. */
  modal?: boolean
}

defineOptions({ name: 'HContextMenu' })

const props = withDefaults(defineProps<ContextMenuProps>(), { modal: true })
// Undefined until bound, so an unbound menu stays uncontrolled.
const open = defineModel<boolean | undefined>('open', { default: undefined })

// Reka writes dir="ltr" on the content unless told otherwise, and opens submenus by it. The menu
// reads right to left when a ConfigProvider says so, and otherwise follows its trigger's computed
// direction. That is read when the menu opens and whenever a dir changes on the page while it is
// open, so a closed menu (one per table row) watches nothing.
const config = injectConfigProviderContext(null)
const trigger = ref<HTMLElement>()
provide(triggerElementKey, trigger)
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (config?.dir?.value === 'rtl') direction.value = 'rtl'
  else if (trigger.value)
    direction.value = getComputedStyle(trigger.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
function watchDirection(isOpen: boolean | undefined) {
  if (isOpen && !directionObserver) {
    readDirection()
    directionObserver = new MutationObserver(readDirection)
    directionObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
      subtree: true,
    })
  } else if (!isOpen && directionObserver) {
    directionObserver.disconnect()
    directionObserver = undefined
  }
}
watch(open, watchDirection, { flush: 'sync' })
watch([trigger, () => config?.dir?.value], () => directionObserver && readDirection())
onMounted(() => watchDirection(open.value))
onBeforeUnmount(() => watchDirection(false))
</script>

<template>
  <ContextMenuRoot v-model:open="open" :modal="props.modal" :dir="direction">
    <slot />
  </ContextMenuRoot>
</template>
