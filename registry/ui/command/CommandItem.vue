<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { injectListboxRootContext, ListboxItem } from 'reka-ui'
import { computed, inject, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { cn } from '@/lib/utils/utils'
import {
  commandDialogKey,
  commandGroupKey,
  commandKey,
  type CommandSelectEvent,
} from './Command.vue'
import { commandItemVariants } from './command.variants'

interface CommandItemProps {
  /** Unique in the palette; passed back in `select`. */
  value: string
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<CommandItemProps>(), { class: undefined })
const emit = defineEmits<{ select: [event: CommandSelectEvent] }>()
const context = inject(commandKey)!
const group = inject(commandGroupKey, undefined)
const dialog = inject(commandDialogKey, undefined)
const listbox = injectListboxRootContext()
const id = useId()

// A filtered-out item renders nothing, so its text is the one read while it last showed.
const text = ref<string>()
function read() {
  const shown = document.getElementById(id)?.textContent?.trim()
  if (shown !== undefined) text.value = shown
}
onMounted(read)
watch(context.search, read, { flush: 'sync' })
const matches = computed(() => text.value === undefined || context.matches(text.value))

const token = Symbol('command-item')
function show(on: boolean) {
  for (const set of group ? [context.shown, group] : [context.shown]) {
    if (on) set.add(token)
    else set.delete(token)
  }
  context.version.value++
}
watch(matches, show, { immediate: true })
onBeforeUnmount(() => show(false))

const highlighted = computed(() => listbox.highlightedElement.value?.id === id)

// Reka types the value as optional; `value` is a required prop, so it is always set.
function choose(event: CustomEvent<{ originalEvent: Event; value?: string }>) {
  // Reka would also toggle a selection of its own; an item runs an action and selects nothing.
  const run = !props.disabled
  if (run) emit('select', event as CommandSelectEvent)
  if (run && !event.defaultPrevented) dialog?.close()
  event.preventDefault()
}

// The item would take focus on a press, so typing would stop reaching the field.
function keepFocus(event: MouseEvent) {
  if (context.hasInput.value) event.preventDefault()
}
</script>

<template>
  <ListboxItem
    v-if="matches"
    :value="props.value"
    :disabled="props.disabled"
    as-child
    @select="choose"
  >
    <div
      :id="id"
      data-slot="command-item"
      :aria-selected="highlighted ? 'true' : 'false'"
      :aria-disabled="props.disabled ? 'true' : undefined"
      :class="cn(commandItemVariants(), props.class)"
      @mousedown="keepFocus"
    >
      <slot />
    </div>
  </ListboxItem>
</template>
