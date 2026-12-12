<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from 'reka-ui'
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useTemplateRef,
  watch,
  watchEffect,
} from 'vue'
import { cn } from '@/lib/utils/utils'

interface ScrollAreaProps {
  /** The direction the content scrolls; content past the other edge is clipped. */
  orientation?: 'vertical' | 'horizontal' | 'both'
  class?: ClassValue
}

defineOptions({ name: 'HScrollArea', inheritAttrs: false })

const props = withDefaults(defineProps<ScrollAreaProps>(), {
  orientation: 'vertical',
  class: undefined,
})
const attrs = useAttrs()

const vertical = computed(() => props.orientation !== 'horizontal')
const horizontal = computed(() => props.orientation !== 'vertical')

const rootElement = useTemplateRef<HTMLDivElement>('root')
// Reka places the bars by a direction it can't read from the page, and falls back to "ltr". A page
// can flip its direction without resizing anything, so it is read again before each use.
const direction = ref<'ltr' | 'rtl'>()
const viewportPart = useTemplateRef<{ viewportElement: HTMLDivElement | undefined }>('viewport')
const element = () => viewportPart.value?.viewportElement

// Keyboard users must be able to reach content that scrolls; content that fits is no stop.
const overflows = ref(false)
// A focused viewport keeps its tab stop until it loses focus, or focus would fall back to the page.
const focused = ref(false)
const mounted = ref(false)
// The window losing focus blurs the viewport but leaves it the active element.
const onBlur = () => (focused.value = document.activeElement === element())
// Read in the render: a computed doesn't track the attrs proxy reliably. A name on a plain div
// is ignored, so a named viewport is a region.
const namedByCaller = () =>
  Boolean(
    attrs['aria-label'] ?? attrs.ariaLabel ?? attrs['aria-labelledby'] ?? attrs.ariaLabelledby,
  )

function measure() {
  const viewport = element()
  if (!viewport) return
  direction.value = getComputedStyle(rootElement.value!).direction === 'rtl' ? 'rtl' : 'ltr'
  // Both sizes are rounded to whole pixels, so content that fits can measure 1 px over.
  overflows.value =
    (vertical.value && viewport.scrollHeight - viewport.clientHeight > 1) ||
    (horizontal.value && viewport.scrollWidth - viewport.clientWidth > 1)
}

let resizeObserver: ResizeObserver | undefined
let mutationObserver: MutationObserver | undefined

onMounted(() => {
  const viewport = element()!
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(viewport)
  if (viewport.firstElementChild) resizeObserver.observe(viewport.firstElementChild)
  // Content can grow without resizing an observed element (text in a fixed-width row).
  mutationObserver = new MutationObserver(measure)
  mutationObserver.observe(viewport, { childList: true, subtree: true, characterData: true })
  mounted.value = true
  measure()
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
})

// Reka binds tabindex="0" after the caller's attributes, so the stop is set on the element. Vue
// never patches it back: the value Reka renders doesn't change.
watchEffect(() => {
  const viewport = element()
  if (!viewport || !mounted.value) return
  if (overflows.value || focused.value) viewport.setAttribute('tabindex', '0')
  else viewport.removeAttribute('tabindex')
})
// Switching orientation mounts or drops a bar, which changes what overflows without a resize.
watch(() => props.orientation, measure, { flush: 'post' })

// A thin track along the end edge (vertical) or the bottom (horizontal), with a pixel of inset.
const scrollbarClass = 'flex touch-none select-none p-px'
</script>

<template>
  <ScrollAreaRoot type="auto" :dir="direction" as-child>
    <!-- Reka writes dir on its root, "ltr" unless an app sets one, so an RTL page's content would
         read left to right. Our element writes none and follows the page. -->
    <div
      ref="root"
      :dir="undefined"
      data-slot="scroll-area"
      :data-orientation="props.orientation"
      :class="cn('relative flex flex-col', props.class)"
      @pointerenter="measure"
      @focusin="measure"
    >
      <ScrollAreaViewport
        ref="viewport"
        v-bind="attrs"
        data-slot="scroll-area-viewport"
        :role="namedByCaller() ? 'region' : undefined"
        :class="
          cn(
            'min-h-0 w-full flex-1 rounded-sm outline-hidden',
            'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
          )
        "
        @focus="focused = true"
        @blur="onBlur"
      >
        <slot />
      </ScrollAreaViewport>
      <ScrollAreaScrollbar
        v-if="vertical"
        orientation="vertical"
        data-slot="scroll-area-scrollbar"
        :class="cn(scrollbarClass, 'w-2')"
      >
        <ScrollAreaThumb
          data-slot="scroll-area-thumb"
          class="relative flex-1 rounded-full bg-border-control"
        />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollbar
        v-if="horizontal"
        orientation="horizontal"
        data-slot="scroll-area-scrollbar"
        :class="cn(scrollbarClass, 'h-2 flex-col')"
      >
        <ScrollAreaThumb
          data-slot="scroll-area-thumb"
          class="relative flex-1 rounded-full bg-border-control"
        />
      </ScrollAreaScrollbar>
      <ScrollAreaCorner v-if="vertical && horizontal" data-slot="scroll-area-corner" />
    </div>
  </ScrollAreaRoot>
</template>
