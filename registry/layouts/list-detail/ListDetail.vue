<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { usePageLandmark } from '@/lib/landmark/landmark'
import { cn } from '@/lib/utils/utils'

interface ListDetailProps {
  /** Text of the button that goes back to the list below 768 px. */
  backLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HListDetail' })

const props = withDefaults(defineProps<ListDetailProps>(), {
  backLabel: 'Back to list',
  class: undefined,
})
/** A record is open: below 768 px the detail pane shows instead of the list. */
const open = defineModel<boolean>('open', { default: false })
const slots = defineSlots<{ header?(): unknown; list?(): unknown; detail?(): unknown }>()

const root = ref<HTMLElement>()
const list = ref<HTMLElement>()
const detail = ref<HTMLElement>()
// A pane takes focus when it appears, so it shows the focus ring to keyboard users.
const paneClass =
  'min-w-0 rounded-md outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background'
// A hidden pane is display: none, so it has no boxes.
const hidden = (element?: Element) => !!element && element.getClientRects().length === 0
const pane = (element: Element) =>
  [list.value, detail.value].find((candidate) => candidate?.contains(element))

// Below 768 px the pane that had focus is hidden, and focus would fall to the page: move it to
// the pane that appears. Focus anywhere else stays put, and from 768 px both panes show.
watch(open, async (value) => {
  const [shown, hiding] = value ? [detail.value, list.value] : [list.value, detail.value]
  const hadFocus = !!hiding?.contains(document.activeElement)
  await nextTick()
  if (shown && hidden(hiding) && (hadFocus || document.activeElement === document.body)) {
    shown.focus()
  }
})

// Narrowing the window hides the list while a record is open; focus inside it falls to the
// page (some engines keep it on the hidden element), so it goes to the detail, as an open change
// would send it. Only a hidden pane hands focus on: focus that left the layout is forgotten.
let lastFocus: Element | undefined
const remember = (event: FocusEvent) => {
  lastFocus = event.target as Element
}
const forget = (event: FocusEvent) => {
  const next = event.relatedTarget as Node | null
  if (next && !root.value?.contains(next)) lastFocus = undefined
}
let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(() => {
    const active = document.activeElement
    const lost = active === document.body ? lastFocus : (active ?? undefined)
    const from = lost && pane(lost)
    if (!from || !hidden(from)) return
    const to = from === list.value ? detail.value : list.value
    if (to && !hidden(to)) to.focus()
  })
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())

// The page's main, unless app-shell (or a layout around this one) already renders it.
const landmark = usePageLandmark()
</script>

<template>
  <component
    :is="landmark"
    ref="root"
    :class="cn('flex min-w-0 flex-col gap-section-gap', props.class)"
    @focusin="remember"
    @focusout="forget"
  >
    <div v-if="slots.header" data-slot="list-detail-header">
      <slot name="header" />
    </div>
    <!-- Thirds only for two panes: one pane fills the row. -->
    <div :class="cn('grid min-w-0 gap-gap-lg', slots.list && slots.detail && 'md:grid-cols-3')">
      <div
        v-if="slots.list"
        ref="list"
        data-slot="list-detail-list"
        tabindex="-1"
        :class="cn(paneClass, open && slots.detail && 'max-md:hidden')"
      >
        <slot name="list" />
      </div>
      <div
        v-if="slots.detail"
        ref="detail"
        data-slot="list-detail-detail"
        tabindex="-1"
        :class="
          cn(
            paneClass,
            'flex flex-col gap-gap-md',
            slots.list && 'md:col-span-2',
            !open && slots.list && 'max-md:hidden',
          )
        "
      >
        <!-- Default size: touch targets are control-md tall below 768 px (layout-rules.md). -->
        <Button
          v-if="open && slots.list"
          variant="ghost"
          class="self-start md:hidden"
          @click="open = false"
        >
          {{ props.backLabel }}
        </Button>
        <slot name="detail" />
      </div>
    </div>
  </component>
</template>
