<script setup lang="ts">
import {
  GregorianCalendar,
  getLocalTimeZone,
  isSameDay,
  startOfMonth,
  toCalendar,
  toCalendarDate,
  today,
  type DateValue,
} from '@internationalized/date'
import type { ClassValue } from 'clsx'
import {
  DateRangePickerField,
  DateRangePickerInput,
  DateRangePickerRoot,
  DateRangePickerTrigger,
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeading,
  RangeCalendarRoot,
  injectFieldRootContext,
  type DateRange,
} from 'reka-ui'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useAttrs,
  useTemplateRef,
  watch,
} from 'vue'
import { Button, buttonVariants } from '@/components/ui/button'
import { PopoverContent } from '@/components/ui/popover'
import { fireFormEvents } from '@/lib/form-control'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import {
  dateRangePickerDayVariants,
  dateRangePickerTriggerVariants,
  dateRangePickerVariants,
  type DateRangePickerVariants,
  type DateRangePreset,
} from './date-range-picker.variants'

interface DateRangePickerProps {
  /** Ranges offered as buttons beside the calendar. */
  presets?: DateRangePreset[]
  size?: NonNullable<DateRangePickerVariants['size']>
  invalid?: boolean
  /** Earlier days are disabled in the calendar; a typed earlier end marks the field invalid. */
  min?: DateValue
  /** Later days are disabled in the calendar; a typed later end marks the field invalid. */
  max?: DateValue
  /** Disables more days (weekends, booked days); a typed range holding one marks the field invalid. */
  isDateDisabled?: (date: DateValue) => boolean
  disabled?: boolean
  /** Submits the range as `YYYY-MM-DD/YYYY-MM-DD` (Gregorian days) in a hidden input. */
  name?: string
  /** Blocks the form's submit until both ends are set. */
  required?: boolean
  startLabel?: string
  endLabel?: string
  dayLabel?: string
  monthLabel?: string
  yearLabel?: string
  triggerLabel?: string
  calendarLabel?: string
  previousLabel?: string
  nextLabel?: string
  presetsLabel?: string
  /** Applied to the field's box; `id` goes to the hidden input, other attributes to the group. */
  class?: ClassValue
}

defineOptions({ name: 'HDateRangePicker', inheritAttrs: false })

const props = withDefaults(defineProps<DateRangePickerProps>(), {
  presets: undefined,
  size: 'md',
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  name: undefined,
  startLabel: 'Start date',
  endLabel: 'End date',
  dayLabel: 'Day',
  monthLabel: 'Month',
  yearLabel: 'Year',
  triggerLabel: 'Open calendar',
  calendarLabel: 'Calendar',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  presetsLabel: 'Presets',
  class: undefined,
})
const model = defineModel<DateRange | undefined>()
const open = defineModel<boolean>('open', { default: false })
const attrs = useAttrs()

const empty: DateRange = Object.freeze({ start: undefined, end: undefined })
const range = computed(() => model.value ?? empty)

// The box takes the caller's dir, Reka's root the id and the hidden input the form; everything
// else goes to the group. Unlike its date field, Reka's range field doesn't read a FormField, so
// the group takes the field's label and description here, and Reka's hidden input its id.
const mergeIds = (...ids: unknown[]) => ids.filter(Boolean).join(' ') || undefined
function groupAttrs() {
  return {
    ...Object.fromEntries(
      Object.entries(attrs).filter(([key]) => !['id', 'dir', 'form'].includes(key)),
    ),
    'aria-labelledby': mergeIds(attrs['aria-labelledby'], fieldContext?.labelId.value),
    'aria-describedby': mergeIds(attrs['aria-describedby'], fieldContext?.describedBy.value),
  }
}

// Reka reads `isDateDisabled` once at setup; a stable wrapper lets it follow the current prop.
const isDateDisabled = (date: DateValue) => props.isDateDisabled?.(date) ?? false
// The picker works by day: the field's checks, `isDateDisabled` and the calendar all see each end
// without its time, which a comparison would otherwise count (the max day after midnight reads as
// later). Chosen days take each end's time back.
const toDay = (date: DateValue | undefined) => (date ? toCalendarDate(date) : undefined)
const startDay = computed(() => toDay(range.value.start))
const endDay = computed(() => toDay(range.value.end))
const minDay = computed(() => toDay(props.min))
const maxDay = computed(() => toDay(props.max))
const days = computed<DateRange>(() => ({ start: startDay.value, end: endDay.value }))

