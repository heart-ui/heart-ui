<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  type ComponentPublicInstance,
  onBeforeUnmount,
  onMounted,
  onUnmounted,
  ref,
  useId,
  useTemplateRef,
} from 'vue'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils/utils'

interface NoResultsStateProps {
  /** What matched nothing, in a few words, with the search term in quotes: No customers match “Acme”. */
  title: string
  /** What the person can try instead, in one sentence. */
  description?: string
  /** The button's text. */
  clearLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HNoResultsState' })

const props = withDefaults(defineProps<NoResultsStateProps>(), {
  description: undefined,
  clearLabel: 'Clear search and filters',
  class: undefined,
})
const emit = defineEmits<{
  /** The person chose to clear the search and filters; show the region's data in the block's place. */
  clear: []
}>()

// The state appears in answer to a search, so screen readers hear its title. A live region that
// reaches the accessibility tree with its text is often not announced, so the text follows the
// first frame painted with the region empty.
const announced = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (announced.value = true))))

// Clear usually swaps the block for the results, removing the button that has focus. Focus then
// moves to the block's parent, the region, rather than to the page; the parent is focusable only
// until focus leaves it. Nothing moves when focus wasn't in the block, or when the page has
// already moved it.
const root = useTemplateRef<ComponentPublicInstance>('root')
const titleId = `${useId()}-title`
// The focused element as seen from a node's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let leaving: { element: HTMLElement; parent: HTMLElement } | null = null

onBeforeUnmount(() => {
  const element = (root.value?.$el as HTMLElement | undefined) ?? null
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
  <!-- Positioned, so the screen-reader-only status stays inside it. -->
  <EmptyState
    ref="root"
    data-slot="no-results-state"
    :title="props.title"
    :description="props.description"
    :class="cn('relative', props.class)"
  >
    <template #actions>
      <!-- Described by the title, so a page with several filtered regions tells their buttons apart;
           empty-state's title takes no id, and a hidden copy still counts as a description. -->
      <Button variant="outline" :aria-describedby="titleId" @click="emit('clear')">
        {{ props.clearLabel }}
      </Button>
      <span :id="titleId" hidden>{{ props.title }}</span>
      <p role="status" data-slot="no-results-state-status" class="sr-only">
        {{ announced ? props.title : '' }}
      </p>
    </template>
  </EmptyState>
</template>
