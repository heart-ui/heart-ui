<script setup lang="ts">
import { isWeekend, parseDate, type DateValue } from '@internationalized/date'
import { shallowRef } from 'vue'
import { Label } from '@/components/ui/label'
import { DateRangePicker, type DateRange } from '.'

// Fixed dates, so the baselines don't change from day to day.
const stay = shallowRef<DateRange>({
  start: parseDate('2026-12-14'),
  end: parseDate('2026-12-18'),
})
const period = shallowRef<DateRange>({
  start: parseDate('2026-11-14'),
  end: parseDate('2026-12-13'),
})
const leave = shallowRef<DateRange>({ start: undefined, end: undefined })
const weekend = (date: DateValue) => isWeekend(date, 'en-US')
const presets = [
  {
    label: 'Last 7 days',
    value: { start: parseDate('2026-12-07'), end: parseDate('2026-12-13') },
  },
  {
    label: 'Last 30 days',
    value: { start: parseDate('2026-11-14'), end: parseDate('2026-12-13') },
  },
  {
    label: 'This month',
    value: { start: parseDate('2026-12-01'), end: parseDate('2026-12-31') },
  },
]
</script>

<template>
  <div class="flex max-w-96 flex-col gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-sm">
      <Label id="stay-label" for="stay">Office booking</Label>
      <DateRangePicker
        id="stay"
        v-model="stay"
        aria-labelledby="stay-label"
        aria-describedby="stay-hint"
        calendar-label="Office booking"
        :min="parseDate('2026-12-08')"
        :max="parseDate('2027-01-29')"
        :is-date-disabled="weekend"
      />
      <span id="stay-hint" class="text-sm text-muted-foreground">Weekdays only</span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="period-label" for="period">Report period</Label>
      <DateRangePicker
        id="period"
        v-model="period"
        :presets="presets"
        size="sm"
        aria-labelledby="period-label"
      />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="leave-label" for="leave">Leave</Label>
      <DateRangePicker id="leave" v-model="leave" size="lg" aria-labelledby="leave-label" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="trip-label" for="trip">Trip</Label>
      <DateRangePicker
        id="trip"
        :model-value="{ start: parseDate('2026-12-21'), end: parseDate('2026-12-18') }"
        invalid
        aria-labelledby="trip-label"
        aria-describedby="trip-error"
      />
      <span id="trip-error" class="text-sm text-danger">The trip ends before it starts</span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="term-label" for="term">Contract term</Label>
      <DateRangePicker
        id="term"
        :model-value="{ start: parseDate('2026-01-01'), end: parseDate('2026-12-31') }"
        disabled
        aria-labelledby="term-label"
      />
    </div>
  </div>
</template>
