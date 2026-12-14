<script lang="ts">
import type { InjectionKey, Ref } from 'vue'

/** The event a `CommandItem` emits when chosen; `detail.value` is the item's value. */
export type CommandSelectEvent = CustomEvent<{ originalEvent: Event; value: string }>

export interface CommandContext {
  search: Ref<string>
  /** Whether an item with this text shows for the typed text. */
  matches: (text: string) => boolean
  listId: string
  hasInput: Ref<boolean>
  /** The items that show, each keyed by a token its own instance owns. */
  shown: Set<symbol>
  /** Bumped whenever an item shows or hides, so the list can check its highlight. */
  version: Ref<number>
  /**
   * False on the server and in the first client render, which run before the items register: until
   * then nothing hides for lack of shown items.
   */
  ready: Ref<boolean>
}
export const commandKey: InjectionKey<CommandContext> = Symbol('command')
export const commandGroupKey: InjectionKey<Set<symbol>> = Symbol('command-group')
export const commandDialogKey: InjectionKey<{ close: () => void }> = Symbol('command-dialog')
</script>

<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ListboxRoot, useFilter } from 'reka-ui'
import { onMounted, provide, reactive, ref, toRef, useAttrs, useId } from 'vue'
import { cn } from '@/lib/utils/utils'
import { commandVariants } from './command.variants'

interface CommandProps {
  /** Hides items whose text doesn't contain the typed text; `false` for a list the caller loads. */
  filter?: boolean
  class?: ClassValue
}

defineOptions({ name: 'HCommand', inheritAttrs: false })

const props = withDefaults(defineProps<CommandProps>(), { filter: true, class: undefined })
const attrs = useAttrs()
const callerDir = () => attrs.dir as string | undefined

const search = ref('')
const ready = ref(false)
const filter = toRef(props, 'filter')
const { contains } = useFilter({ sensitivity: 'base' })
provide(commandKey, {
  search,
  matches: (text) => !filter.value || contains(text, search.value.trim()),
  listId: useId(),
  hasInput: ref(false),
  shown: reactive(new Set<symbol>()),
  version: ref(0),
  ready,
})
onMounted(() => (ready.value = true))
</script>

<template>
  <!-- Reka's root writes dir="ltr" without a ConfigProvider direction; the list is vertical, so
       direction changes no key, and our element keeps only a dir the caller set. -->
  <ListboxRoot highlight-on-hover as-child>
    <div
      v-bind="attrs"
      :dir="callerDir()"
      data-slot="command"
      :class="cn(commandVariants(), props.class)"
    >
      <slot />
    </div>
  </ListboxRoot>
</template>
