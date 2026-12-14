<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { inject } from 'vue'
import { cn } from '@/lib/utils/utils'
import { commandKey } from './Command.vue'

interface CommandEmptyProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<CommandEmptyProps>(), { class: undefined })
const context = inject(commandKey)!
</script>

<template>
  <div
    v-if="context.ready.value && context.shown.size === 0"
    data-slot="command-empty"
    :class="cn('py-6 text-center text-sm text-muted-foreground', props.class)"
  >
    <slot />
  </div>
</template>
