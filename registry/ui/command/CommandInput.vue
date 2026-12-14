<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ListboxFilter } from 'reka-ui'
import { inject, onBeforeUnmount, onMounted, watch } from 'vue'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import { commandKey } from './Command.vue'

interface CommandInputProps {
  /** Shown while the field is empty. */
  placeholder?: string
  /** The field's accessible name. */
  searchLabel?: string
  /** Applied to the row; every other attribute goes to the `input`. */
  class?: ClassValue
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CommandInputProps>(), {
  placeholder: undefined,
  searchLabel: 'Search',
  class: undefined,
})
const search = defineModel<string>({ default: '' })
const context = inject(commandKey)!

watch(search, (next) => (context.search.value = next), { immediate: true })
function write(next: string) {
  search.value = next
  context.search.value = next
}
onMounted(() => (context.hasInput.value = true))
onBeforeUnmount(() => (context.hasInput.value = false))
</script>

<template>
  <div
    data-slot="command-input"
    :class="
      cn(
        'flex shrink-0 items-center gap-gap-sm border-b border-border px-control-px-md',
        props.class,
      )
    "
  >
    <Icon name="search" class="size-4 shrink-0 text-muted-foreground" />
    <ListboxFilter
      :aria-label="props.searchLabel"
      v-bind="$attrs"
      :model-value="search"
      role="combobox"
      aria-expanded="true"
      aria-autocomplete="list"
      :aria-controls="context.listId"
      :placeholder="props.placeholder"
      class="h-control-lg min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-subtle-foreground"
      @update:model-value="write"
    />
  </div>
</template>
