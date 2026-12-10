<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { onBeforeUnmount, onUnmounted, useId, useTemplateRef } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/utils'

interface ErrorStateProps {
  /** What couldn't load, in a few words, such as "Orders couldn't load". */
  title: string
  /** What the person can do about it, in one sentence. */
  description?: string
  /** The button's text. */
  retryLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HErrorState' })

const props = withDefaults(defineProps<ErrorStateProps>(), {
  description: undefined,
  retryLabel: 'Try again',
  class: undefined,
})
const emit = defineEmits<{
  /** The person chose to try again; show the region's loading in the block's place. */
  retry: []
}>()

// Retry usually swaps the block for the region's loading, removing the button that has focus. Focus
// then moves to the block's parent, the region, rather than to the page; the parent is focusable
// only until focus leaves it. Nothing moves when focus wasn't in the block, or when the page has
// already moved it.
const root = useTemplateRef<HTMLElement>('root')
const titleId = `${useId()}-title`
// The focused element as seen from a node's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let leaving: { element: HTMLElement; parent: HTMLElement } | null = null

onBeforeUnmount(() => {
  const element = root.value
  const active = element && activeIn(element)
  const parent = element?.parentElement
  leaving = active && parent && element.contains(active) ? { element, parent } : null
})

// A leave transition keeps the block in the page after it unmounts: the hand-off waits until it
// is gone, since only then has focus fallen.
onUnmounted(() => {
  const found = leaving
  leaving = null
  if (!found) return
  const { element, parent } = found
  if (!element.isConnected) return handOff(parent)
  // Focus that leaves to the page while the block leaves (a click on blank page) stays there; a
  // window switch, which also blurs with nowhere to go, doesn't count.
  let stayed = true
  const onFocusOut = (event: FocusEvent) => {
    if (event.relatedTarget) return
    setTimeout(() => {
      if (element.isConnected && element.ownerDocument.hasFocus()) stayed = false
    })
  }
  element.addEventListener('focusout', onFocusOut)
  const observer = new MutationObserver(() => {
    if (element.isConnected) return
    observer.disconnect()
    element.removeEventListener('focusout', onFocusOut)
    if (stayed) handOff(parent)
  })
  observer.observe(element.getRootNode(), { childList: true, subtree: true })
})

function focusFell(target: HTMLElement) {
  const document = target.ownerDocument
  const fell = (active: Element | null) => !active || active === document.body
  // Inside a shadow root, the document's active element shows focus the page moved out of it.
  return fell(document.activeElement) && fell(activeIn(target))
}

function handOff(target: HTMLElement) {
  if (!target.isConnected || !focusFell(target)) return
  const added = !target.hasAttribute('tabindex')
  if (added) target.setAttribute('tabindex', '-1')
  target.focus()
  if (!added) return
  const release = () => {
    target.removeAttribute('tabindex')
    target.removeEventListener('focusout', onFocusOut)
  }
  // A window switch blurs the parent with focus staying on it, and focus must come back to it.
  function onFocusOut(event: FocusEvent) {
    if (event.target !== target) return
    if (event.relatedTarget) return release()
    setTimeout(() => {
      if (target.ownerDocument.hasFocus() && activeIn(target) !== target) release()
    })
  }
  // Focus can't land in an inert or hidden parent; then nothing will blur to clear it.
  if (activeIn(target) !== target) return release()
  target.addEventListener('focusout', onFocusOut)
}
</script>

<template>
  <div
    ref="root"
    data-slot="error-state"
    :class="cn('flex min-w-0 flex-col items-start gap-gap-md', props.class)"
  >
    <Alert variant="danger" class="w-full wrap-anywhere">
      <AlertTitle :id="titleId">{{ props.title }}</AlertTitle>
      <AlertDescription v-if="props.description">{{ props.description }}</AlertDescription>
    </Alert>
    <!-- Described by the title, so a page with several failed regions tells their buttons apart. -->
    <Button variant="outline" :aria-describedby="titleId" @click="emit('retry')">
      {{ props.retryLabel }}
    </Button>
  </div>
</template>
