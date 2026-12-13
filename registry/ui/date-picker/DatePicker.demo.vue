<script setup lang="ts">
import { isWeekend, parseDate, type DateValue } from '@internationalized/date'
import { shallowRef } from 'vue'
import { Label } from '@/components/ui/label'
import { DatePicker } from '.'

// Fixed dates, so the baselines don't change from day to day.
const delivery = shallowRef<DateValue | undefined>(parseDate('2026-12-16'))
const start = shallowRef<DateValue | undefined>()
const weekend = (date: DateValue) => isWeekend(date, 'en-US')
</script>

<template>
  <div class="flex max-w-80 flex-col gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-sm">
      <Label id="delivery-label" for="delivery">Delivery date</Label>
      <DatePicker
        id="delivery"
        v-model="delivery"
        aria-labelledby="delivery-label"
        aria-describedby="delivery-hint"
        calendar-label="Delivery date"
        :min="parseDate('2026-12-08')"
        :max="parseDate('2027-01-29')"
        :is-date-disabled="weekend"
      />
      <span id="delivery-hint" class="text-sm text-muted-foreground">Weekdays only</span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="start-label" for="start">Start date</Label>
      <DatePicker id="start" v-model="start" size="sm" aria-labelledby="start-label" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="renewal-label" for="renewal">Renewal date</Label>
      <DatePicker
        id="renewal"
        :model-value="parseDate('2026-01-04')"
        size="lg"
        invalid
        aria-labelledby="renewal-label"
        aria-describedby="renewal-error"
      />
      <span id="renewal-error" class="text-sm text-danger">The renewal date has passed</span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label id="signed-label" for="signed">Signed on</Label>
      <DatePicker
        id="signed"
        :model-value="parseDate('2026-11-20')"
        disabled
        aria-labelledby="signed-label"
      />
    </div>
  </div>
</template>