const outOfRange = (day: DateValue) =>
  (!!minDay.value && day.compare(minDay.value) < 0) ||
  (!!maxDay.value && day.compare(maxDay.value) > 0)
// The days between the ends are checked as the calendar does, which can't span a disabled day.
// The walk stops after ten years, so a stray typed year can't freeze the page.
const longestWalk = 3660
function holdsDisabledDay(start: DateValue, end: DateValue) {
  if (!props.isDateDisabled) return false
  let day = start
  for (let step = 0; step < longestWalk && day.compare(end) <= 0; step++) {
    if (isDateDisabled(day)) return true
    day = day.add({ days: 1 })
  }
  return false
}
function breaksLimits({ start, end }: DateRange) {
  for (const day of [start, end]) if (day && (outOfRange(day) || isDateDisabled(day))) return true
  if (!start || !end) return false
  return end.compare(start) < 0 || holdsDisabledDay(start, end)
}
const rangeInvalid = computed(() => breaksLimits(days.value))

const fieldContext = injectFieldRootContext(null)
const isInvalid = computed(
  () => props.invalid || !!fieldContext?.invalid.value || rangeInvalid.value,
)

// At day granularity Reka's editable parts are these three; the era is shown as text, since
// Reka has no key handling for it.
const partLabels = computed<Record<string, string>>(() => ({
  day: props.dayLabel,
  month: props.monthLabel,
  year: props.yearLabel,
}))
const halves = computed(
  () =>
    [
      { type: 'start', label: props.startLabel },
      { type: 'end', label: props.endLabel },
    ] as const,
)
// Reka's part type leaves out the era it renders for calendars with eras.
const isEra = (part: string) => part === 'era'

// Reka's own hidden input writes "start - end" from the values' raw calendar fields, so it gets no
// name or required; this one submits the Gregorian days as an ISO 8601 interval once both are set,
// and nothing for a range that ends before it starts, which isn't an interval.
const gregorian = (day: DateValue) => toCalendar(day, new GregorianCalendar()).toString()
const submitted = computed(() => {
  const start = startDay.value
  const end = endDay.value
  if (!start || !end || end.compare(start) < 0) return ''
  return `${gregorian(start)}/${gregorian(end)}`
})
function focusFirstPart() {
  rootElement.value?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
}

const focused = ref(false)
function onFocusin(event: FocusEvent) {
  focused.value =
    (event.target as HTMLElement).getAttribute('data-reka-date-field-segment') !== 'trigger'
}

const sameDay = (a: DateValue | undefined, b: DateValue | undefined) =>
  a && b ? isSameDay(a, b) : a === b
const sameRange = (a: DateRange, b: DateRange) => sameDay(a.start, b.start) && sameDay(a.end, b.end)
// The day is first put in the value's calendar system: `set` copies raw fields, so a Gregorian day
// set onto a Japanese value would name another year, or no era at all.
function withTime(day: DateValue, current: DateValue | undefined) {
  if (!current || !('hour' in current)) return day
  const local = toCalendar(day, current.calendar)
  return current.set({ era: local.era, year: local.year, month: local.month, day: local.day })
}

// The month shown. Reka keeps its own until a month button sets this; it reports every move.
const placeholder = ref<DateValue>()
// Escape in the calendar makes Reka restore the range it last completed, which a page write while
// open doesn't update; what it reports then is never chosen.
const restoring = ref(false)
// The calendar holds its own copy of the range, following its presses: Reka compares a new pick
// with the value it was given, so the same range picked again from a bound value would report
// nothing and leave the calendar open. It is seeded only with a whole, ordered range: Reka would
// finish a half one on the next press without checking the seeded end against the limits.
// Each opening starts again from the value, on the month of its start, else its one end.
const seed = ({ start, end }: DateRange) =>
  start && end && end.compare(start) >= 0 ? { start, end } : empty
