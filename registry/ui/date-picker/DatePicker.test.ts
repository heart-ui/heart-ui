import {
  BuddhistCalendar,
  CalendarDate,
  CalendarDateTime,
  GregorianCalendar,
  JapaneseCalendar,
  getLocalTimeZone,
  parseDate,
  parseZonedDateTime,
  toCalendar,
  toCalendarDate,
  today,
  type DateValue,
} from '@internationalized/date'
import { ConfigProvider } from 'reka-ui'
import { page, userEvent } from 'vitest/browser'
import { afterEach, describe, expect, it } from 'vitest'
import {
  h,
  nextTick,
  ref,
  shallowReactive,
  shallowRef,
  vShow,
  withDirectives,
  type VNode,
} from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  press,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Form, FormDescription, FormField, FormLabel, type FormError } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { fluent } from '../../lib/icon'
import { DatePicker } from '.'

afterEach(unmountAll)

type Value = DateValue | undefined

/** A picker bound to a ref, recording every update; `wrap` puts it inside a provider or page. */
function bound(
  initial: Value,
  props: Record<string, unknown> = {},
  wrap: (picker: () => VNode) => VNode = (picker) =>
    h('div', { class: 'p-4' }, [h('span', { id: 'due-label' }, 'Due date'), picker()]),
) {
  const value = shallowRef<Value>(initial)
  const updates: Value[] = []
  const opens: boolean[] = []
  const root = render(() =>
    wrap(() =>
      h(DatePicker, {
        modelValue: value.value,
        'onUpdate:modelValue': (next: Value) => {
          updates.push(next)
          value.value = next
        },
        'onUpdate:open': (next: boolean) => opens.push(next),
        'aria-labelledby': 'due-label',
        ...props,
      }),
    ),
  )
  return { root, value, updates, opens }
}

const december16 = () => parseDate('2026-12-16')
const box = (root: Element) => root.querySelector<HTMLElement>('[data-slot="date-picker"]')!
const group = () => page.getByRole('group', { name: 'Due date' })
const part = (name: string) => page.getByRole('spinbutton', { name, exact: true })
const parts = (root: Element) => [...root.querySelectorAll<HTMLElement>('[role="spinbutton"]')]
const trigger = () => page.getByRole('button', { name: 'Open calendar', exact: true })
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const day = (iso: string) =>
  document.querySelector<HTMLElement>(`[data-slot="calendar-day"][data-value="${iso}"]`)!
const focusedValue = () => document.activeElement?.getAttribute('data-value')
const asString = (value: Value) => value && toCalendar(value, new GregorianCalendar()).toString()
const draws = (element: Element | null, name: keyof typeof fluent) =>
  element?.querySelector('svg path')?.getAttribute('d') ===
  /d="([^"]+)"/.exec(fluent[name].body)![1]
const settled = () => Promise.all(document.getAnimations().map((animation) => animation.finished))

/** The colour a token utility paints, read from a probe element. */
function tokenColour(
  utility: string,
  property: 'borderTopColor' | 'backgroundColor' | 'color' = 'borderTopColor',
) {
  const probe = document.createElement('span')
  probe.className = `border ${utility}`
  document.body.append(probe)
  const colour = getComputedStyle(probe)[property]
  probe.remove()
  return colour
}

async function open() {
  await trigger().click()
  await expect.poll(dialog).not.toBeNull()
  await settled()
}

