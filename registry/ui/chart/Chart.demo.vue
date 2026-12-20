<script setup lang="ts">
import { ChartBar, ChartContainer, ChartDonut, ChartLegend, ChartLine, ChartTooltip } from '.'

const revenue = [
  { month: 'July', revenue: 46553, costs: 31200 },
  { month: 'August', revenue: 42108, costs: 30450 },
  { month: 'September', revenue: 49684, costs: 32980 },
  { month: 'October', revenue: 51207, costs: 33410 },
  { month: 'November', revenue: 53849, costs: 34120 },
  { month: 'December', revenue: 59023, costs: 36870 },
]
const channels = [
  { channel: 'Direct', share: 42 },
  { channel: 'Partners', share: 27 },
  { channel: 'Marketplace', share: 18 },
  { channel: 'Other', share: 13 },
]
// Fixed locale, so the screenshots never change between machines.
const euros = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
})
const percent = (value: number) => `${value}%`
</script>

<template>
  <div class="grid gap-gap-lg md:grid-cols-2">
    <ChartContainer
      :data="revenue"
      index="month"
      label="Revenue and costs by month, in euros"
      :index-format="(value) => String(value).slice(0, 3)"
      :value-format="euros.format"
    >
      <ChartBar :series="[{ key: 'revenue', label: 'Revenue' }]" />
      <!-- chart-2 differs from chart-1 by hue alone; a line drawn over bars takes a color apart. -->
      <ChartLine :series="[{ key: 'costs', label: 'Costs', color: 4 }]" />
      <ChartTooltip />
      <ChartLegend />
    </ChartContainer>
    <ChartContainer
      :data="channels"
      index="channel"
      label="Revenue share by channel"
      :value-format="percent"
    >
      <ChartDonut :series="{ key: 'share', label: 'Share' }" />
      <ChartTooltip />
      <ChartLegend />
    </ChartContainer>
  </div>
</template>