const calendarRange = shallowRef<DateRange>(seed(days.value))
watch(days, (next) => (calendarRange.value = seed(next)))
watch(
  open,
  (isOpen) => {
    if (!isOpen) return
    restoring.value = false
    calendarRange.value = seed(days.value)
    placeholder.value = days.value.start ?? days.value.end
  },
  { immediate: true },
)
// The flag lasts to the end of the Escape's own task: Reka's restore flushes in microtasks before
// it, and an Escape something else kept from closing the calendar blocks no later pick.
function onCalendarKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  restoring.value = true
  setTimeout(() => (restoring.value = false))
}

// The calendar reports its first press too; only a range with both ends is chosen. The same range
// chosen again keeps the value.
function choose(next: DateRange | null) {
  calendarRange.value = next ?? empty
  if (restoring.value || !next?.start || !next.end) return
  const chosen = {
    start: withTime(next.start, range.value.start),
    end: withTime(next.end, range.value.end),
  }
  if (!sameRange(chosen, range.value)) update(chosen)
  open.value = false
}
// A preset is held to the limits the calendar keeps, and keeps each end's time as a pick does.
const isCurrent = (preset: DateRangePreset) => sameRange(preset.value, range.value)
const refused = computed(
  () =>
    new Set(
      (props.presets ?? []).filter((preset) =>
        breaksLimits({ start: toDay(preset.value.start), end: toDay(preset.value.end) }),
      ),
    ),
)
function applyPreset(preset: DateRangePreset) {
  const { start, end } = preset.value
  if (refused.value.has(preset)) return
  if (!isCurrent(preset))
    update({
      start: start && withTime(start, range.value.start),
      end: end && withTime(end, range.value.end),
    })
  open.value = false
}

// Reka's field echoes a range the page wrote, unless both ends are set, and sends back its own copy
// of an end the page rewrote as the same instant (`compare`), such as the same day in another type,
// calendar or zone. An end Reka would have kept, or on the same day, keeps the page's value, and an
// update with no end changed is dropped. A typed edit that changes anything changes a day.
const kept = (next: DateValue | undefined, mine: DateValue | undefined) =>
  next && mine ? isSameDay(next, mine) || mine.compare(next) === 0 : next === mine
function onFieldUpdate(next: DateRange) {
  const current = range.value
  const start = kept(next.start, current.start) ? current.start : next.start
  const end = kept(next.end, current.end) ? current.end : next.end
  if (start === current.start && end === current.end) return
  update({ start, end })
}

// A typed, chosen or preset range fires the form events a native field does, so a FormField
// validates on it; a page's write to v-model fires none. Nothing fires when the parent keeps its
// value.
function update(next: DateRange) {
  const before = model.value
  model.value = next
  nextTick(() => {
    if (model.value !== before) fireFormEvents(rootElement.value ?? undefined)
  })
}

// Focus lands on the calendar's one focusable day: the start, else today, else the first.
function focusDay(event: Event) {
  event.preventDefault()
  ;(event.target as HTMLElement)
    .querySelector<HTMLElement>('[data-slot="date-range-picker-day"][tabindex="0"]')
    ?.focus()
}

const monthsApart = (a: DateValue, b: DateValue) => startOfMonth(a).compare(startOfMonth(b))
const atStart = (shown: DateValue) => !!minDay.value && monthsApart(shown, minDay.value) <= 0
const atEnd = (shown: DateValue) => !!maxDay.value && monthsApart(shown, maxDay.value) >= 0
// Reka's own month buttons set `disabled` at an end, which drops focus to the page, and are named
// in English; these stay focusable with `aria-disabled`.
function page(shown: DateValue, months: number) {
  if (months < 0 ? atStart(shown) : atEnd(shown)) return
  placeholder.value = shown.add({ months })
}
const monthButton = cn(
  buttonVariants({ variant: 'ghost', size: 'md' }),
  'w-control-md px-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
)

