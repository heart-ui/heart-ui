<script setup lang="ts">
import {
  GregorianCalendar,
  toCalendar,
  toCalendarDate,
  type DateValue,
} from '@internationalized/date'
import type { ClassValue } from 'clsx'
import {
  DatePickerField,
  DatePickerInput,
  DatePickerRoot,
  DatePickerTrigger,
  injectFieldRootContext,
} from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef } from 'vue'
import { Calendar } from '@/components/ui/calendar'
import { PopoverContent } from '@/components/ui/popover'
import { fireFormEvents } from '@/lib/form-control'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import {
  datePickerTriggerVariants,
  datePickerVariants,
  type DatePickerVariants,
} from './date-picker.variants'

interface DatePickerProps {
  size?: NonNullable<DatePickerVariants['size']>
  invalid?: boolean
  /** Earlier days are disabled in the calendar; a typed earlier date marks the field invalid. */
  min?: DateValue
  /** Later days are disabled in the calendar; a typed later date marks the field invalid. */
  max?: DateValue
  /** Disables more days (weekends, booked days); a typed one marks the field invalid. */
  isDateDisabled?: (date: DateValue) => boolean
  disabled?: boolean
  /** Submits the date as `YYYY-MM-DD` (Gregorian, whatever the value's calendar) in a hidden input. */
  name?: string
  required?: boolean
  triggerLabel?: string
  calendarLabel?: string
  previousLabel?: string
  nextLabel?: string
  dayLabel?: string
  monthLabel?: string
  yearLabel?: string
  /** Applied to the field's box; `id` goes to the hidden input, other attributes to the group. */
  class?: ClassValue
}

defineOptions({ name: 'HDatePicker', inheritAttrs: false })

const props = withDefaults(defineProps<DatePickerProps>(), {
  size: 'md',
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  name: undefined,
  triggerLabel: 'Open calendar',
  calendarLabel: 'Calendar',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  dayLabel: 'Day',
  monthLabel: 'Month',
  yearLabel: 'Year',
  class: undefined,
})
const model = defineModel<DateValue | undefined>()
const open = defineModel<boolean>('open', { default: false })
const attrs = useAttrs()

// The box takes the caller's dir, Reka's root the id and the hidden input the form; everything
// else goes to the group.
function groupAttrs() {
  return Object.fromEntries(
    Object.entries(attrs).filter(([key]) => !['id', 'dir', 'form'].includes(key)),
  )
}

const isDateDisabled = (date: DateValue) => props.isDateDisabled?.(date) ?? false
// The picker works by day: the field, the range check, `isDateDisabled` and the calendar all see
// the date without its time, which a comparison would otherwise count (the max day after midnight
// reads as later). A chosen day takes the value's time back.
const toDay = (date: DateValue | undefined) => (date ? toCalendarDate(date) : undefined)
const modelDay = computed(() => toDay(model.value))
const minDay = computed(() => toDay(props.min))
const maxDay = computed(() => toDay(props.max))
const outOfRange = (day: DateValue) =>
  (!!minDay.value && day.compare(minDay.value) < 0) ||
  (!!maxDay.value && day.compare(maxDay.value) > 0)

const fieldContext = injectFieldRootContext(null)
const isInvalid = computed(
  () =>
    props.invalid ||
    !!fieldContext?.invalid.value ||
    (!!modelDay.value && (outOfRange(modelDay.value) || isDateDisabled(modelDay.value))),
)

// At day granularity Reka's editable parts are these three; the era is shown as text, since
// Reka has no key handling for it.
const partLabels = computed<Record<string, string>>(() => ({
  day: props.dayLabel,
  month: props.monthLabel,
  year: props.yearLabel,
}))

// Reka's own hidden input writes the value's calendar fields as they are (a Japanese year 8 as
// 0008) and checks them against min and max in another calendar, so it gets no name, required,
// min or max; this one submits the Gregorian day, and the component judges the range itself.
const submitted = computed(() =>
  model.value ? toCalendar(toCalendarDate(model.value), new GregorianCalendar()).toString() : '',
)
// Reka's part type leaves out the era it renders for calendars with eras.
const isEra = (part: string) => part === 'era'
function focusFirstPart() {
  rootElement.value?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
}

