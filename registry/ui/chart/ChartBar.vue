<script setup lang="ts">
import { type ChartSeries, useChartMark } from './chart'

interface ChartBarProps {
  /** One bar per row and series. */
  series: ChartSeries[]
  /** Stacks the series in one bar per row, instead of side by side. */
  stacked?: boolean
}

// Drawn by the container's adapter: the part renders nothing itself.
defineOptions({ name: 'HChartBar', render: () => null })

const props = withDefaults(defineProps<ChartBarProps>(), { stacked: false })
useChartMark('ChartBar', () => ({ kind: 'bar', stacked: props.stacked, series: props.series }))
</script>
