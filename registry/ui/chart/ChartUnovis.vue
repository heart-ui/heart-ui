<script setup lang="ts">
import { Donut } from '@unovis/ts'
import {
  VisArea,
  VisAxis,
  VisCrosshair,
  VisDonut,
  VisGroupedBar,
  VisLine,
  VisSingleContainer,
  VisStackedBar,
  VisTooltip,
  VisXYContainer,
} from '@unovis/vue'
import { computed, onMounted, ref, useTemplateRef, type StyleValue } from 'vue'
import { cn } from '@/lib/utils/utils'
import {
  chartBackground,
  chartColor,
  type ChartColor,
  chartColorAt,
  type ChartDatum,
  type ChartMark,
  chartNumber,
  type ChartRenderProps,
} from './chart'

defineOptions({ name: 'HChartUnovis' })

const props = defineProps<ChartRenderProps>()

type Accessor = (row: ChartDatum) => number | undefined

// A donut mark holds one series.
const donut = computed(() => {
  const mark = props.marks[0]
  return mark?.kind === 'donut' && mark.series[0] ? mark.series[0] : null
})
const positions = computed(() => props.data.map((_, at) => at))
const x = (_: ChartDatum, at: number) => at
const ys = (mark: ChartMark): Accessor[] =>
  mark.series.map((series) => (row: ChartDatum) => chartNumber(row[series.key]))
const colors = (mark: ChartMark) => mark.series.map((series) => chartColor(series.color))
// Unovis lists a stacked mark's circles (stacked bars, areas) before the others'.
const stackedInUnovis = (mark: ChartMark) =>
  mark.kind === 'area' || (mark.kind === 'bar' && mark.stacked)
// Unovis keeps its components in mount order, and Vue mounts new keyed children last to
// first. A new layout remounts the whole container, so that order is the template's.
const layout = computed(() =>
  props.marks.map((mark) => `${mark.kind}:${mark.stacked}:${mark.series.length}`).join(),
)
const crosshairColors = computed(() => [
  ...props.marks.filter(stackedInUnovis).flatMap(colors),
  ...props.marks.filter((mark) => !stackedInUnovis(mark)).flatMap(colors),
])

// Unovis animates over its own 600 ms unless told; the motion token, which reduced motion sets to
// zero, is read before the first draw.
const root = useTemplateRef<HTMLElement>('root')
const duration = ref<number | null>(null)
onMounted(() => {
  const token = getComputedStyle(root.value!).getPropertyValue('--h-duration-normal').trim()
  const value = Number.parseFloat(token)
  duration.value = Number.isFinite(value) ? (token.endsWith('ms') ? value : value * 1000) : 0
})
const xTick = (tick: number | Date) =>
  typeof tick === 'number' && Number.isInteger(tick) && props.data[tick]
    ? props.indexFormat(props.data[tick][props.index])
    : ''
const yTick = (tick: number | Date) => (typeof tick === 'number' ? props.valueFormat(tick) : '')

// Content built as nodes with text, never HTML: labels and values come from the caller.
function tooltipContent(
  title: string,
  rows: { label: string; value: string; color: ChartColor }[],
) {
  const content = document.createElement('div')
  content.dataset.slot = 'chart-tooltip'
  content.className = cn('flex flex-col gap-1 text-sm text-foreground', props.tooltip?.class)
  // The plot is kept left to right; its tooltip reads in the page's direction.
  const page = root.value?.parentElement
  if (page) content.style.direction = getComputedStyle(page).direction
  const heading = document.createElement('p')
  heading.className = 'font-medium'
  heading.textContent = title
  content.append(heading)
  for (const row of rows) {
    const line = document.createElement('p')
    line.className = 'flex items-center gap-gap-sm'
    const swatch = document.createElement('span')
    swatch.dataset.slot = 'chart-legend-swatch'
    swatch.className = cn('size-3 shrink-0 rounded-sm', chartBackground[row.color])
    const label = document.createElement('span')
    label.className = 'text-muted-foreground'
    label.textContent = row.label
    const value = document.createElement('span')
    value.className = 'ms-auto ps-gap-md font-medium tabular-nums'
    value.textContent = row.value
    line.append(swatch, label, value)
    content.append(line)
  }
  return content
}

const formatted = (value: number | undefined) =>
  value === undefined ? '' : props.valueFormat(value)

function crosshairTemplate(row: ChartDatum) {
  return tooltipContent(
    props.indexFormat(row[props.index]),
    props.marks.flatMap((mark) =>
      mark.series.map((series) => ({
        label: series.label,
        value: formatted(chartNumber(row[series.key])),
        color: series.color,
      })),
    ),
  )
}

