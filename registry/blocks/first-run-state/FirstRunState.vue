<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { Comment, Fragment, Text, type VNode } from 'vue'
import { EmptyState } from '@/components/ui/empty-state'

interface FirstRunStateProps {
  /** What is missing, in a few words, such as "No orders yet". */
  title: string
  /** What the region is for and what fills it, in one or two sentences. */
  description: string
  class?: ClassValue
}

defineOptions({ name: 'HFirstRunState' })

const props = withDefaults(defineProps<FirstRunStateProps>(), { class: undefined })
const slots = defineSlots<{
  /** One decorative `Icon`, above the title. */
  icon?(): unknown
  /** The `Button`s that fill the region, primary first. */
  actions?(): unknown
  /** One line with a link to learn more, under the actions. */
  help?(): unknown
}>()

// A help slot whose content renders nothing (a `v-if` that is off, blank text) leaves no line and
// no gap, as `empty-state` does for its own slots.
function rendersSomething(nodes: VNode[]): boolean {
  return nodes.some((node) =>
    node.type === Comment
      ? false
      : node.type === Text
        ? String(node.children ?? '').trim() !== ''
        : node.type === Fragment
          ? rendersSomething((node.children ?? []) as VNode[])
          : true,
  )
}
const hasHelp = () => rendersSomething((slots.help?.() ?? []) as VNode[])
</script>

<template>
  <EmptyState
    data-slot="first-run-state"
    :title="props.title"
    :description="props.description"
    :class="props.class"
  >
    <template v-if="slots.icon" #icon>
      <slot name="icon" />
    </template>
    <!-- The help line sits in the actions row so it follows them in the Tab order; full width
         puts it on its own line, and its text is capped like the title's. -->
    <template v-if="slots.actions || slots.help" #actions>
      <slot name="actions" />
      <div
        v-if="hasHelp()"
        data-slot="first-run-state-help"
        class="flex w-full min-w-0 justify-center text-sm text-muted-foreground"
      >
        <div class="max-w-content-narrow min-w-0 wrap-anywhere">
          <slot name="help" />
        </div>
      </div>
    </template>
  </EmptyState>
</template>
