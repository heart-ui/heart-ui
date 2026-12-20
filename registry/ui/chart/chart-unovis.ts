import type { ChartAdapter } from './chart'
import ChartUnovis from './ChartUnovis.vue'

/** The default adapter: draws the marks with Unovis. */
export const unovisAdapter: ChartAdapter = { name: 'unovis', component: ChartUnovis }
