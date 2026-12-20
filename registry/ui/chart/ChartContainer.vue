<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, onMounted, onUpdated, provide, ref, shallowRef, toRef, warn } from 'vue'
import { cn } from '@/lib/utils/utils'
import {
  type ChartAdapter,
  chartColorAt,
  chartContextKey,
  type ChartDatum,
  type ChartMark,
  type ChartMarkInput,
  chartNumber,
  type ChartRenderProps,
  type ChartValue,
} from './chart'
import { unovisAdapter } from './chart-unovis'

interface ChartContainerProps {
  /** The rows. */
  data: ChartDatum[]
  /** The field that labels each row: the x axis, or a donut's slices. */
  index: string
  /** Names the chart for screen readers, as a title would. */
  label: string
  /** Formats a row's label. Unset, `String(value)`. */
  indexFormat?: (value: ChartValue) => string
  /** Formats a value. Unset, the browser's number format. */
  valueFormat?: (value: number) => string
  /** The engine that draws the marks. */
  adapter?: ChartAdapter
  class?: ClassValue
}

defineOptions({ name: 'HChartContainer' })

const props = withDefaults(defineProps<ChartContainerProps>(), {
  indexFormat: undefined,
  valueFormat: undefined,
  adapter: () => unovisAdapter,
  class: undefined,
})
defineSlots<{
  /** The marks, then `ChartTooltip` and `ChartLegend`. */
  default?(): unknown
}>()

const entries = shallowRef<
  { owner: symbol; mark: () => ChartMarkInput; node: () => Node | null }[]
>([])
// A mark mounted again (`v-if`) registers last, and a keyed list moves marks without mounting
// any: their place in the document puts them back in order.
const order = ref(0)
let sorted: symbol[] = []
function sortEntries() {
  return [...entries.value].sort((first, second) => {
    const a = first.node()
    const b = second.node()
    if (!a?.isConnected || !b?.isConnected || a === b) return 0
    return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  })
}
function inDocumentOrder() {
  void order.value
  const result = sortEntries()
  sorted = result.map((entry) => entry.owner)
  return result
}
onUpdated(() => {
  const now = sortEntries().map((entry) => entry.owner)
  if (now.some((owner, at) => owner !== sorted[at])) order.value++
})
const tooltip = shallowRef<{ owner: symbol; read: () => { class?: ClassValue } } | null>(null)

const indexFormat = computed(
  () => props.indexFormat ?? ((value: ChartValue) => (value == null ? '' : String(value))),
)
const valueFormat = computed(() => props.valueFormat ?? ((value: number) => value.toLocaleString()))

// Each render of the container hands its marks fresh `series` arrays, even from a template
// literal; returning the previous marks while they are equal keeps that from rendering it again.
const marks = computed<ChartMark[]>((previous) => {
  const next = resolveMarks()
  return previous && JSON.stringify(previous) === JSON.stringify(next) ? previous : next
})

function resolveMarks(): ChartMark[] {
  const all = (mounted.value ? inDocumentOrder() : entries.value).map((entry) => entry.mark())
  const donut = all.find((mark) => mark.kind === 'donut')
  // Vue's warn() is dropped from production builds.
  if (donut && all.length > 1)
    warn('ChartDonut is drawn alone: its container also holds line, bar or area marks.')
  let position = 0
  return (donut ? [donut] : all).map((mark) => ({
    kind: mark.kind,
    stacked: mark.stacked,
    series: mark.series.map((series) => {
      const color = series.color ?? chartColorAt(position)
      position++
      return { key: series.key, label: series.label, color }
    }),
  }))
}

// The plot and its table render on the client only: the engine draws into the DOM, and the marks
// register from their own setup, after this component rendered.
const mounted = ref(false)
onMounted(() => (mounted.value = true))

provide(chartContextKey, {
  data: toRef(props, 'data'),
  index: toRef(props, 'index'),
  marks,
  indexFormat,
  mounted,
  register: (owner, mark, node) => (entries.value = [...entries.value, { owner, mark, node }]),
  reorder: () => order.value++,
  unregister: (owner) => {
    entries.value = entries.value.filter((entry) => entry.owner !== owner)
    if (tooltip.value?.owner === owner) tooltip.value = null
  },
  setTooltip: (owner, read) => (tooltip.value = read ? { owner, read } : null),
})

const renderProps = computed<ChartRenderProps>(() => ({
  data: props.data,
  index: props.index,
  marks: marks.value,
  tooltip: tooltip.value?.read() ?? null,
  indexFormat: indexFormat.value,
  valueFormat: valueFormat.value,
}))

const tableSeries = computed(() => marks.value.flatMap((mark) => mark.series))
const cell = (row: ChartDatum, key: string) => {
  const value = chartNumber(row[key])
  return value === undefined ? '' : valueFormat.value(value)
}
</script>

<template>
  <!-- Relative: the screen-reader-only table is placed here. -->
  <figure
    :aria-label="props.label"
    data-slot="chart"
    :class="cn('relative flex min-w-0 flex-col gap-gap-md', props.class)"
  >
    <div data-slot="chart-plot" aria-hidden="true" class="aspect-video w-full min-w-0">
      <component :is="props.adapter.component" v-if="mounted" v-bind="renderProps" />
    </div>
    <slot />
    <!-- A table is never shorter than its rows, so sr-only on the table alone still overflows
      the figure; the box clips it. -->
    <div v-if="mounted" class="sr-only">
      <table data-slot="chart-table" class="sr-only table-fixed">
        <thead>
          <tr>
            <td />
            <!-- By position: two series may draw the same field. -->
            <th v-for="(series, at) in tableSeries" :key="at" scope="col">{{ series.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, at) in props.data" :key="at">
            <th scope="row">{{ indexFormat(row[props.index]) }}</th>
            <td v-for="(series, column) in tableSeries" :key="column">
              {{ cell(row, series.key) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </figure>
</template>
