<script setup lang="ts">
import { ContextMenuSub as RekaContextMenuSub } from 'reka-ui'

// Undefined until bound, so an unbound submenu stays uncontrolled.
const open = defineModel<boolean | undefined>('open', { default: undefined })
</script>

<template>
  <RekaContextMenuSub v-model:open="open">
    <slot />
  </RekaContextMenuSub>
</template>
