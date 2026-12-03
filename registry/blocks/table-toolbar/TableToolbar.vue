<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/utils'
import type { TableToolbarKey } from './table-toolbar'

interface TableToolbarProps {
  /** Shown and announced while rows are selected; `{count}` becomes their number. */
  selectedLabel?: string
  clearLabel?: string
  /** Names the toolbar's group. */
  toolbarLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HTableToolbar' })

const props = withDefaults(defineProps<TableToolbarProps>(), {
  selectedLabel: '{count} selected',
  clearLabel: 'Clear selection',
  toolbarLabel: 'Table actions',
  class: undefined,
})
const selected = defineModel<TableToolbarKey[]>('selected', { default: () => [] })
defineSlots<{
  default?(): unknown
  actions?(props: { selected: TableToolbarKey[] }): unknown
}>()

const any = computed(() => selected.value.length > 0)

// The live region is mounted with the toolbar and stays in the accessibility tree while empty
// (sr-only, not hidden), so a count that appears later is announced; one shown from the first
// render needs no announcement.
const count = computed(() =>
  any.value ? props.selectedLabel.replaceAll('{count}', String(selected.value.length)) : '',
)

// Emptying the selection removes its controls; focus that was on one moves to the toolbar, which
// is focusable only until focus leaves it.
const rootRef = useTemplateRef<HTMLElement>('rootRef')
const controls = useTemplateRef<HTMLElement>('controls')
const holding = ref(false)
// An action may open a menu or dialog in a portal, outside the controls. The toolbar owns an
// overlay that opened after a press or focus in its controls and then takes focus (a
// pointer-opened menu takes the first focus where buttons don't on click), and one an owned
// overlay opens in turn: while it is open (a submenu, and back), or soon after it closed (a menu
// item that opens a dialog). An overlay open before the press is the page's. A press or focus anywhere
// else ends ownership.
const overlay = '[role="menu"], [role="dialog"], [role="alertdialog"], [role="listbox"]'
const handOn = 1000
let armed = false
let owned: Element | null = null
let lastInOwned = 0
let present = new Set<Element>()
function claim(target: Element) {
  // An overlay holding the toolbar (a dialog with the table in it) is the page, not one it opened.
  const found = target.closest(overlay)
  const box = found && !found.contains(rootRef.value ?? null) ? found : null
  const now = Date.now()
  if (controls.value?.contains(target)) {
    armed = true
    // The overlay it owns stays its own: a closing menu gives focus back to its trigger while the
    // dialog it opened is already showing.
    present = new Set([...document.querySelectorAll(overlay)].filter((box) => box !== owned))
    owned = null
  } else if (box && box === owned) {
    lastInOwned = now
  } else if (
    box &&
    !present.has(box) &&
    (armed || owned?.isConnected || (owned && now - lastInOwned < handOn))
  ) {
    owned = box
    lastInOwned = now
    armed = false
  } else {
    armed = false
    owned = null
  }
}
const onFocusin = (event: FocusEvent) => claim(event.target as Element)
const onPointerdown = (event: PointerEvent) => claim(event.target as Element)
// Choosing an item by key fires no focus event, so a key press in the owned overlay restarts the
// window it hands on in once it closes.
const onKeydown = (event: KeyboardEvent) => {
  if (owned?.contains(event.target as Node)) lastInOwned = Date.now()
}
onMounted(() => {
  document.addEventListener('focusin', onFocusin)
  document.addEventListener('pointerdown', onPointerdown, true)
  document.addEventListener('keydown', onKeydown, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('focusin', onFocusin)
  document.removeEventListener('pointerdown', onPointerdown, true)
  document.removeEventListener('keydown', onKeydown, true)
})

watch(any, (now) => {
  if (now) return
  const active = document.activeElement
  const box = owned?.contains(active) ? owned : null
  if (!controls.value?.contains(active) && !box) return
  holding.value = true
  // Focusable only once focus has landed on it.
  const land = () => {
    rootRef.value?.focus()
    if (document.activeElement !== rootRef.value) holding.value = false
  }
  if (!box) {
    void nextTick(land)
    return
  }
  // The overlay gives focus back to its trigger as it closes, which is gone by then; focus that
  // moved anywhere else since stays there.
  setTimeout(() => {
    const now = document.activeElement
    if (!now || now === document.body || !now.isConnected || box.contains(now)) land()
    else holding.value = false
  })
})

// Focusable only until focus moves on; a window switch blurs it with focus staying put, and
// focus must come back to it.
function release(event: FocusEvent) {
  if (event.relatedTarget) {
    holding.value = false
    return
  }
  setTimeout(() => {
    if (document.hasFocus() && document.activeElement !== rootRef.value) holding.value = false
  })
}
</script>

<template>
  <div
    ref="rootRef"
    role="group"
    data-slot="table-toolbar"
    :aria-label="props.toolbarLabel"
    :tabindex="holding ? -1 : undefined"
    :class="
      cn(
        'flex min-h-control-md w-full min-w-0 flex-wrap items-center gap-gap-sm rounded-md outline-hidden',
        'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
        props.class,
      )
    "
    @blur="release"
  >
    <span aria-live="polite" class="min-w-0 font-medium wrap-break-word empty:sr-only">{{
      count
    }}</span>
    <div
      v-if="any"
      ref="controls"
      class="flex min-w-0 flex-wrap items-center gap-gap-sm max-md:w-full md:contents"
    >
      <slot name="actions" :selected="selected" />
      <!-- Grows past control-md, so a long or translated label wraps instead of being cut. -->
      <Button
        variant="ghost"
        class="h-auto min-h-control-md max-w-full py-1 *:min-w-0"
        @click="selected = []"
      >
        <span class="min-w-0 wrap-break-word whitespace-normal">{{ props.clearLabel }}</span>
      </Button>
    </div>
    <slot v-else />
  </div>
</template>
