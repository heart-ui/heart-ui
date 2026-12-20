<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { onBeforeUnmount } from 'vue'
import { useChartContext } from './chart'

interface ChartTooltipProps {
  /** Merged on the tooltip's content. */
  class?: ClassValue
}

// Drawn by the container's adapter: the part renders nothing itself.
defineOptions({ name: 'HChartTooltip', render: () => null })

const props = withDefaults(defineProps<ChartTooltipProps>(), { class: undefined })
const context = useChartContext('ChartTooltip')
const owner = Symbol('ChartTooltip')
context.setTooltip(owner, () => ({ class: props.class }))
onBeforeUnmount(() => context.unregister(owner))
</script>