// Today is decided in the browser when the calendar opens: the server's date can differ from the
// visitor's.
const todayDate = shallowRef<DateValue>()
const isCurrentDay = (day: DateValue) => !!todayDate.value && isSameDay(day, todayDate.value)
function readToday() {
  const now = today(getLocalTimeZone())
  if (!todayDate.value || now.compare(todayDate.value) !== 0) todayDate.value = now
}
function onOpen(event: Event) {
  readToday()
  focusDay(event)
}

// Reka's field writes dir ("ltr" unless told otherwise; it ignores as-child) and turns ArrowLeft
// and ArrowRight by it. Our box writes only a dir the caller set; Reka, the popover and the
// calendar (in a portal, away from any local dir) get the computed direction, read again whenever
// a dir changes on the page.
const callerDir = () => attrs.dir as string | undefined
const rootId = () => (attrs.id as string | undefined) ?? fieldContext?.fieldId.value
const formId = () => attrs.form as string | undefined
const rootElement = useTemplateRef<HTMLElement>('root')
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!rootElement.value) return
  direction.value = getComputedStyle(rootElement.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
onMounted(() => {
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
})
onBeforeUnmount(() => directionObserver?.disconnect())
const chevrons = computed(() =>
  direction.value === 'rtl'
    ? ({ previous: 'chevron-right', next: 'chevron-left' } as const)
    : ({ previous: 'chevron-left', next: 'chevron-right' } as const),
)
</script>

<template>
  <div
    ref="root"
    :dir="callerDir()"
    data-slot="date-range-picker"
    :data-focused="focused && !props.disabled ? '' : undefined"
    :data-disabled="props.disabled ? '' : undefined"
    :class="cn(dateRangePickerVariants({ size: props.size, invalid: isInvalid }), props.class)"
  >
    <DateRangePickerRoot
      :id="rootId()"
      v-model:open="open"
      :model-value="range"
      granularity="day"
      name=""
      :disabled="props.disabled"
      :dir="direction"
      @update:model-value="onFieldUpdate"
    >
      <DateRangePickerField
        v-slot="{ segments }"
        v-bind="groupAttrs()"
        data-slot="date-range-picker-field"
        class="flex min-w-0 flex-1 items-center"
        @focusin="onFocusin"
        @focusout="focused = false"
      >
        <template v-for="(half, halfIndex) in halves" :key="half.type">
          <!-- Punctuation between the halves, like the parts' separators; the groups' names say it. -->
          <span
            v-if="halfIndex > 0"
            aria-hidden="true"
            data-slot="date-range-picker-dash"
            class="px-1 text-muted-foreground"
            >–</span
          >
          <span role="group" :aria-label="half.label" class="flex items-center">
            <template v-for="(segment, index) in segments[half.type]" :key="index">
              <DateRangePickerInput
                v-if="segment.part === 'literal'"
                part="literal"
                :type="half.type"
                class="text-muted-foreground"
              >
                {{ segment.value }}
              </DateRangePickerInput>
              <span
                v-else-if="isEra(segment.part)"
                data-slot="date-range-picker-era"
                class="px-0.5"
              >
                {{ segment.value }}
              </span>
              <DateRangePickerInput
                v-else
                :part="segment.part"
                :type="half.type"
                :aria-label="partLabels[segment.part]"
                :aria-invalid="isInvalid ? 'true' : undefined"
                class="rounded-sm px-0.5 tabular-nums outline-hidden focus:bg-primary focus:text-primary-foreground data-placeholder:not-focus:text-subtle-foreground"
              >
                {{ segment.value }}
              </DateRangePickerInput>
            </template>
          </span>
        </template>
        <DateRangePickerTrigger
          :aria-label="props.triggerLabel"
          data-slot="date-range-picker-trigger"
          :class="dateRangePickerTriggerVariants()"
        >
          <Icon name="chevron-down" class="size-4" />
        </DateRangePickerTrigger>
      </DateRangePickerField>
      <input
        v-if="props.name || props.required"
        class="sr-only"
        tabindex="-1"
        aria-hidden="true"
        autocomplete="off"
        data-slot="date-range-picker-input"
        :name="props.name"
        :form="formId()"
        :required="props.required"
        :disabled="props.disabled"
        :value.attr="submitted"
        @focus="focusFirstPart"
      />
      <PopoverContent
        align="start"
        :dir="direction"
        :reference="rootElement ?? undefined"
        class="w-auto p-0"
        @open-auto-focus="onOpen"
      >
        <div class="flex flex-col sm:flex-row">
          <div
            v-if="props.presets?.length"
            role="group"
            :aria-label="props.presetsLabel"
            data-slot="date-range-picker-presets"
            class="flex flex-col gap-1 border-b border-border p-2 sm:border-e sm:border-b-0"
          >
            <Button
              v-for="(preset, index) in props.presets"
              :key="index"
              variant="ghost"
              size="sm"
              :disabled="refused.has(preset)"
              :aria-pressed="isCurrent(preset) ? 'true' : 'false'"
              class="justify-start aria-pressed:bg-muted"
              @click="applyPreset(preset)"
            >
              {{ preset.label }}
            </Button>
          </div>
          <RangeCalendarRoot
            v-slot="{ grid, weekDays, date }"
            :model-value="calendarRange"
            :placeholder="placeholder"
            :min-value="minDay"
            :max-value="maxDay"
            :is-date-disabled="isDateDisabled"
            :calendar-label="props.calendarLabel"
            :dir="direction"
            fixed-weeks
            prevent-deselect
            role="group"
            data-slot="date-range-picker-calendar"
            :data-complete="calendarRange.start && calendarRange.end ? '' : undefined"
            class="group/range relative flex flex-col gap-gap-sm p-3"
            @keydown.capture="onCalendarKeydown"
            @update:model-value="choose"
            @update:placeholder="placeholder = $event"
          >
            <div class="flex items-center justify-between gap-gap-sm">
              <button
                type="button"
                :aria-label="props.previousLabel"
                :aria-disabled="atStart(date) ? 'true' : undefined"
                :class="monthButton"
                @click="page(date, -1)"
              >
                <Icon :name="chevrons.previous" class="size-4" />
              </button>
              <RangeCalendarHeading
                data-slot="date-range-picker-heading"
                class="text-sm font-medium text-foreground"
              />
              <button
                type="button"
                :aria-label="props.nextLabel"
                :aria-disabled="atEnd(date) ? 'true' : undefined"
                :class="monthButton"
                @click="page(date, 1)"
              >
                <Icon :name="chevrons.next" class="size-4" />
              </button>
            </div>
            <RangeCalendarGrid
              v-for="month in grid"
              :key="month.value.toString()"
              role="grid"
              class="border-collapse"
            >
              <RangeCalendarGridHead>
                <RangeCalendarGridRow>
                  <RangeCalendarHeadCell
                    v-for="(weekDay, index) in weekDays"
                    :key="index"
                    class="w-control-md pb-1 text-xs font-normal text-muted-foreground"
                  >
                    {{ weekDay }}
                  </RangeCalendarHeadCell>
                </RangeCalendarGridRow>
              </RangeCalendarGridHead>
              <RangeCalendarGridBody>
                <RangeCalendarGridRow v-for="week in month.rows" :key="week[0]!.toString()">
                  <RangeCalendarCell
                    v-for="day in week"
                    :key="day.toString()"
                    :date="day"
                    class="p-0"
                  >
                    <RangeCalendarCellTrigger
                      v-slot="{ dayValue }"
                      :day="day"
                      :month="month.value"
                      :aria-current="isCurrentDay(day) ? 'date' : undefined"
                      :data-today="isCurrentDay(day) ? '' : undefined"
                      data-slot="date-range-picker-day"
                      :class="dateRangePickerDayVariants()"
                    >
                      {{ dayValue }}
                      <span
                        v-if="isCurrentDay(day)"
                        aria-hidden="true"
                        class="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-0.5 w-3 rounded-full bg-current"
                      />
                    </RangeCalendarCellTrigger>
                  </RangeCalendarCell>
                </RangeCalendarGridRow>
              </RangeCalendarGridBody>
            </RangeCalendarGrid>
          </RangeCalendarRoot>
        </div>
      </PopoverContent>
    </DateRangePickerRoot>
  </div>
</template>
