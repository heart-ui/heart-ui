<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ContextMenuLabel as RekaContextMenuLabel } from 'reka-ui'
import { inject, onUnmounted } from 'vue'
import { cn } from '@/lib/utils/utils'
import { groupLabelsKey } from './ContextMenuRadioGroup.vue'

interface ContextMenuLabelProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<ContextMenuLabelProps>(), { class: undefined })

// Inside a radio group, the group is named by this label.
const groupLabels = inject(groupLabelsKey, undefined)
if (groupLabels) {
  groupLabels.value++
  onUnmounted(() => groupLabels.value--)
}
</script>

<template>
  <RekaContextMenuLabel
    :class="
      cn('py-1.5 ps-8 pe-control-px-sm text-xs font-medium text-muted-foreground', props.class)
    "
  >
    <slot />
  </RekaContextMenuLabel>
</template>
