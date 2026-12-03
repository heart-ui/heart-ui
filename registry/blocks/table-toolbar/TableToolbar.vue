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
// An action may open a menu or dialog in a portal, outside the controls. The toolbar owns the
// overlay that takes focus after a press or focus in its controls (a pointer-opened menu takes
// the first focus where buttons don't on click), and any it opens in turn; a press or focus
// anywhere else ends that.
const overlay = '[role="menu"], [role="dialog"], [role="alertdialog"], [role="listbox"]'
let armed = false
let owned: Element | null = null
function claim(target: Element) {
  // An overlay holding the toolbar (a dialog with the table in it) is the page, not one it opened.
  const found = target.closest(overlay)
  const box = found && !found.contains(rootRef.value ?? null) ? found : null
  if (controls.value?.contains(target)) {
    armed = true
    owned = null
  } else if (box) {
    owned = armed || owned?.isConnected ? box : null
    armed = false
  } else {
    armed = false
    owned = null
  }
}
const onFocusin = (event: FocusEvent) => claim(event.target as Element)
const onPointerdown = (event: PointerEvent) => claim(event.target as Element)
onMounted(() => {
  document.addEventListener('focusin', onFocusin)
  document.addEventListener('pointerdown', onPointerdown, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('focusin', onFocusin)
  document.removeEventListener('pointerdown', onPointerdown, true)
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
