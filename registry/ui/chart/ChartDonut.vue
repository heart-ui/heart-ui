<script setup lang="ts">
import { type ChartSeries, useChartMark } from './chart'

interface ChartDonutProps {
  /** The field each slice's size comes from. */
  series: ChartSeries
}

// Drawn by the container's adapter: the part renders nothing itself.
defineOptions({ name: 'HChartDonut', render: () => null })

const props = defineProps<ChartDonutProps>()
useChartMark('ChartDonut', () => ({ kind: 'donut', stacked: false, series: [props.series] }))
</script>
