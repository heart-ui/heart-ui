<script setup lang="ts">
import {
  ContextMenuTrigger as RekaContextMenuTrigger,
  type ContextMenuTriggerProps,
  injectContextMenuRootContext,
} from 'reka-ui'
import { inject, watchEffect } from 'vue'
import { triggerElementKey } from './ContextMenu.vue'

// No styles of its own: the trigger is the caller's area, so `class` falls through. A `div`, since
// it wraps block content.
const props = withDefaults(defineProps<ContextMenuTriggerProps>(), { as: 'div' })

// Reka records the trigger's element on mount; the menu reads its direction from it.
const root = injectContextMenuRootContext()
const triggerElement = inject(triggerElementKey, undefined)
watchEffect(() => {
  if (triggerElement) triggerElement.value = root.triggerElement.value
})
</script>

<template>
  <RekaContextMenuTrigger v-bind="props">
    <slot />
  </RekaContextMenuTrigger>
</template>
