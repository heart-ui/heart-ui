<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed } from 'vue'
import { cn } from '@/lib/utils/utils'
import { chartBackground, chartColorAt, useChartContext } from './chart'

interface ChartLegendProps {
  class?: ClassValue
}

defineOptions({ name: 'HChartLegend' })

const props = withDefaults(defineProps<ChartLegendProps>(), { class: undefined })
const context = useChartContext('ChartLegend')

const items = computed(() => {
  const marks = context.marks.value
  if (marks[0]?.kind === 'donut')
    return context.data.value.map((row, at) => ({
      label: context.indexFormat.value(row[context.index.value]),
      color: chartColorAt(at),
    }))
  return marks.flatMap((mark) => mark.series)
})
</script>

<template>
  <!-- After mount, as the marks it lists register after the container rendered. -->
  <ul
    v-if="context.mounted.value"
    data-slot="chart-legend"
    :class="
      cn(
        'flex flex-wrap items-center gap-x-gap-md gap-y-gap-sm text-sm text-muted-foreground',
        props.class,
      )
    "
  >
    <li v-for="(item, at) in items" :key="at" class="flex min-w-0 items-center gap-gap-sm">
      <span
        data-slot="chart-legend-swatch"
        aria-hidden="true"
        :class="cn('size-3 shrink-0 rounded-sm', chartBackground[item.color])"
      />
      <span class="min-w-0 wrap-anywhere">{{ item.label }}</span>
    </li>
  </ul>
</template>
