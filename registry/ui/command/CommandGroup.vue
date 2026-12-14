<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ListboxGroup, ListboxGroupLabel } from 'reka-ui'
import { inject, provide, reactive } from 'vue'
import { cn } from '@/lib/utils/utils'
import { commandGroupKey, commandKey } from './Command.vue'

interface CommandGroupProps {
  /** Shown above the items, and names the group. */
  heading?: string
  class?: ClassValue
}

const props = withDefaults(defineProps<CommandGroupProps>(), {
  heading: undefined,
  class: undefined,
})
const shown = reactive(new Set<symbol>())
provide(commandGroupKey, shown)
const context = inject(commandKey)!
</script>

<template>
  <!-- Its items stay mounted while filtered out, so they can show again; the group hides instead.
       Without a heading, Reka's aria-labelledby would name nothing. -->
  <ListboxGroup
    v-bind="props.heading ? {} : { 'aria-labelledby': undefined }"
    :hidden="(context.ready.value && shown.size === 0) || undefined"
    :class="cn('not-first:mt-1', props.class)"
  >
    <ListboxGroupLabel
      v-if="props.heading"
      class="px-control-px-md py-1.5 text-xs font-medium text-muted-foreground"
    >
      {{ props.heading }}
    </ListboxGroupLabel>
    <slot />
  </ListboxGroup>
</template>
