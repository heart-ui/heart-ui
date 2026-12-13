<script lang="ts">
/** An item of a tree: a unique `id`, and `children` for a branch. */
export interface TreeNode {
  id: string
  children?: TreeNode[]
}
</script>

<script setup lang="ts" generic="T extends TreeNode">
import type { ClassValue } from 'clsx'
import { TreeRoot, type FlattenedItem } from 'reka-ui'
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef } from 'vue'
import { cn } from '@/lib/utils/utils'

interface TreeProps {
  /** The top-level items. */
  items: T[]
  /** A person can choose several items, each on its own. */
  multiple?: boolean
  disabled?: boolean
  class?: ClassValue
}

defineOptions({ name: 'HTree', inheritAttrs: false })

const props = withDefaults(defineProps<TreeProps>(), { class: undefined })
const model = defineModel<T | T[]>()
const expanded = defineModel<string[]>('expanded', { default: () => [] })
defineSlots<{ default(props: { flattenItems: FlattenedItem<T>[] }): unknown }>()
const attrs = useAttrs()

const getKey = (item: T) => item.id
// Reka starts a multiple tree from an array; one kept array, so its deep watch sees no change.
const none: T[] = []
const value = computed(() => model.value ?? (props.multiple ? none : undefined))

// Reka hands a single tree's choice back as a shallow copy; the page gets its own item.
function find(list: T[], id: string): T | undefined {
  for (const entry of list) {
    if (entry.id === id) return entry
    const inside = entry.children && find(entry.children as T[], id)
    if (inside) return inside
  }
  return undefined
}
function choose(next: T | T[] | undefined) {
  model.value = next && !Array.isArray(next) ? (find(props.items, next.id) ?? next) : next
}

// Reka writes dir="ltr" on the tree unless told otherwise, and turns ArrowRight and ArrowLeft by
// that prop, so an RTL page's tree would open branches with the wrong key. Our element writes only
// a dir the caller set; Reka gets the computed direction, read again whenever a dir changes on
// the page.
const callerDir = () => attrs.dir as string | undefined
const rootElement = useTemplateRef<HTMLElement>('root')
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!rootElement.value) return
  direction.value = getComputedStyle(rootElement.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
onMounted(() => {
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
})
onBeforeUnmount(() => directionObserver?.disconnect())
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    :items="props.items"
    :get-key="getKey"
    :model-value="value"
    :expanded="expanded"
    :multiple="props.multiple"
    :disabled="props.disabled"
    :dir="direction"
    as-child
    @update:model-value="choose"
    @update:expanded="expanded = $event"
  >
    <ul
      ref="root"
      v-bind="attrs"
      :dir="callerDir()"
      data-slot="tree"
      :class="cn('flex flex-col outline-hidden', props.class)"
    >
      <slot :flatten-items="flattenItems" />
    </ul>
  </TreeRoot>
</template>
