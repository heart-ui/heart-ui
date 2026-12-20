import type { Component } from 'vue'

// The chart item's adapter contract, repeated here: the item is copied into each project at a
// path this package can't import. TypeScript compares the two by shape.

/** A Vue class value, as `clsx` types it. */
export type ClassValue =
  ClassValue[] | Record<string, unknown> | string | number | bigint | null | boolean | undefined

/** A value in a chart row: a number to plot, or a label. */
export type ChartValue = string | number | null | undefined
/** One row of a chart's data. */
export type ChartDatum = Record<string, ChartValue>
/** One of the theme's chart colors, `chart-1` to `chart-6`. */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6

/** A mark as an adapter receives it: each series with its color resolved. */
export interface ChartMark {
  kind: 'line' | 'bar' | 'area' | 'donut'
  stacked: boolean
  series: { key: string; label: string; color: ChartColor }[]
}

/** What an adapter's component is given to draw. */
export interface ChartRenderProps {
  data: readonly ChartDatum[]
  index: string
  marks: ChartMark[]
  /** `null` without a `ChartTooltip`; `class` is the caller's, for the tooltip's content. */
  tooltip: { class?: ClassValue } | null
  indexFormat: (value: ChartValue) => string
  valueFormat: (value: number) => string
}

/** An engine that draws a chart: its component takes `ChartRenderProps`. */
export interface ChartAdapter {
  name: string
  component: Component<ChartRenderProps>
}
