<script setup lang="ts">
import { type ChartSeries, useChartMark } from './chart'

interface ChartAreaProps {
  /** One area per series, stacked. */
  series: ChartSeries[]
}

// Drawn by the container's adapter: the part renders nothing itself.
defineOptions({ name: 'HChartArea', render: () => null })

const props = defineProps<ChartAreaProps>()
useChartMark('ChartArea', () => ({ kind: 'area', stacked: true, series: props.series }))
</script>