describe('DatePicker', () => {
  describe('field', () => {
    it('is a named group of spinbuttons in the locale order, with a calendar button', async () => {
      const { root } = bound(december16())
      await expect.element(group()).toBeInTheDocument()
      expect(parts(root).map((element) => element.getAttribute('aria-label'))).toEqual([
        'Month',
        'Day',
        'Year',
      ])
      await expect.element(part('Month')).toHaveAttribute('aria-valuenow', '12')
      await expect.element(part('Day')).toHaveAttribute('aria-valuenow', '16')
      await expect.element(part('Year')).toHaveAttribute('aria-valuenow', '2026')
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
    })

    it('marks the focused part primary on primary-foreground', async () => {
      const { root } = bound(december16())
      ;(part('Day').element() as HTMLElement).focus()
      await settled()
      const style = getComputedStyle(parts(root)[1]!)
      expect(style.backgroundColor).toBe(tokenColour('bg-primary', 'backgroundColor'))
      expect(style.color).toBe(tokenColour('text-primary-foreground', 'color'))
    })

    it('takes its names from the label props', async () => {
      bound(december16(), {
        dayLabel: 'Tag',
        monthLabel: 'Monat',
        yearLabel: 'Jahr',
        triggerLabel: 'Kalender öffnen',
      })
      await expect.element(part('Tag')).toBeInTheDocument()
      await expect.element(part('Monat')).toBeInTheDocument()
      await expect.element(part('Jahr')).toBeInTheDocument()
      await expect
        .element(page.getByRole('button', { name: 'Kalender öffnen' }))
        .toBeInTheDocument()
    })
  })

  describe('typing', () => {
    it('emits a whole typed date, and undefined when a part is emptied', async () => {
      const { updates } = bound(undefined)
      await part('Month').click()
      await userEvent.keyboard('12162026')
      await expect.poll(() => asString(updates.at(-1))).toBe('2026-12-16')
      expect(updates.at(-1)).toBeInstanceOf(CalendarDate)
      await part('Day').click()
      await press('Backspace')
      await expect.poll(() => asString(updates.at(-1))).toBe('2026-12-01')
      await press('Backspace')
      await expect.poll(() => updates.at(-1)).toBeUndefined()
    })
  })

  describe('opening', () => {
    it('opens the calendar on the chosen day and closes on Escape', async () => {
      const { opens } = bound(december16())
      await open()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      await expect
        .element(page.getByRole('group', { name: 'Calendar, December 2026' }))
        .toBeInTheDocument()
      expect(focusedValue()).toBe('2026-12-16')
      expect(opens).toEqual([true])
      await press('Escape')
      await expect.poll(dialog).toBeNull()
      expect(document.activeElement).toBe(trigger().element())
      expect(opens).toEqual([true, false])
    })

    it("focuses today's date when empty", async () => {
      bound(undefined, { calendarLabel: 'Due' })
      await open()
      expect(focusedValue()).toBe(today(getLocalTimeZone()).toString())
    })
  })

  describe('choosing', () => {
    it('emits a clicked day, closes and returns focus to the button', async () => {
      const { updates } = bound(december16())
      await open()
      await userEvent.click(day('2026-12-18'))
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asString)).toEqual(['2026-12-18'])
      expect(document.activeElement).toBe(trigger().element())
      await expect.element(part('Day')).toHaveAttribute('aria-valuenow', '18')
    })

    it('chooses by keyboard', async () => {
      const { updates } = bound(december16())
      ;(trigger().element() as HTMLElement).focus()
      await press('Enter')
      await expect.poll(focusedValue).toBe('2026-12-16')
      await press('ArrowRight')
      await press('Enter')
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asString)).toEqual(['2026-12-17'])
    })

    it('keeps the date when the chosen day is chosen again', async () => {
      const { updates } = bound(december16())
      await open()
      await userEvent.click(day('2026-12-16'))
      await expect.poll(dialog).toBeNull()
      expect(updates).toEqual([])
      await expect.element(part('Day')).toHaveAttribute('aria-valuenow', '16')
    })
  })

  describe('limits', () => {
    const limits = {
      min: parseDate('2026-12-08'),
      max: parseDate('2026-12-20'),
      isDateDisabled: (date: DateValue) => date.compare(parseDate('2026-12-19')) === 0,
    }

    it('disables days outside min, max and isDateDisabled in the calendar', async () => {
      bound(december16(), limits)
      await open()
      for (const iso of ['2026-12-07', '2026-12-21', '2026-12-19'])
        expect(day(iso).getAttribute('aria-disabled'), iso).toBe('true')
      expect(day('2026-12-18').getAttribute('aria-disabled')).toBeNull()
    })

    it('gives the open calendar the day of a value with a time, and keeps the time', async () => {
      const { updates } = bound(new CalendarDateTime(2026, 12, 16, 18, 15), limits)
      await open()
      expect(day('2026-12-20').getAttribute('aria-disabled')).toBeNull()
      expect(day('2026-12-19').getAttribute('aria-disabled')).toBe('true')
      expect(
        page
          .getByRole('button', { name: 'Previous month' })
          .element()
          .getAttribute('aria-disabled'),
      ).toBe('true')
      await userEvent.click(day('2026-12-18'))
      await expect.poll(() => updates.length).toBe(1)
      expect(updates[0]!.toString()).toBe('2026-12-18T18:15:00')
    })

    it.each([
      [
        'a Japanese date-time',
        () => toCalendar(new CalendarDateTime(2026, 12, 16, 18, 15), new JapaneseCalendar()),
        'japanese',
      ],
      ['a zoned date-time', () => parseZonedDateTime('2026-12-16T18:15[Asia/Tokyo]'), 'gregory'],
    ])('keeps the time and calendar of %s on a chosen day', async (_, make, calendar) => {
      const { updates } = bound(make())
      await open()
      await userEvent.click(day('2026-12-18'))
      await expect.poll(() => updates.length).toBe(1)
      const chosen = updates[0]!
      expect(chosen.calendar.identifier).toBe(calendar)
      expect(asString(toCalendarDate(chosen))).toBe('2026-12-18')
      expect('hour' in chosen && chosen.hour).toBe(18)
      expect('minute' in chosen && chosen.minute).toBe(15)
    })

    it('puts a day from a calendar in another system onto the value as the same day', async () => {
      const value = shallowRef<Value>()
      const updates: Value[] = []
      render(() =>
        h(ConfigProvider, { locale: 'ja-JP-u-ca-japanese' }, () => [
          h(DatePicker, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value) => {
              updates.push(next)
              value.value = next
            },
            'aria-label': 'Due',
          }),
        ]),
      )
      await open()
      // The page writes a Gregorian date-time while the calendar, opened empty, is Japanese.
      const now = today(getLocalTimeZone())
      value.value = new CalendarDateTime(now.year, now.month, now.day, 9, 30)
      await nextTick()
      const tomorrow = now.add({ days: 1 })
      await userEvent.click(day(tomorrow.toString()))
      await expect.poll(() => updates.length).toBe(1)
      expect(updates[0]!.toString()).toBe(`${tomorrow.toString()}T09:30:00`)
    })

    it('judges a value with a time by its day in isDateDisabled', async () => {
      const seen: string[] = []
      const { root } = bound(new CalendarDateTime(2026, 12, 19, 18, 15), {
        ...limits,
        isDateDisabled: (date: DateValue) => {
          seen.push(date.toString())
          return limits.isDateDisabled(date)
        },
      })
      await nextTick()
      for (const element of parts(root)) expect(element.getAttribute('aria-invalid')).toBe('true')
      expect(seen).toContain('2026-12-19')
      expect(seen.some((text) => text.includes('T'))).toBe(false)
    })

    it.each([
      ['before min', '12072026', true],
      ['after max', '12212026', true],
      ['disabled', '12192026', true],
      ['inside', '12182026', false],
    ])('marks a typed date %s', async (_, keys, invalid) => {
      const { root } = bound(undefined, limits)
      await part('Month').click()
      await userEvent.keyboard(keys)
      await expect.poll(() => parts(root)[2]!.getAttribute('aria-valuenow')).toBe('2026')
      for (const element of parts(root))
        expect(element.getAttribute('aria-invalid')).toBe(invalid ? 'true' : null)
      // The border eases its colour; read the settled one.
      await settled()
      expect(getComputedStyle(box(root)).borderTopColor === tokenColour('border-danger')).toBe(
        invalid,
      )
    })
  })

  describe('size and invalid', () => {
    it.each(['sm', 'md', 'lg'] as const)("has input's height at %s", async (size) => {
      const root = render(() =>
        h('div', [
          h(Input, { size, 'aria-label': 'Reference' }),
          h(DatePicker, { size, 'aria-label': 'Due' }),
        ]),
      )
      await nextTick()
      const input = root.querySelector<HTMLElement>('[data-slot="input"]')!
      expect(box(root).getBoundingClientRect().height).toBe(input.getBoundingClientRect().height)
    })

    it('puts the button at the trailing edge, as tall as the box', async () => {
      const root = render(() =>
        h('div', { class: 'w-80' }, [
          h(DatePicker, { modelValue: december16(), 'aria-label': 'Due' }),
        ]),
      )
      await nextTick()
      const outer = box(root).getBoundingClientRect()
      const button = root
        .querySelector<HTMLElement>('[data-slot="date-picker-trigger"]')!
        .getBoundingClientRect()
      const border = Number.parseFloat(getComputedStyle(box(root)).borderTopWidth)
      expect(button.right).toBeCloseTo(outer.right - border, 0)
      expect(button.height).toBeCloseTo(outer.height - 2 * border, 0)
      expect(button.width).toBeCloseTo(button.height, 0)
    })

    it('shows invalid with the danger border and aria-invalid on each part', async () => {
      const { root } = bound(december16(), { invalid: true })
      await nextTick()
      expect(getComputedStyle(box(root)).borderTopColor).toBe(tokenColour('border-danger'))
      for (const element of parts(root)) expect(element.getAttribute('aria-invalid')).toBe('true')
    })
  })

  describe('disabled', () => {
    it('takes no focus and opens nothing', async () => {
      const root = render(() =>
        h('div', [
          h('button', { id: 'before' }, 'Before'),
          h(DatePicker, { modelValue: december16(), disabled: true, 'aria-label': 'Due' }),
          h('button', { id: 'after' }, 'After'),
        ]),
      )
      await nextTick()
      document.getElementById('before')!.focus()
      await tab()
      expect(document.activeElement?.id).toBe('after')
      const button = root.querySelector<HTMLButtonElement>('[data-slot="date-picker-trigger"]')!
      expect(button.disabled).toBe(true)
      await userEvent.click(button, { force: true })
      await nextTick()
      expect(dialog()).toBeNull()
    })
  })

  describe('forms', () => {
    it('submits the date under its name', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      const root = render(() =>
        h(DatePicker, {
          modelValue: december16(),
          name: 'due',
          required: true,
          'aria-label': 'Due',
        }),
      )
      form.append(root)
      await nextTick()
      expect(new FormData(form).get('due')).toBe('2026-12-16')
      expect(form.querySelector<HTMLInputElement>('input[name="due"]')!.required).toBe(true)
    })

    it('submits a Japanese or Buddhist date as its Gregorian day', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      const root = render(() =>
        h('div', [
          h(DatePicker, {
            modelValue: toCalendar(december16(), new JapaneseCalendar()),
            name: 'due',
            min: parseDate('2026-12-13'),
            'aria-label': 'Due',
          }),
          h(DatePicker, {
            modelValue: toCalendar(december16(), new BuddhistCalendar()),
            name: 'start',
            max: parseDate('2026-12-31'),
            'aria-label': 'Start',
          }),
        ]),
      )
      form.append(root)
      await nextTick()
      expect(new FormData(form).get('due')).toBe('2026-12-16')
      expect(new FormData(form).get('start')).toBe('2026-12-16')
      expect(new FormData(form).getAll('due')).toHaveLength(1)
      // A date inside min and max never blocks the submit, whatever its calendar.
      expect(form.checkValidity()).toBe(true)
    })

    it('blocks a submit while a required picker is empty', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      const value = shallowRef<Value>()
      const root = render(() =>
        h(DatePicker, {
          modelValue: value.value,
          name: 'due',
          required: true,
          'aria-label': 'Due',
        }),
      )
      form.append(root)
      await nextTick()
      expect(form.checkValidity()).toBe(false)
      value.value = december16()
      await nextTick()
      expect(form.checkValidity()).toBe(true)
    })

    it('judges a value with a time by its day against min and max', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      const root = render(() =>
        h(DatePicker, {
          modelValue: new CalendarDateTime(2026, 12, 20, 18, 15),
          min: parseDate('2026-12-20'),
          max: parseDate('2026-12-20'),
          name: 'due',
          'aria-label': 'Due',
        }),
      )
      form.append(root)
      await nextTick()
      for (const element of parts(root)) expect(element.getAttribute('aria-invalid')).toBeNull()
      expect(form.checkValidity()).toBe(true)
    })

    it('keeps the submitted date through a form reset', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      const root = render(() =>
        h(DatePicker, { modelValue: december16(), name: 'due', 'aria-label': 'Due' }),
      )
      form.append(root)
      await nextTick()
      form.reset()
      expect(new FormData(form).get('due')).toBe('2026-12-16')
      // Autofill would make the input dirty, so it would stop following the date.
      expect(form.querySelector<HTMLInputElement>('input[name="due"]')!.autocomplete).toBe('off')
    })

    it('fires input and change for a typed or chosen date, not for a page write', async () => {
      const events: string[] = []
      const { root, value } = bound(undefined)
      for (const type of ['input', 'change'])
        root.addEventListener(type, (event) => {
          if (
            !(event.target as Element).closest(
              '[data-slot="date-picker-field"] [role="spinbutton"]',
            )
          )
            events.push(type)
        })
      await part('Month').click()
      await userEvent.keyboard('12162026')
      // Each year digit makes a whole date (year 2, 20, 202, 2026), and each fires a pair, as a
      // native date field does.
      await expect.poll(() => events.slice(-2)).toEqual(['input', 'change'])
      expect(events.join(' ')).toMatch(/^(input change ?)+$/)
      events.length = 0
      await open()
      await userEvent.click(day('2026-12-18'))
      await expect.poll(() => events).toEqual(['input', 'change'])
      events.length = 0
      value.value = parseDate('2026-12-24')
      await nextTick()
      await nextTick()
      expect(events).toEqual([])
    })

    it('shows and submits only the date of a value with a time', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      const root = render(() =>
        h(DatePicker, {
          modelValue: new CalendarDateTime(2026, 12, 16, 18, 15),
          name: 'due',
          'aria-label': 'Due',
        }),
      )
      form.append(root)
      await nextTick()
      expect(parts(root).map((element) => element.getAttribute('aria-label'))).toEqual([
        'Month',
        'Day',
        'Year',
      ])
      expect(new FormData(form).get('due')).toBe('2026-12-16')
    })

    it("takes a FormField's label, description and error", async () => {
      const state = shallowReactive<{ due: Value }>({ due: december16() })
      const formRef = ref<{ setErrors: (errors: FormError[]) => void }>()
      const onUpdate = (next: Value) => (state.due = next)
      const root = render(() =>
        h(Form, { ref: formRef, state }, () => [
          h(FormField, { name: 'due' }, () => [
            h(FormLabel, () => 'Due date'),
            h(DatePicker, { modelValue: state.due, 'onUpdate:modelValue': onUpdate }),
            h(FormDescription, () => 'A weekday'),
          ]),
        ]),
      )
      await nextTick()
      await expect.element(group()).toBeInTheDocument()
      await expect.element(group()).toHaveAccessibleDescription('A weekday')
      formRef.value!.setErrors([{ name: 'due', message: 'Pick a weekday' }])
      await nextTick()
      await expect.poll(() => parts(root)[0]!.getAttribute('aria-invalid')).toBe('true')
    })
  })

  describe('locale and direction', () => {
    it('shows a Japanese-calendar date with its era, and keeps that calendar', async () => {
      const japanese = toCalendar(december16(), new JapaneseCalendar())
      const { updates } = bound(japanese, {}, (picker) =>
        h(ConfigProvider, { locale: 'ja-JP-u-ca-japanese' }, () => [
          h('span', { id: 'due-label' }, '期日'),
          picker(),
        ]),
      )
      // The era is text, not a part: Reka can't edit it.
      const era = document.querySelector<HTMLElement>('[data-slot="date-picker-era"]')!
      expect(era.textContent!.trim()).not.toBe('')
      expect(era.getAttribute('role')).toBeNull()
      expect(era.tabIndex).toBe(-1)
      await expect.element(part('Year')).toHaveAttribute('aria-valuenow', '8')
      const errors: unknown[] = []
      const onError = (event: ErrorEvent) => errors.push(event.error)
      window.addEventListener('error', onError)
      try {
        ;(part('Year').element() as HTMLElement).focus()
        await press('ArrowUp')
        await expect.element(part('Year')).toHaveAttribute('aria-valuenow', '9')
        await press('ArrowDown')
      } finally {
        window.removeEventListener('error', onError)
      }
      expect(errors).toEqual([])
      expect(asString(updates.at(-1))).toBe('2026-12-16')
      updates.length = 0
      await open()
      expect(document.querySelector('[data-slot="calendar-heading"]')!.textContent).toContain(
        '12月',
      )
      await userEvent.click(day('2026-12-18'))
      await expect.poll(() => updates.length).toBe(1)
      expect(updates[0]!.calendar.identifier).toBe('japanese')
      expect(asString(updates[0])).toBe('2026-12-18')
    })

    it.each([
      ['no provider', (picker: () => VNode) => h('div', { dir: 'rtl' }, [label(), picker()])],
      [
        'a provider without dir',
        (picker: () => VNode) =>
          h('div', { dir: 'rtl' }, [
            h(ConfigProvider, { locale: 'he-IL' }, () => [label(), picker()]),
          ]),
      ],
    ])('reads right to left with %s', async (_, wrap) => {
      const { root } = bound(december16(), {}, wrap)
      await nextTick()
      await nextTick()
      expect(root.querySelector('[dir="ltr"]')).toBeNull()
      const [first, second] = parts(root)
      first!.focus()
      await press('ArrowLeft')
      expect(document.activeElement).toBe(second)
      await open()
      expect(document.querySelector('[dir="ltr"]')).toBeNull()
      expect(
        draws(page.getByRole('button', { name: 'Previous month' }).element(), 'chevron-right'),
      ).toBe(true)
    })
  })

  describe('attributes', () => {
    it('is one element that v-show hides', async () => {
      const shown = ref(true)
      const root = render(() =>
        withDirectives(h(DatePicker, { 'aria-label': 'Due', class: 'max-w-60' }), [
          [vShow, shown.value],
        ]),
      )
      await nextTick()
      expect(root.children).toHaveLength(1)
      expect(root.firstElementChild).toBe(box(root))
      expect(box(root).classList.contains('max-w-60')).toBe(true)
      shown.value = false
      await nextTick()
      expect(box(root).style.display).toBe('none')
    })

    it('passes attributes to the group and id to the hidden input', async () => {
      const root = render(() =>
        h('div', [
          h('label', { for: 'due' }, 'Due date'),
          h(DatePicker, { id: 'due', 'aria-labelledby': 'due-label', 'data-test': 'picker' }),
          h('span', { id: 'due-label' }, 'Due date'),
        ]),
      )
      await nextTick()
      expect(root.querySelector('[role="group"]')!.getAttribute('data-test')).toBe('picker')
      expect(root.querySelector('input#due')).not.toBeNull()
      await userEvent.click(root.querySelector('label')!)
      expect(document.activeElement).toBe(parts(root)[0])
    })
  })

  describe('axe', () => {
    it.each(['sm', 'md', 'lg'] as const)('has no violations closed at %s', async (size) => {
      const { root } = bound(december16(), { size })
      await nextTick()
      await expectNoAxeViolations(root)
    })

    it.each([
      ['invalid', { invalid: true }],
      ['disabled', { disabled: true }],
      ['empty', {}],
    ])('has no violations when %s', async (_, props) => {
      const { root } = bound(_ === 'empty' ? undefined : december16(), props)
      await nextTick()
      await expectNoAxeViolations(root)
    })

    it('has no violations open, light and dark', async () => {
      bound(december16())
      await open()
      await expectNoAxeViolations(document.body)
      document.documentElement.classList.add('dark')
      await settled()
      await expectNoAxeViolations(document.body)
    })

    it('has no violations right to left', async () => {
      bound(december16(), {}, (picker) =>
        h('div', { dir: 'rtl' }, [
          h(ConfigProvider, { locale: 'he-IL' }, () => [label(), picker()]),
        ]),
      )
      await open()
      await expectNoAxeViolations(document.body)
    })

    it('has no violations in ja-JP with the Japanese calendar', async () => {
      bound(toCalendar(december16(), new JapaneseCalendar()), {}, (picker) =>
        h(ConfigProvider, { locale: 'ja-JP-u-ca-japanese' }, () => [label(), picker()]),
      )
      await open()
      await expectNoAxeViolations(document.body)
    })

    it.each(['light', 'dark'] as const)('has no violations in the demo (%s)', async (mode) => {
      const root = await mountDemo('date-picker', { mode })
      await nextTick()
      await expectNoAxeViolations(root)
    })
  })
})

function label() {
  return h('span', { id: 'due-label' }, 'Due date')
}
