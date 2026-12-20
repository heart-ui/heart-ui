import ChartECharts from './ChartECharts'
import type { ChartAdapter } from './types'

export type {
  ChartAdapter,
  ChartColor,
  ChartDatum,
  ChartMark,
  ChartRenderProps,
  ChartValue,
} from './types'

/** Draws a Heart UI chart with ECharts: pass it to `ChartContainer`'s `adapter` prop. */
export const echartsAdapter: ChartAdapter = { name: 'echarts', component: ChartECharts }
