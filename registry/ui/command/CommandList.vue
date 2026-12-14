<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { injectListboxRootContext, ListboxContent } from 'reka-ui'
import { inject, watch } from 'vue'
import { cn } from '@/lib/utils/utils'
import { commandKey } from './Command.vue'

interface CommandListProps {
  /** The list's accessible name. */
  listLabel?: string
  class?: ClassValue
}

const props = withDefaults(defineProps<CommandListProps>(), {
  listLabel: 'Commands',
  class: undefined,
})
const context = inject(commandKey)!
const listbox = injectListboxRootContext()

const listboxOff = {
  role: undefined,
  'aria-orientation': undefined,
  'aria-multiselectable': undefined,
}

// Reka keeps the highlighted element after it unmounts (filtered out, or results replaced), so the
// field would name a removed option; and it clears the highlight when the pointer or focus leaves.
// A palette always has an active item while it has items, so after each render the highlight moves
// to the last one still shown, else the first, else nowhere.
function firstItem() {
  return document
    .getElementById(context.listId)
    ?.querySelector<HTMLElement>('[data-slot="command-item"]:not([data-disabled])')
}

let last: HTMLElement | null = null
watch(
  [context.version, context.search, listbox.highlightedElement],
  () => {
    const current = listbox.highlightedElement.value
    if (current?.isConnected) {
      last = current
      return
    }
    if (context.shown.size === 0) {
      if (current) listbox.highlightedElement.value = null
      return
    }
    // Never scrolled into view or focused: this runs on mount and on changes nobody typed, and the
    // palette may sit below the fold or have no field.
    const next = !current && last?.isConnected ? last : firstItem()
    if (next) listbox.changeHighlight(next, false, false)
    else listbox.highlightedElement.value = null
  },
  { flush: 'post' },
)
</script>

<template>
  <!-- With nothing shown it stops being a listbox: a listbox may hold only options and groups, and
       the empty message is neither. -->
  <ListboxContent as-child>
    <div
      :id="context.listId"
      v-bind="
        context.ready.value && context.shown.size === 0
          ? listboxOff
          : { 'aria-label': props.listLabel }
      "
      :class="
        cn('max-h-80 min-h-0 overflow-y-auto overscroll-contain p-1 outline-hidden', props.class)
      "
    >
      <slot />
    </div>
  </ListboxContent>
</template>
