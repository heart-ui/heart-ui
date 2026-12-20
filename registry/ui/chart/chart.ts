import type { ClassValue } from 'clsx'
import {
  type Component,
  type ComputedRef,
  getCurrentInstance,
  inject,
  type InjectionKey,
  onBeforeUnmount,
  onMounted,
  type Ref,
} from 'vue'

/** A value in a chart row: a number to plot, or a label. */
export type ChartValue = string | number | null | undefined
/** One row of a chart's data. */
export type ChartDatum = Record<string, ChartValue>
/** One of the theme's chart colors, `chart-1` to `chart-6`. */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6

/** A numeric field of the rows, drawn as one line, bar, area or donut. */
export interface ChartSeries {
  key: string
  label: string
  color?: ChartColor
}

export type ChartMarkKind = 'line' | 'bar' | 'area' | 'donut'

/** A mark as an adapter receives it: each series with its color resolved. */
export interface ChartMark {
  kind: ChartMarkKind
  stacked: boolean
  series: (ChartSeries & { color: ChartColor })[]
}

/** What an adapter's component is given to draw. */
export interface ChartRenderProps {
  data: readonly ChartDatum[]
  index: string
  marks: ChartMark[]
  /** `null` without a `ChartTooltip`. */
  tooltip: { class?: ClassValue } | null
  indexFormat: (value: ChartValue) => string
  valueFormat: (value: number) => string
}

/** An engine that draws a chart: its component takes `ChartRenderProps`. */
export interface ChartAdapter {
  name: string
  component: Component<ChartRenderProps>
}

/** The CSS value of a chart color token. */
export const chartColor = (color: ChartColor) => `var(--h-chart-${color})`

/** The background utility of each chart color, for swatches. */
export const chartBackground: Record<ChartColor, string> = {
  1: 'bg-chart-1',
  2: 'bg-chart-2',
  3: 'bg-chart-3',
  4: 'bg-chart-4',
  5: 'bg-chart-5',
  6: 'bg-chart-6',
}

/** The color of the series or donut slice at a position, wrapping after six. */
export const chartColorAt = (position: number) => ((position % 6) + 1) as ChartColor

/** A row's value as a number to plot, or `undefined` when it holds none. */
export const chartNumber = (value: ChartValue) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

/** A mark as its part declares it, before colors are resolved. */
export type ChartMarkInput = Omit<ChartMark, 'series'> & { series: ChartSeries[] }

export interface ChartContext {
  data: Ref<readonly ChartDatum[]>
  index: Ref<string>
  marks: ComputedRef<ChartMark[]>
  indexFormat: ComputedRef<(value: ChartValue) => string>
  mounted: Ref<boolean>
  /** `node` gives the part's place in the document, which orders the marks once mounted. */
  register: (owner: symbol, mark: () => ChartMarkInput, node: () => Node | null) => void
  /** Orders the marks again, after a part mounted where its node can be compared. */
  reorder: () => void
  setTooltip: (owner: symbol, tooltip: (() => { class?: ClassValue }) | null) => void
  unregister: (owner: symbol) => void
}

export const chartContextKey: InjectionKey<ChartContext> = Symbol('chart')

export function useChartContext(part: string) {
  const context = inject(chartContextKey, null)
  if (!context) throw new Error(`${part} must be placed inside ChartContainer.`)
  return context
}

/** Adds a mark to the enclosing container for as long as the part is mounted. */
export function useChartMark(part: string, mark: () => ChartMarkInput) {
  const context = useChartContext(part)
  const owner = Symbol(part)
  const instance = getCurrentInstance()
  context.register(owner, mark, () => (instance?.vnode.el as Node | null | undefined) ?? null)
  onMounted(context.reorder)
  onBeforeUnmount(() => context.unregister(owner))
}
