<script setup lang="ts">
import {
  getLocalTimeZone,
  isSameDay,
  startOfMonth,
  today,
  type DateValue,
} from '@internationalized/date'
import type { ClassValue } from 'clsx'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeading,
  CalendarRoot,
} from 'reka-ui'
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useAttrs,
  useTemplateRef,
} from 'vue'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import { calendarDayVariants, calendarVariants } from './calendar.variants'

interface CalendarProps {
  /** Days before it are disabled, and the previous button stops at its month. */
  min?: DateValue
  /** Days after it are disabled, and the next button stops at its month. */
  max?: DateValue
  /** Disables more days (weekends, booked days). */
  isDateDisabled?: (date: DateValue) => boolean
  disabled?: boolean
  /** The calendar's accessible name, read before the month shown. */
  calendarLabel?: string
  previousLabel?: string
  nextLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HCalendar', inheritAttrs: false })

const props = withDefaults(defineProps<CalendarProps>(), {
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  calendarLabel: 'Calendar',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  class: undefined,
})
const model = defineModel<DateValue | undefined>()
const attrs = useAttrs()

// The month shown. Reka keeps its own until a month button sets this; it reports every move.
const placeholder = ref<DateValue>()

// Reka reads `isDateDisabled` once at setup; a stable wrapper lets it follow the current prop.
const isDateDisabled = (date: DateValue) => props.isDateDisabled?.(date) ?? false

// Today is decided in the browser after mount: the server's date can differ from the visitor's,
// and a mark rendered there wouldn't match on hydration.
const todayDate = shallowRef<DateValue>()
const isCurrentDay = (day: DateValue) => !!todayDate.value && isSameDay(day, todayDate.value)
// Read again whenever the calendar is used, so a page left open past midnight catches up.
function readToday() {
  const now = today(getLocalTimeZone())
  if (!todayDate.value || now.compare(todayDate.value) !== 0) todayDate.value = now
}

const monthsApart = (a: DateValue, b: DateValue) => startOfMonth(a).compare(startOfMonth(b))
const atStart = (shown: DateValue) => !!props.min && monthsApart(shown, props.min) <= 0
const atEnd = (shown: DateValue) => !!props.max && monthsApart(shown, props.max) >= 0

// Reka's own month buttons set `disabled` at an end, which drops focus to the page, and are named
// in English; these stay focusable with `aria-disabled`.
function page(shown: DateValue, months: number) {
  if (props.disabled || (months < 0 ? atStart(shown) : atEnd(shown))) return
  placeholder.value = shown.add({ months })
}

// Reka writes dir="ltr" on its root unless told otherwise and turns the arrow keys by it. Our
// element writes only a dir the caller set; Reka gets the computed direction, read again whenever
// a dir changes on the page.
// Reka renders a hidden label after its root's content, which with as-child lands beside the element
// it renders onto: our own root holds both, so the component has one element and the label a
// positioned ancestor.
const callerDir = () => attrs.dir as string | undefined
const rootElement = useTemplateRef<HTMLElement>('root')
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!rootElement.value) return
  direction.value = getComputedStyle(rootElement.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
onMounted(() => {
  readToday()
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
})
onBeforeUnmount(() => directionObserver?.disconnect())
function onUse() {
  readToday()
  readDirection()
}

const chevrons = computed(() =>
  direction.value === 'rtl'
    ? ({ previous: 'chevron-right', next: 'chevron-left' } as const)
    : ({ previous: 'chevron-left', next: 'chevron-right' } as const),
)
const monthButton = cn(
  buttonVariants({ variant: 'ghost', size: 'md' }),
  'w-control-md px-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
)
</script>

<template>
  <div
    ref="root"
    v-bind="attrs"
    :dir="callerDir()"
    :data-disabled="props.disabled ? '' : undefined"
    data-slot="calendar"
    :class="cn(calendarVariants(), props.class)"
    @pointerenter="onUse"
    @focusin="onUse"
  >
    <CalendarRoot
      v-slot="{ grid, weekDays, date }"
      v-model="model"
      :placeholder="placeholder"
      :min-value="props.min"
      :max-value="props.max"
      :is-date-disabled="isDateDisabled"
      :disabled="props.disabled"
      :calendar-label="props.calendarLabel"
      :dir="direction"
      fixed-weeks
      as-child
      @update:placeholder="placeholder = $event"
    >
      <div
        :dir="undefined"
        role="group"
        data-slot="calendar-group"
        class="flex flex-col gap-gap-sm p-3"
      >
        <div class="flex items-center justify-between gap-gap-sm">
          <button
            type="button"
            :aria-label="props.previousLabel"
            :aria-disabled="atStart(date) ? 'true' : undefined"
            :disabled="props.disabled"
            :class="monthButton"
            @click="page(date, -1)"
          >
            <Icon :name="chevrons.previous" class="size-4" />
          </button>
          <CalendarHeading
            data-slot="calendar-heading"
            class="text-sm font-medium text-foreground"
          />
          <button
            type="button"
            :aria-label="props.nextLabel"
            :aria-disabled="atEnd(date) ? 'true' : undefined"
            :disabled="props.disabled"
            :class="monthButton"
            @click="page(date, 1)"
          >
            <Icon :name="chevrons.next" class="size-4" />
          </button>
        </div>
        <CalendarGrid
          v-for="month in grid"
          :key="month.value.toString()"
          role="grid"
          class="border-collapse"
        >
          <CalendarGridHead>
            <CalendarGridRow>
              <CalendarHeadCell
                v-for="(weekDay, index) in weekDays"
                :key="index"
                class="w-control-md pb-1 text-xs font-normal text-muted-foreground"
              >
                {{ weekDay }}
              </CalendarHeadCell>
            </CalendarGridRow>
          </CalendarGridHead>
          <CalendarGridBody>
            <CalendarGridRow v-for="week in month.rows" :key="week[0]!.toString()">
              <CalendarCell v-for="day in week" :key="day.toString()" :date="day" class="p-0">
                <CalendarCellTrigger
                  v-slot="{ dayValue }"
                  :day="day"
                  :month="month.value"
                  :aria-current="isCurrentDay(day) ? 'date' : undefined"
                  :data-today="isCurrentDay(day) ? '' : undefined"
                  data-slot="calendar-day"
                  :class="calendarDayVariants()"
                >
                  {{ dayValue }}
                  <span
                    v-if="isCurrentDay(day)"
                    aria-hidden="true"
                    data-slot="calendar-today-mark"
                    class="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-0.5 w-3 rounded-full bg-current"
                  />
                </CalendarCellTrigger>
              </CalendarCell>
            </CalendarGridRow>
          </CalendarGridBody>
        </CalendarGrid>
      </div>
    </CalendarRoot>
  </div>
</template>