const donutTriggers = computed(() => ({
  [Donut.selectors.segment]: ({ data: row, index: at }: { data: ChartDatum; index: number }) => {
    const series = donut.value!
    return tooltipContent(props.indexFormat(row[props.index]), [
      {
        label: series.label,
        value: formatted(chartNumber(row[series.key])),
        color: chartColorAt(at),
      },
    ])
  },
}))

// Unovis reads its own variables, and its dark ones under `html[data-theme="dark"]`: both are
// pointed at the tokens, which already switch with the mode. The grid is `muted-hover`: `border`
// equals a card's fill in dark mode. The plot stays left to right, as its axes read.
const themed: StyleValue = {
  direction: 'ltr',
  'font-family': 'var(--h-font-sans)',
  '--vis-font-family': 'var(--h-font-sans)',
  '--vis-axis-font-family': 'var(--h-font-sans)',
  '--vis-axis-tick-label-font-size': 'var(--text-xs)',
  '--vis-axis-label-font-size': 'var(--text-sm)',
  '--vis-tooltip-padding': 'var(--h-gap-sm) var(--h-control-px-sm)',
  '--vis-tooltip-border-radius': 'var(--h-radius-md)',
  '--vis-tooltip-box-shadow': 'var(--h-shadow-md)',
  '--vis-tooltip-transition-duration': 'var(--h-duration-fast)',
  ...Object.fromEntries(
    ['', 'dark-'].flatMap((mode) => [
      [`--vis-${mode}axis-tick-color`, 'var(--h-muted-hover)'],
      [`--vis-${mode}axis-domain-color`, 'var(--h-muted-hover)'],
      [`--vis-${mode}axis-grid-color`, 'var(--h-muted-hover)'],
      [`--vis-${mode}axis-tick-label-color`, 'var(--h-muted-foreground)'],
      [`--vis-${mode}axis-label-color`, 'var(--h-muted-foreground)'],
      [`--vis-${mode}tooltip-background-color`, 'var(--h-surface-raised)'],
      [`--vis-${mode}tooltip-border-color`, 'var(--h-border)'],
      [`--vis-${mode}tooltip-text-color`, 'var(--h-foreground)'],
      [`--vis-${mode}crosshair-line-stroke-color`, 'var(--h-border-control)'],
      [`--vis-${mode}crosshair-circle-stroke-color`, 'var(--h-surface)'],
      [`--vis-${mode}donut-background-color`, 'var(--h-muted)'],
      [`--vis-${mode}donut-central-label-text-color`, 'var(--h-foreground)'],
      [`--vis-${mode}donut-central-sub-label-text-color`, 'var(--h-muted-foreground)'],
    ]),
  ),
}
</script>

<template>
  <!-- Isolated: Unovis gives its tooltip a z-index that must not escape the chart. -->
  <div ref="root" data-slot="chart-unovis" class="isolate size-full" :style="themed">
    <template v-if="duration === null" />
    <!-- Unovis rounds its svg's width up past a plot of fractional width; the cap holds the svg
      in. Its tooltip's max-content minimum outweighs the cap, so a wide one shows whole. -->
    <VisSingleContainer
      v-else-if="donut"
      :data="props.data"
      :duration="duration"
      class="size-full *:max-w-full"
    >
      <VisDonut
        :value="(row: ChartDatum) => chartNumber(row[donut!.key])"
        :color="(_: ChartDatum, at: number) => chartColor(chartColorAt(at))"
      />
      <VisTooltip v-if="props.tooltip" :triggers="donutTriggers" />
    </VisSingleContainer>
    <VisXYContainer
      v-else
      :key="layout"
      :data="props.data"
      :duration="duration"
      class="size-full *:max-w-full"
    >
      <template v-for="(mark, at) in props.marks" :key="at">
        <VisLine v-if="mark.kind === 'line'" :x="x" :y="ys(mark)" :color="colors(mark)" />
        <VisArea v-else-if="mark.kind === 'area'" :x="x" :y="ys(mark)" :color="colors(mark)" />
        <VisStackedBar
          v-else-if="mark.stacked"
          :x="x"
          :y="ys(mark)"
          :color="colors(mark)"
          :rounded-corners="false"
        />
        <VisGroupedBar v-else :x="x" :y="ys(mark)" :color="colors(mark)" :rounded-corners="false" />
      </template>
      <VisAxis
        type="x"
        :tick-format="xTick"
        :tick-values="positions"
        :grid-line="false"
        tick-text-hide-overlapping
      />
      <VisAxis type="y" :tick-format="yTick" :domain-line="false" />
      <VisCrosshair v-if="props.tooltip" :template="crosshairTemplate" :color="crosshairColors" />
    </VisXYContainer>
  </div>
</template>