const focused = ref(false)
function onFocusin(event: FocusEvent) {
  focused.value =
    (event.target as HTMLElement).getAttribute('data-reka-date-field-segment') !== 'trigger'
}

// Choosing a day closes the calendar; the chosen day pressed again keeps the date.
function choose(date: DateValue | undefined) {
  if (date) update(withModelTime(date))
  open.value = false
}
function withModelTime(day: DateValue) {
  const current = model.value
  if (!current || !('hour' in current)) return day
  return current.set({ era: day.era, year: day.year, month: day.month, day: day.day })
}

// A typed or chosen date fires the form events a native field does, so a FormField validates on
// it; a page's write to v-model fires none. Nothing fires when the parent keeps its value.
function update(next: DateValue | undefined) {
  const before = model.value
  model.value = next
  nextTick(() => {
    if (model.value !== before) fireFormEvents(rootElement.value ?? undefined)
  })
}

// Focus lands on the calendar's one focusable day: the chosen day, else today, else the first.
function focusDay(event: Event) {
  event.preventDefault()
  ;(event.target as HTMLElement)
    .querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]')
    ?.focus()
}

// Reka's field writes dir ("ltr" unless told otherwise; it ignores as-child) and turns ArrowLeft
// and ArrowRight by it. Our box writes only a dir the caller set; Reka, the popover and the
// calendar (in a portal, away from any local dir) get the computed direction, read again whenever
// a dir changes on the page.
const callerDir = () => attrs.dir as string | undefined
const rootId = () => attrs.id as string | undefined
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
</script>

<template>
  <div
    ref="root"
    :dir="callerDir()"
    data-slot="date-picker"
    :data-focused="focused && !props.disabled ? '' : undefined"
    :data-disabled="props.disabled ? '' : undefined"
    :class="cn(datePickerVariants({ size: props.size, invalid: isInvalid }), props.class)"
  >
    <DatePickerRoot
      :id="rootId()"
      v-model:open="open"
      :model-value="model"
      granularity="day"
      name=""
      :disabled="props.disabled"
      :dir="direction"
      @update:model-value="update"
    >
      <DatePickerField
        v-slot="{ segments }"
        v-bind="groupAttrs()"
        data-slot="date-picker-field"
        class="flex min-w-0 flex-1 items-center"
        @focusin="onFocusin"
        @focusout="focused = false"
      >
        <template v-for="(segment, index) in segments" :key="index">
          <DatePickerInput
            v-if="segment.part === 'literal'"
            part="literal"
            class="text-muted-foreground"
          >
            {{ segment.value }}
          </DatePickerInput>
          <span v-else-if="isEra(segment.part)" data-slot="date-picker-era" class="px-0.5">
            {{ segment.value }}
          </span>
          <DatePickerInput
            v-else
            :part="segment.part"
            :aria-label="partLabels[segment.part]"
            :aria-invalid="isInvalid ? 'true' : undefined"
            class="rounded-sm px-0.5 tabular-nums outline-hidden focus:bg-primary focus:text-primary-foreground data-placeholder:not-focus:text-subtle-foreground"
          >
            {{ segment.value }}
          </DatePickerInput>
        </template>
        <DatePickerTrigger
          :aria-label="props.triggerLabel"
          data-slot="date-picker-trigger"
          :class="datePickerTriggerVariants()"
        >
          <Icon name="chevron-down" class="size-4" />
        </DatePickerTrigger>
      </DatePickerField>
      <input
        v-if="props.name || props.required"
        class="sr-only"
        tabindex="-1"
        aria-hidden="true"
        autocomplete="off"
        data-slot="date-picker-input"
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
        @open-auto-focus="focusDay"
      >
        <Calendar
          :model-value="modelDay"
          :min="minDay"
          :max="maxDay"
          :is-date-disabled="isDateDisabled"
          :calendar-label="props.calendarLabel"
          :previous-label="props.previousLabel"
          :next-label="props.nextLabel"
          :dir="direction"
          @update:model-value="choose"
        />
      </PopoverContent>
    </DatePickerRoot>
  </div>
</template>
