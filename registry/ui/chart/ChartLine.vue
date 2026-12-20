<script setup lang="ts">
import { type ChartSeries, useChartMark } from './chart'

interface ChartLineProps {
  /** One line per series. */
  series: ChartSeries[]
}

// Drawn by the container's adapter: the part renders nothing itself.
defineOptions({ name: 'HChartLine', render: () => null })

const props = defineProps<ChartLineProps>()
useChartMark('ChartLine', () => ({ kind: 'line', stacked: false, series: props.series }))
</script>
