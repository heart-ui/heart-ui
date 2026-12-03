<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  type ComponentPublicInstance,
  computed,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  useId,
  useTemplateRef,
  watch,
} from 'vue'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils/utils'

interface ChartCardProps {
  /** Names the card and its region. */
  title: string
  /** One line on what the chart shows, such as its period and unit. */
  description?: string
  /** The heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  loading?: boolean
  /** The chart's data couldn't load: the error message and a retry button show. */
  error?: boolean
  /** There is no data to chart: an empty state shows instead. */
  empty?: boolean
  emptyLabel?: string
  /** Read by screen readers while loading. */
  loadingLabel?: string
  errorLabel?: string
  retryLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HChartCard' })

const props = withDefaults(defineProps<ChartCardProps>(), {
  description: undefined,
  headingLevel: 2,
  loading: false,
  error: false,
  empty: false,
  emptyLabel: 'No data yet',
  loadingLabel: 'Loading chart',
  errorLabel: "Chart couldn't load",
  retryLabel: 'Try again',
  class: undefined,
})
const emit = defineEmits<{ retry: [] }>()
const slots = defineSlots<{
  /** The chart. */
  default?(): unknown
  /** Controls for the chart, such as a period switch, beside the title. */
  actions?(): unknown
  /** The next action in the empty state, such as a button that adds data. */
  emptyActions?(): unknown
}>()

const headingId = `${useId()}-title`

// "Try again" may hold focus when its choice removes it. Focus then moves to the title rather than
// to the page; the title is focusable only until focus leaves it.
const card = useTemplateRef<ComponentPublicInstance>('card')
const heading = useTemplateRef<ComponentPublicInstance>('heading')
const elementOf = (instance: ComponentPublicInstance | null) =>
  (instance?.$el as HTMLElement | undefined) ?? null
const headingFocusable = ref(false)
// The focused element as seen from the block's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let focused: Element | null = null
onBeforeUpdate(() => {
  const root = elementOf(card.value)
  const active = root && activeIn(root)
  focused = active && root.contains(active) ? active : null
})
onUpdated(() => {
  if (!focused || focused.isConnected) return
  focused = null
  const target = elementOf(heading.value)
  if (!target) return
  headingFocusable.value = true
  // The tabindex lands with the next render; focus can't wait for it.
  target.setAttribute('tabindex', '-1')
  target.focus()
  // Focus can't land in an inert or hidden container; then nothing will blur to clear it.
  if (activeIn(target) !== target) {
    headingFocusable.value = false
    target.removeAttribute('tabindex')
  }
})
// A window switch blurs the title with focus staying on it, and focus must come back to it.
function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget) {
    headingFocusable.value = false
    return
  }
  const title = event.currentTarget as HTMLElement
  setTimeout(() => {
    if (document.hasFocus() && activeIn(title) !== title) headingFocusable.value = false
  })
}

// A chart wider than the card scrolls in its slot, and keyboard users must be able to reach a
// slot that scrolls; one that doesn't is no stop. A focused slot keeps its tab stop until it loses
// focus, or focus would fall back to the page.
const chart = useTemplateRef<HTMLElement>('chart')
const chartOverflows = ref(false)
const chartFocused = ref(false)
const chartFocusable = computed(() => chartOverflows.value || chartFocused.value)
// The window losing focus blurs the slot but leaves it the active element. Read from the event:
// the ref is already empty when the slot blurs on its way out.
function onChartBlur(event: FocusEvent) {
  const slot = event.currentTarget as HTMLElement
  chartFocused.value = activeIn(slot) === slot
}
watch(chart, (element, _, onCleanup) => {
  // A slot removed while focused may never blur; the next one starts unfocused.
  chartFocused.value = false
  chartOverflows.value = false
  if (!element) return
  // Both sizes are rounded to whole pixels, so a chart that fits can measure 1 px over.
  const measure = () => (chartOverflows.value = element.scrollWidth - element.clientWidth > 1)
  const resized = new ResizeObserver(measure)
  const observe = () => {
    resized.disconnect()
    resized.observe(element)
    for (const child of element.children) resized.observe(child)
  }
  // The chart inside may be swapped or grow at any depth after the slot mounts.
  const changed = new MutationObserver(() => {
    observe()
    measure()
  })
  changed.observe(element, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
  })
  observe()
  measure()
  onCleanup(() => {
    resized.disconnect()
    changed.disconnect()
  })
})

// A live region that reaches the accessibility tree with its text is often not announced, so the
// text follows the first frame painted with the region empty.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (mounted.value = true))))
</script>

<template>
  <!-- Relative: the screen-reader-only status is placed here. -->
  <Card
    ref="card"
    as="section"
    :aria-labelledby="headingId"
    data-slot="chart-card"
    :class="cn('relative min-w-0', props.class)"
  >
    <CardHeader class="flex-row flex-wrap items-start justify-between gap-gap-md">
      <div class="flex min-w-0 grow flex-col gap-1.5">
        <CardTitle
          :id="headingId"
          ref="heading"
          :as="`h${props.headingLevel}`"
          data-slot="chart-card-title"
          :tabindex="headingFocusable ? -1 : undefined"
          class="rounded-sm wrap-break-word outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
          @focusout="onFocusOut"
        >
          {{ props.title }}
        </CardTitle>
        <CardDescription
          v-if="props.description"
          data-slot="chart-card-description"
          class="wrap-break-word"
        >
          {{ props.description }}
        </CardDescription>
      </div>
      <div
        v-if="slots.actions"
        data-slot="chart-card-actions"
        class="ms-auto flex max-w-full min-w-0 flex-wrap items-center justify-end gap-gap-sm"
      >
        <slot name="actions" />
      </div>
    </CardHeader>

    <CardContent class="min-w-0">
      <!-- Always mounted, so screen readers announce a reload. -->
      <p role="status" data-slot="chart-card-loading" class="sr-only">
        {{ props.loading && mounted ? props.loadingLabel : '' }}
      </p>

      <!-- Shaped like the chart's area; the status above says it in words. -->
      <div v-if="props.loading" data-slot="chart-card-skeleton" aria-hidden="true">
        <Skeleton class="aspect-video w-full" />
      </div>

      <div v-else-if="props.error" class="flex flex-col items-start gap-gap-md">
        <Alert variant="danger" class="w-full">
          <AlertTitle>{{ props.errorLabel }}</AlertTitle>
        </Alert>
        <Button variant="outline" @click="emit('retry')">
          {{ props.retryLabel }}
        </Button>
      </div>

      <EmptyState v-else-if="props.empty" :title="props.emptyLabel">
        <template v-if="slots.emptyActions" #actions>
          <slot name="emptyActions" />
        </template>
      </EmptyState>

      <!-- Named by the title only while it is a tab stop: a name on a plain div is ignored. The
           padding keeps the focus rings inside clear of the scrolling box, which clips them, and
           relative keeps screen-reader-only text inside it. -->
      <div
        v-else
        ref="chart"
        data-slot="chart-card-chart"
        :tabindex="chartFocusable ? 0 : undefined"
        :role="chartFocusable ? 'group' : undefined"
        :aria-labelledby="chartFocusable ? headingId : undefined"
        class="relative -m-1 min-w-0 overflow-x-auto rounded-sm p-1 outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
        @focus="chartFocused = true"
        @blur="onChartBlur"
      >
        <slot />
      </div>
    </CardContent>
  </Card>
</template>
