<script setup lang="ts">
import { DateFormatter, isWeekend, parseDate, type DateValue } from '@internationalized/date'
import { shallowRef } from 'vue'
import { Calendar } from '.'

// Fixed dates, so the baselines don't change from day to day.
const delivery = shallowRef<DateValue | undefined>(parseDate('2026-12-16'))
const appointment = shallowRef<DateValue | undefined>()
const weekdaysOnly = (date: DateValue) => isWeekend(date, 'en-US')
const longDate = new DateFormatter('en-US', { dateStyle: 'long', timeZone: 'UTC' })
</script>

<template>
  <div class="flex flex-wrap items-start gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-sm">
      <span class="text-sm font-medium text-foreground">Delivery date</span>
      <Calendar
        v-model="delivery"
        calendar-label="Delivery date"
        :min="parseDate('2026-12-08')"
        :max="parseDate('2027-01-29')"
        :is-date-disabled="weekdaysOnly"
        class="rounded-lg border border-border"
      />
      <span class="text-sm text-muted-foreground">
        {{ delivery ? longDate.format(delivery.toDate('UTC')) : 'No date chosen' }}
      </span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <span class="text-sm font-medium text-foreground">Appointment</span>
      <Calendar
        v-model="appointment"
        calendar-label="Appointment"
        class="rounded-lg border border-border"
      />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <span class="text-sm font-medium text-foreground">Last visit (bookings closed)</span>
      <Calendar
        :model-value="parseDate('2026-11-20')"
        calendar-label="Last visit"
        disabled
        class="rounded-lg border border-border"
      />
    </div>
  </div>
</template>
