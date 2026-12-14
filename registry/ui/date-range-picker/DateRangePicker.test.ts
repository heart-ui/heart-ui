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
  toTimeZone,
  today,
  type DateValue,
  type ZonedDateTime,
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
import { DateRangePicker, type DateRange } from '.'

afterEach(unmountAll)

type Value = DateRange | undefined

const range = (start?: string, end?: string): DateRange => ({
  start: start ? parseDate(start) : undefined,
  end: end ? parseDate(end) : undefined,
})
const week = () => range('2026-12-14', '2026-12-18')

/** A picker bound to a ref, recording every update; `wrap` puts it inside a provider or page. */
function bound(
  initial: Value,
  props: Record<string, unknown> = {},
  wrap: (picker: () => VNode) => VNode = (picker) =>
    h('div', { class: 'p-4' }, [label(), picker()]),
) {
  const value = shallowRef<Value>(initial)
  const updates: Value[] = []
  const opens: boolean[] = []
  const root = render(() =>
    wrap(() =>
      h(DateRangePicker, {
        modelValue: value.value,
        'onUpdate:modelValue': (next: Value) => {
          updates.push(next)
          value.value = next
        },
        'onUpdate:open': (next: boolean) => opens.push(next),
        'aria-labelledby': 'stay-label',
        ...props,
      }),
    ),
  )
  return { root, value, updates, opens }
}

const box = (root: Element) => root.querySelector<HTMLElement>('[data-slot="date-range-picker"]')!
const field = () => page.getByRole('group', { name: 'Stay', exact: true })
const half = (name: string) => page.getByRole('group', { name, exact: true })
const part = (halfName: string, name: string) =>
  half(halfName).getByRole('spinbutton', { name, exact: true })
const parts = (root: Element) => [...root.querySelectorAll<HTMLElement>('[role="spinbutton"]')]
const trigger = () => page.getByRole('button', { name: 'Open calendar', exact: true })
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const day = (iso: string) =>
  document.querySelector<HTMLElement>(`[data-slot="date-range-picker-day"][data-value="${iso}"]`)!
const focusedValue = () => document.activeElement?.getAttribute('data-value')
const gregorian = (value: DateValue | undefined) =>
  value && toCalendar(value, new GregorianCalendar()).toString()
const asText = (value: Value) => (value ? `${gregorian(value.start)}/${gregorian(value.end)}` : '')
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

function inForm(make: () => VNode) {
  const form = document.createElement('form')
  document.body.append(form)
  const root = render(make)
  form.append(root)
  return { form, root }
}

describe('DateRangePicker', () => {
  describe('field', () => {
    it('is a named group of two halves of spinbuttons, with a calendar button', async () => {
      const { root } = bound(week())
      await expect.element(field()).toBeInTheDocument()
      expect(parts(root).map((element) => element.getAttribute('aria-label'))).toEqual([
        'Month',
        'Day',
        'Year',
        'Month',
        'Day',
        'Year',
      ])
      await expect.element(part('Start date', 'Month')).toHaveAttribute('aria-valuenow', '12')
      await expect.element(part('Start date', 'Day')).toHaveAttribute('aria-valuenow', '14')
      await expect.element(part('Start date', 'Year')).toHaveAttribute('aria-valuenow', '2026')
      await expect.element(part('End date', 'Day')).toHaveAttribute('aria-valuenow', '18')
      const dash = root.querySelector<HTMLElement>('[data-slot="date-range-picker-dash"]')!
      expect(dash.getAttribute('aria-hidden')).toBe('true')
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
    })

    it('takes its names from the label props', async () => {
      bound(week(), {
        startLabel: 'Anreise',
        endLabel: 'Abreise',
        dayLabel: 'Tag',
        monthLabel: 'Monat',
        yearLabel: 'Jahr',
        triggerLabel: 'Kalender öffnen',
      })
      await expect.element(part('Anreise', 'Tag')).toBeInTheDocument()
      await expect.element(part('Abreise', 'Monat')).toBeInTheDocument()
      await expect.element(part('Abreise', 'Jahr')).toBeInTheDocument()
      await expect
        .element(page.getByRole('button', { name: 'Kalender öffnen' }))
        .toBeInTheDocument()
    })
  })

  describe('typing', () => {
    it('emits a typed range, and clears only the end whose part is emptied', async () => {
      const { updates } = bound(undefined)
      await part('Start date', 'Month').click()
      await userEvent.keyboard('12142026')
      await expect.poll(() => gregorian(updates.at(-1)?.start)).toBe('2026-12-14')
      expect(document.activeElement).toBe(part('End date', 'Month').element())
      await userEvent.keyboard('12182026')
      await expect.poll(() => asText(updates.at(-1))).toBe('2026-12-14/2026-12-18')
      expect(updates.at(-1)!.start).toBeInstanceOf(CalendarDate)
      expect(updates.at(-1)!.end).toBeInstanceOf(CalendarDate)
      await part('End date', 'Day').click()
      await press('Backspace')
      await press('Backspace')
      await expect.poll(() => updates.at(-1)?.end).toBeUndefined()
      expect(gregorian(updates.at(-1)!.start)).toBe('2026-12-14')
    })
  })

  describe('opening', () => {
    it('opens the calendar on the start and closes on Escape', async () => {
      const { opens } = bound(week())
      await open()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      await expect
        .element(page.getByRole('group', { name: 'Calendar, December 2026' }))
        .toBeInTheDocument()
      expect(focusedValue()).toBe('2026-12-14')
      expect(opens).toEqual([true])
      await press('Escape')
      await expect.poll(dialog).toBeNull()
      expect(document.activeElement).toBe(trigger().element())
      expect(opens).toEqual([true, false])
    })

    it('reopens on the start after paging away or a press', async () => {
      bound(week())
      await open()
      await page.getByRole('button', { name: 'Next month' }).click()
      await expect.poll(() => day('2027-01-14')).not.toBeNull()
      await press('Escape')
      await expect.poll(dialog).toBeNull()
      await open()
      await expect.poll(focusedValue).toBe('2026-12-14')
      await userEvent.click(day('2026-12-30'))
      await press('Escape')
      await expect.poll(dialog).toBeNull()
      await open()
      await expect.poll(focusedValue).toBe('2026-12-14')
    })

    it('opens on a half range at its one end', async () => {
      bound(range(undefined, '2026-11-20'))
      await open()
      await expect.poll(focusedValue).toBe('2026-11-20')
    })

    it('opens on a half range at its one end when mounted open', async () => {
      bound(range(undefined, '2026-11-20'), { open: true })
      await expect.poll(dialog).not.toBeNull()
      await expect.poll(focusedValue).toBe('2026-11-20')
    })

    it("focuses today's date when empty", async () => {
      bound(undefined)
      await open()
      expect(focusedValue()).toBe(today(getLocalTimeZone()).toString())
    })
  })

  describe('choosing', () => {
    it('emits only a complete range, then closes and returns focus to the button', async () => {
      const { updates } = bound(week())
      await open()
      await userEvent.click(day('2026-12-21'))
      await expect.poll(() => day('2026-12-21').hasAttribute('data-selection-start')).toBe(true)
      expect(updates).toEqual([])
      expect(dialog()).not.toBeNull()
      await userEvent.click(day('2026-12-23'))
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-21/2026-12-23'])
      expect(document.activeElement).toBe(trigger().element())
      await expect.element(part('End date', 'Day')).toHaveAttribute('aria-valuenow', '23')
    })

    it('starts a new range from a half value, emitting nothing on the first press', async () => {
      const { updates } = bound(range('2026-12-14'))
      await open()
      await userEvent.click(day('2026-12-16'))
      await nextTick()
      expect(updates).toEqual([])
      expect(dialog()).not.toBeNull()
      await userEvent.click(day('2026-12-18'))
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-16/2026-12-18'])
    })

    it('orders ends chosen backwards', async () => {
      const { updates } = bound(week())
      await open()
      await userEvent.click(day('2026-12-23'))
      await userEvent.click(day('2026-12-21'))
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-21/2026-12-23'])
    })

    it('chooses by keyboard', async () => {
      const { updates } = bound(week())
      ;(trigger().element() as HTMLElement).focus()
      await press('Enter')
      await expect.poll(focusedValue).toBe('2026-12-14')
      await press('Enter')
      await press('ArrowRight')
      await press('ArrowRight')
      await press('Enter')
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-14/2026-12-16'])
    })

    it('keeps the range when Escape follows one press', async () => {
      const { updates } = bound(week())
      await open()
      await userEvent.click(day('2026-12-21'))
      await press('Escape')
      await expect.poll(dialog).toBeNull()
      expect(updates).toEqual([])
      await expect.element(part('Start date', 'Day')).toHaveAttribute('aria-valuenow', '14')
      await expect.element(part('End date', 'Day')).toHaveAttribute('aria-valuenow', '18')
    })

    it.each([
      ['a press', range('2026-12-21', '2026-12-23'), true],
      ['no press', range('2026-12-21', '2026-12-23'), false],
      ['a half range and no press', range('2026-12-21'), false],
    ])(
      'keeps a range the page wrote while open when Escape follows %s',
      async (_, written, pressFirst) => {
        const { value, updates } = bound(week())
        await open()
        value.value = written
        await nextTick()
        if (pressFirst) await userEvent.click(day('2026-12-10'))
        await press('Escape')
        await expect.poll(dialog).toBeNull()
        await settled()
        expect(updates).toEqual([])
        await expect.element(part('Start date', 'Day')).toHaveAttribute('aria-valuenow', '21')
      },
    )

    it('still chooses after an Escape that something else kept from closing', async () => {
      const { updates } = bound(week())
      await open()
      dialog()!.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') event.stopPropagation()
      })
      await press('Escape')
      await nextTick()
      expect(dialog()).not.toBeNull()
      await userEvent.click(day('2026-12-21'))
      await userEvent.click(day('2026-12-23'))
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-21/2026-12-23'])
    })

    it('keeps a range the page wrote while open through a dispatched Escape', async () => {
      const { value, updates } = bound(week())
      await open()
      value.value = range('2026-12-21', '2026-12-23')
      await nextTick()
      await userEvent.click(day('2026-12-10'))
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )
      await expect.poll(dialog).toBeNull()
      await settled()
      expect(updates).toEqual([])
    })

    it('chooses by bare clicks after an Escape that something else kept from closing', async () => {
      const { updates } = bound(week())
      await open()
      dialog()!.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') event.stopPropagation()
      })
      await press('Escape')
      await nextTick()
      day('2026-12-21').click()
      await nextTick()
      day('2026-12-23').click()
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-21/2026-12-23'])
    })

    it('emits nothing when the same range is chosen again', async () => {
      const { updates } = bound(week())
      await open()
      await userEvent.click(day('2026-12-14'))
      await userEvent.click(day('2026-12-18'))
      await expect.poll(dialog).toBeNull()
      expect(updates).toEqual([])
    })

    it('paints the ends primary and the days between primary-subtle', async () => {
      bound(week())
      await open()
      const fill = (iso: string) => getComputedStyle(day(iso)).backgroundColor
      expect(fill('2026-12-14')).toBe(tokenColour('bg-primary', 'backgroundColor'))
      expect(fill('2026-12-18')).toBe(tokenColour('bg-primary', 'backgroundColor'))
      expect(fill('2026-12-16')).toBe(tokenColour('bg-primary-subtle', 'backgroundColor'))
      expect(getComputedStyle(day('2026-12-16')).color).toBe(
        tokenColour('text-primary-subtle-foreground', 'color'),
      )
      expect(day('2026-12-16').getAttribute('aria-pressed')).toBe('true')
      expect(day('2026-12-20').getAttribute('aria-pressed')).toBeNull()
    })

    it('squares a day only on the side that joins the band while picking', async () => {
      bound(week())
      const corners = (iso: string) => {
        const style = getComputedStyle(day(iso))
        const round = (radius: string) => Number.parseFloat(radius) > 0
        return [round(style.borderTopLeftRadius), round(style.borderTopRightRadius)]
      }
      ;(trigger().element() as HTMLElement).focus()
      await press('Enter')
      await expect.poll(focusedValue).toBe('2026-12-14')
      await press('Enter')
      await expect.poll(() => day('2026-12-14').hasAttribute('data-selection-start')).toBe(true)
      await settled()
      // One end chosen, focus on it: a lone round day.
      expect(corners('2026-12-14')).toEqual([true, true])
      await press('ArrowLeft')
      await expect.poll(focusedValue).toBe('2026-12-13')
      await settled()
      // The band runs back to the focused day: each end is round on its outer side only.
      expect(corners('2026-12-13')).toEqual([true, false])
      expect(corners('2026-12-14')).toEqual([false, true])
      await press('ArrowRight')
      await press('ArrowRight')
      await expect.poll(focusedValue).toBe('2026-12-15')
      await settled()
      expect(corners('2026-12-14')).toEqual([true, false])
      expect(corners('2026-12-15')).toEqual([false, true])
    })
  })

  describe('limits', () => {
    const limits = {
      min: parseDate('2026-12-08'),
      max: parseDate('2026-12-20'),
      isDateDisabled: (date: DateValue) => date.compare(parseDate('2026-12-19')) === 0,
    }

    it('disables days outside min, max and isDateDisabled in the calendar', async () => {
      bound(week(), limits)
      await open()
      for (const iso of ['2026-12-07', '2026-12-21', '2026-12-19'])
        expect(day(iso).getAttribute('aria-disabled'), iso).toBe('true')
      expect(day('2026-12-18').getAttribute('aria-disabled')).toBeNull()
    })

    it.each([
      ['before min', '2026-12-07'],
      ['disabled', '2026-12-19'],
    ])("doesn't complete a range from a typed start %s", async (_, start) => {
      const { updates } = bound(range(start), limits)
      await open()
      await userEvent.click(day('2026-12-10'))
      await nextTick()
      expect(updates).toEqual([])
      expect(dialog()).not.toBeNull()
    })

    it('draws a reversed range as no band', async () => {
      bound(range('2026-12-18', '2026-12-14'))
      await open()
      for (const iso of ['2026-12-14', '2026-12-18']) {
        const style = getComputedStyle(day(iso))
        expect(Number.parseFloat(style.borderTopLeftRadius), iso).toBeGreaterThan(0)
        expect(Number.parseFloat(style.borderTopRightRadius), iso).toBeGreaterThan(0)
      }
    })

    it("doesn't complete a range across a disabled day", async () => {
      const { updates } = bound(week(), limits)
      await open()
      await userEvent.click(day('2026-12-17'))
      await userEvent.click(day('2026-12-20'))
      await nextTick()
      expect(updates).toEqual([])
      expect(dialog()).not.toBeNull()
    })

    it.each([
      ['starting before min', '12072026', '12102026', true],
      ['ending after max', '12102026', '12212026', true],
      ['holding a disabled day', '12172026', '12202026', true],
      ['ending before it starts', '12162026', '12142026', true],
      ['inside', '12142026', '12182026', false],
    ])('marks a typed range %s', async (_, start, end, invalid) => {
      const { root } = bound(undefined, limits)
      await part('Start date', 'Month').click()
      await userEvent.keyboard(start + end)
      await expect.poll(() => parts(root)[5]!.getAttribute('aria-valuenow')).toBe('2026')
      for (const element of parts(root))
        expect(element.getAttribute('aria-invalid')).toBe(invalid ? 'true' : null)
      // The border eases its colour; read the settled one.
      await settled()
      expect(getComputedStyle(box(root)).borderTopColor === tokenColour('border-danger')).toBe(
        invalid,
      )
    })

    it('judges values with a time by their day, and keeps each time on chosen days', async () => {
      const seen: string[] = []
      const { root, updates } = bound(
        {
          start: new CalendarDateTime(2026, 12, 14, 9, 0),
          end: new CalendarDateTime(2026, 12, 20, 18, 15),
        },
        {
          ...limits,
          isDateDisabled: (date: DateValue) => {
            seen.push(date.toString())
            return limits.isDateDisabled(date)
          },
        },
      )
      await nextTick()
      // The end is on the max day after midnight, and the range holds no disabled day but the 19th.
      expect(parts(root).map((element) => element.getAttribute('aria-label'))).toHaveLength(6)
      expect(seen.some((text) => text.includes('T'))).toBe(false)
      await open()
      expect(day('2026-12-20').getAttribute('aria-disabled')).toBeNull()
      await userEvent.click(day('2026-12-15'))
      await userEvent.click(day('2026-12-17'))
      await expect.poll(() => updates.length).toBe(1)
      expect(updates[0]!.start!.toString()).toBe('2026-12-15T09:00:00')
      expect(updates[0]!.end!.toString()).toBe('2026-12-17T18:15:00')
    })

    it('accepts a range with a time that ends on the max day', async () => {
      const { root } = bound(
        {
          start: new CalendarDateTime(2026, 12, 8, 9, 0),
          end: new CalendarDateTime(2026, 12, 18, 18, 15),
        },
        { min: limits.min, max: parseDate('2026-12-18') },
      )
      await nextTick()
      for (const element of parts(root)) expect(element.getAttribute('aria-invalid')).toBeNull()
    })
  })

  describe('presets', () => {
    const presets = [
      { label: 'This week', value: range('2026-12-14', '2026-12-18') },
      { label: 'Next week', value: range('2026-12-21', '2026-12-25') },
    ]

    it('offers presets as buttons, the current one pressed', async () => {
      const { updates } = bound(week(), { presets })
      await open()
      const group = page.getByRole('group', { name: 'Presets', exact: true })
      await expect.element(group).toBeInTheDocument()
      await expect
        .element(group.getByRole('button', { name: 'This week' }))
        .toHaveAttribute('aria-pressed', 'true')
      await expect
        .element(group.getByRole('button', { name: 'Next week' }))
        .toHaveAttribute('aria-pressed', 'false')
      await group.getByRole('button', { name: 'Next week' }).click()
      await expect.poll(dialog).toBeNull()
      expect(updates.map(asText)).toEqual(['2026-12-21/2026-12-25'])
      expect(document.activeElement).toBe(trigger().element())
    })

    it('names the group by presetsLabel, and renders none without presets', async () => {
      bound(week(), { presets, presetsLabel: 'Zeiträume' })
      await open()
      await expect
        .element(page.getByRole('group', { name: 'Zeiträume', exact: true }))
        .toBeInTheDocument()
      unmountAll()
      bound(week())
      await open()
      expect(document.querySelector('[data-slot="date-range-picker-presets"]')).toBeNull()
    })

    it("keeps each end's time when a preset is pressed", async () => {
      const { updates } = bound(
        {
          start: new CalendarDateTime(2026, 12, 14, 9, 0),
          end: new CalendarDateTime(2026, 12, 18, 18, 15),
        },
        { presets },
      )
      await open()
      await page.getByRole('button', { name: 'Next week' }).click()
      await expect.poll(() => updates.length).toBe(1)
      expect(updates[0]!.start!.toString()).toBe('2026-12-21T09:00:00')
      expect(updates[0]!.end!.toString()).toBe('2026-12-25T18:15:00')
    })

    it.each([
      [
        'a Japanese date-time and a Gregorian preset',
        () => toCalendar(new CalendarDateTime(2026, 12, 14, 9, 0), new JapaneseCalendar()),
        (iso: string) => parseDate(iso),
        'japanese',
      ],
      [
        'a Gregorian date-time and a Buddhist preset',
        () => new CalendarDateTime(2026, 12, 14, 9, 0),
        (iso: string) => toCalendar(parseDate(iso), new BuddhistCalendar()),
        'gregory',
      ],
    ])('puts a preset on the same days with %s', async (_, value, preset, calendar) => {
      const { updates } = bound(
        { start: value(), end: value().add({ days: 4 }) },
        {
          presets: [
            {
              label: 'Next week',
              value: { start: preset('2026-12-21'), end: preset('2026-12-25') },
            },
          ],
        },
      )
      await open()
      await page.getByRole('button', { name: 'Next week' }).click()
      await expect.poll(() => updates.length).toBe(1)
      const { start, end } = updates[0]!
      expect(start!.calendar.identifier).toBe(calendar)
      expect(asText({ start: toCalendarDate(start!), end: toCalendarDate(end!) })).toBe(
        '2026-12-21/2026-12-25',
      )
      expect('hour' in start! && start.hour).toBe(9)
      expect('hour' in end! && end.hour).toBe(9)
    })

    it.each([
      ['an end before min', { min: parseDate('2026-12-15') }],
      ['an end after max', { max: parseDate('2026-12-24') }],
      [
        'a disabled day',
        { isDateDisabled: (date: DateValue) => date.compare(parseDate('2026-12-23')) === 0 },
      ],
    ])('disables a preset with %s', async (_, limits) => {
      const offered = [
        { label: 'Early', value: range('2026-12-14', '2026-12-18') },
        { label: 'Late', value: range('2026-12-21', '2026-12-25') },
      ]
      const { updates } = bound(range('2026-12-16', '2026-12-17'), { presets: offered, ...limits })
      await open()
      const early = page.getByRole('button', { name: 'Early' })
      const late = page.getByRole('button', { name: 'Late' })
      const refused = 'min' in limits ? early : late
      const allowed = 'min' in limits ? late : early
      await expect.element(refused).toBeDisabled()
      await expect.element(allowed).toBeEnabled()
      await userEvent.click(refused.element(), { force: true })
      await nextTick()
      expect(updates).toEqual([])
      expect(dialog()).not.toBeNull()
    })
  })

  describe('size and invalid', () => {
    it.each(['sm', 'md', 'lg'] as const)("has input's height at %s", async (size) => {
      const root = render(() =>
        h('div', [
          h(Input, { size, 'aria-label': 'Reference' }),
          h(DateRangePicker, { size, 'aria-label': 'Stay' }),
        ]),
      )
      await nextTick()
      const input = root.querySelector<HTMLElement>('[data-slot="input"]')!
      expect(box(root).getBoundingClientRect().height).toBe(input.getBoundingClientRect().height)
    })

    it('puts the button at the trailing edge, as tall as the box', async () => {
      const root = render(() =>
        h('div', { class: 'w-96' }, [
          h(DateRangePicker, { modelValue: week(), 'aria-label': 'Stay' }),
        ]),
      )
      await nextTick()
      const outer = box(root).getBoundingClientRect()
      const button = root
        .querySelector<HTMLElement>('[data-slot="date-range-picker-trigger"]')!
        .getBoundingClientRect()
      const border = Number.parseFloat(getComputedStyle(box(root)).borderTopWidth)
      expect(button.right).toBeCloseTo(outer.right - border, 0)
      expect(button.height).toBeCloseTo(outer.height - 2 * border, 0)
      expect(button.width).toBeCloseTo(button.height, 0)
    })

    it('shows invalid with the danger border and aria-invalid on each part', async () => {
      const { root } = bound(week(), { invalid: true })
      await nextTick()
      expect(getComputedStyle(box(root)).borderTopColor).toBe(tokenColour('border-danger'))
      expect(parts(root)).toHaveLength(6)
      for (const element of parts(root)) expect(element.getAttribute('aria-invalid')).toBe('true')
    })
  })

  describe('disabled', () => {
    it('takes no focus and opens nothing', async () => {
      const root = render(() =>
        h('div', [
          h('button', { id: 'before' }, 'Before'),
          h(DateRangePicker, { modelValue: week(), disabled: true, 'aria-label': 'Stay' }),
          h('button', { id: 'after' }, 'After'),
        ]),
      )
      await nextTick()
      document.getElementById('before')!.focus()
      await tab()
      expect(document.activeElement?.id).toBe('after')
      const button = root.querySelector<HTMLButtonElement>(
        '[data-slot="date-range-picker-trigger"]',
      )!
      expect(button.disabled).toBe(true)
      await userEvent.click(button, { force: true })
      await nextTick()
      expect(dialog()).toBeNull()
    })
  })

  describe('forms', () => {
    it('submits the range as an interval under its name', async () => {
      const { form } = inForm(() =>
        h(DateRangePicker, {
          modelValue: week(),
          name: 'stay',
          required: true,
          'aria-label': 'Stay',
        }),
      )
      await nextTick()
      expect(new FormData(form).getAll('stay')).toEqual(['2026-12-14/2026-12-18'])
      expect(form.querySelector<HTMLInputElement>('input[name="stay"]')!.required).toBe(true)
    })

    it('submits Japanese or Buddhist ends as Gregorian days, and dates only', async () => {
      const { form } = inForm(() =>
        h('div', [
          h(DateRangePicker, {
            modelValue: {
              start: toCalendar(parseDate('2026-12-14'), new JapaneseCalendar()),
              end: toCalendar(parseDate('2026-12-18'), new BuddhistCalendar()),
            },
            name: 'stay',
            min: parseDate('2026-12-13'),
            max: parseDate('2026-12-31'),
            'aria-label': 'Stay',
          }),
          h(DateRangePicker, {
            modelValue: {
              start: new CalendarDateTime(2026, 12, 14, 9, 0),
              end: new CalendarDateTime(2026, 12, 18, 18, 15),
            },
            name: 'trip',
            'aria-label': 'Trip',
          }),
        ]),
      )
      await nextTick()
      expect(new FormData(form).getAll('stay')).toEqual(['2026-12-14/2026-12-18'])
      expect(new FormData(form).get('trip')).toBe('2026-12-14/2026-12-18')
      // A range inside min and max never blocks the submit, whatever its calendar.
      expect(form.checkValidity()).toBe(true)
    })

    it('blocks a submit while a required picker is empty or has one end', async () => {
      const value = shallowRef<Value>()
      const { form } = inForm(() =>
        h(DateRangePicker, {
          modelValue: value.value,
          name: 'stay',
          required: true,
          'aria-label': 'Stay',
        }),
      )
      await nextTick()
      expect(form.checkValidity()).toBe(false)
      value.value = range('2026-12-14')
      await nextTick()
      expect(new FormData(form).get('stay')).toBe('')
      expect(form.checkValidity()).toBe(false)
      value.value = week()
      await nextTick()
      expect(form.checkValidity()).toBe(true)
    })

    it('submits nothing, and blocks a required submit, while the range ends before it starts', async () => {
      const { form } = inForm(() =>
        h(DateRangePicker, {
          modelValue: range('2026-12-20', '2026-12-10'),
          name: 'stay',
          required: true,
          'aria-label': 'Stay',
        }),
      )
      await nextTick()
      expect(new FormData(form).get('stay')).toBe('')
      expect(form.checkValidity()).toBe(false)
    })

    it('keeps the submitted range through a form reset', async () => {
      const { form } = inForm(() =>
        h(DateRangePicker, { modelValue: week(), name: 'stay', 'aria-label': 'Stay' }),
      )
      await nextTick()
      form.reset()
      expect(new FormData(form).get('stay')).toBe('2026-12-14/2026-12-18')
      expect(form.querySelector<HTMLInputElement>('input[name="stay"]')!.autocomplete).toBe('off')
    })

    it('fires input and change for a typed, chosen or preset range, not for a page write', async () => {
      const events: string[] = []
      const { root, value } = bound(undefined, {
        presets: [{ label: 'Next week', value: range('2026-12-21', '2026-12-25') }],
      })
      for (const type of ['input', 'change'])
        root.addEventListener(type, (event) => {
          if (!(event.target as Element).closest('[role="spinbutton"]')) events.push(type)
        })
      await part('Start date', 'Month').click()
      await userEvent.keyboard('12142026')
      await expect.poll(() => events.slice(-2)).toEqual(['input', 'change'])
      expect(events.join(' ')).toMatch(/^(input change ?)+$/)
      events.length = 0
      await open()
      await userEvent.click(day('2026-12-15'))
      await userEvent.click(day('2026-12-17'))
      await expect.poll(() => events).toEqual(['input', 'change'])
      events.length = 0
      await open()
      await page.getByRole('button', { name: 'Next week' }).click()
      await expect.poll(() => events).toEqual(['input', 'change'])
      events.length = 0
      value.value = range('2026-12-01', '2026-12-05')
      await nextTick()
      await nextTick()
      expect(events).toEqual([])
    })

    it.each([
      ['a half range', range('2026-12-21')],
      ['an end only', range(undefined, '2026-12-23')],
      ['an empty range', range()],
    ])('emits nothing and fires nothing when the page writes %s', async (_, written) => {
      const events: string[] = []
      const { root, value, updates } = bound(week())
      for (const type of ['input', 'change']) root.addEventListener(type, () => events.push(type))
      value.value = written
      await nextTick()
      await nextTick()
      expect(updates).toEqual([])
      expect(events).toEqual([])
    })

    it('emits nothing when the page writes one end on the same day as another type', async () => {
      const events: string[] = []
      const { root, value, updates } = bound({
        start: new CalendarDateTime(2026, 12, 14, 10, 0),
        end: new CalendarDateTime(2026, 12, 18, 10, 0),
      })
      for (const type of ['input', 'change']) root.addEventListener(type, () => events.push(type))
      value.value = range('2026-12-14', '2026-12-28')
      await nextTick()
      await nextTick()
      expect(updates).toEqual([])
      expect(events).toEqual([])
      await expect.element(part('End date', 'Day')).toHaveAttribute('aria-valuenow', '28')
    })

    it.each([
      [
        'the same instant in another zone, across midnight',
        () => ({
          start: parseZonedDateTime('2026-12-14T23:00[UTC]'),
          end: parseZonedDateTime('2026-12-18T10:00[UTC]'),
        }),
        (value: DateRange) => ({
          start: toTimeZone(value.start as ZonedDateTime, 'Asia/Tokyo'),
          end: undefined,
        }),
      ],
      [
        'the same day in the Japanese calendar',
        () => week(),
        (value: DateRange) => ({
          start: toCalendar(value.start!, new JapaneseCalendar()),
          end: parseDate('2026-12-28'),
        }),
      ],
    ])('emits nothing when the page rewrites one end as %s', async (_, initial, rewrite) => {
      const events: string[] = []
      const { root, value, updates } = bound(initial())
      for (const type of ['input', 'change']) root.addEventListener(type, () => events.push(type))
      value.value = rewrite(value.value!)
      await nextTick()
      await nextTick()
      expect(updates).toEqual([])
      expect(events).toEqual([])
    })

    it("takes a FormField's label, description and error", async () => {
      const state = shallowReactive<{ stay: Value }>({ stay: week() })
      const formRef = ref<{ setErrors: (errors: FormError[]) => void }>()
      const onUpdate = (next: Value) => (state.stay = next)
      const root = render(() =>
        h(Form, { ref: formRef, state }, () => [
          h(FormField, { name: 'stay' }, () => [
            h(FormLabel, () => 'Stay'),
            h(DateRangePicker, { modelValue: state.stay, 'onUpdate:modelValue': onUpdate }),
            h(FormDescription, () => 'Up to two weeks'),
          ]),
        ]),
      )
      await nextTick()
      await expect.element(field()).toBeInTheDocument()
      await expect.element(field()).toHaveAccessibleDescription('Up to two weeks')
      formRef.value!.setErrors([{ name: 'stay', message: 'Pick a shorter stay' }])
      await nextTick()
      await expect.poll(() => parts(root)[3]!.getAttribute('aria-invalid')).toBe('true')
    })
  })

  describe('locale and direction', () => {
    it('shows Japanese-calendar ends with their era, and keeps that calendar', async () => {
      const japanese = (iso: string) => toCalendar(parseDate(iso), new JapaneseCalendar())
      const { updates } = bound(
        { start: japanese('2026-12-14'), end: japanese('2026-12-18') },
        {},
        (picker) =>
          h(ConfigProvider, { locale: 'ja-JP-u-ca-japanese' }, () => [
            h('span', { id: 'stay-label' }, '滞在'),
            picker(),
          ]),
      )
      const eras = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="date-range-picker-era"]'),
      ]
      expect(eras).toHaveLength(2)
      for (const era of eras) {
        expect(era.textContent!.trim()).not.toBe('')
        expect(era.getAttribute('role')).toBeNull()
      }
      await expect.element(part('Start date', 'Year')).toHaveAttribute('aria-valuenow', '8')
      const errors: unknown[] = []
      const onError = (event: ErrorEvent) => errors.push(event.error)
      window.addEventListener('error', onError)
      try {
        ;(part('End date', 'Year').element() as HTMLElement).focus()
        await press('ArrowUp')
        await expect.element(part('End date', 'Year')).toHaveAttribute('aria-valuenow', '9')
        await press('ArrowDown')
      } finally {
        window.removeEventListener('error', onError)
      }
      expect(errors).toEqual([])
      expect(asText(updates.at(-1))).toBe('2026-12-14/2026-12-18')
      updates.length = 0
      await open()
      expect(
        document.querySelector('[data-slot="date-range-picker-heading"]')!.textContent,
      ).toContain('12月')
      await userEvent.click(day('2026-12-15'))
      await userEvent.click(day('2026-12-17'))
      await expect.poll(() => updates.length).toBe(1)
      expect(updates[0]!.start!.calendar.identifier).toBe('japanese')
      expect(updates[0]!.end!.calendar.identifier).toBe('japanese')
      expect(asText(updates[0])).toBe('2026-12-15/2026-12-17')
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
      const { root } = bound(week(), {}, wrap)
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
        withDirectives(h(DateRangePicker, { 'aria-label': 'Stay', class: 'max-w-80' }), [
          [vShow, shown.value],
        ]),
      )
      await nextTick()
      expect(root.children).toHaveLength(1)
      expect(root.firstElementChild).toBe(box(root))
      expect(box(root).classList.contains('max-w-80')).toBe(true)
      shown.value = false
      await nextTick()
      expect(box(root).style.display).toBe('none')
    })

    it('passes attributes to the group and id to the hidden input', async () => {
      const root = render(() =>
        h('div', [
          h('label', { for: 'stay' }, 'Stay'),
          h(DateRangePicker, {
            id: 'stay',
            'aria-labelledby': 'stay-label',
            'data-test': 'picker',
          }),
          h('span', { id: 'stay-label' }, 'Stay'),
        ]),
      )
      await nextTick()
      expect(root.querySelector('[role="group"]')!.getAttribute('data-test')).toBe('picker')
      expect(root.querySelector('input#stay')).not.toBeNull()
      await userEvent.click(root.querySelector('label')!)
      expect(document.activeElement).toBe(parts(root)[0])
    })
  })

  describe('axe', () => {
    it.each(['sm', 'md', 'lg'] as const)('has no violations closed at %s', async (size) => {
      const { root } = bound(week(), { size })
      await nextTick()
      await expectNoAxeViolations(root)
    })

    it.each([
      ['invalid', { invalid: true }],
      ['disabled', { disabled: true }],
      ['empty', {}],
    ])('has no violations when %s', async (_, props) => {
      const { root } = bound(_ === 'empty' ? undefined : week(), props)
      await nextTick()
      await expectNoAxeViolations(root)
    })

    it('has no violations open with presets, light and dark', async () => {
      bound(week(), { presets: [{ label: 'This week', value: week() }] })
      await open()
      await expectNoAxeViolations(document.body)
      document.documentElement.classList.add('dark')
      await settled()
      await expectNoAxeViolations(document.body)
    })

    it('has no violations right to left', async () => {
      bound(week(), {}, (picker) =>
        h('div', { dir: 'rtl' }, [
          h(ConfigProvider, { locale: 'he-IL' }, () => [label(), picker()]),
        ]),
      )
      await open()
      await expectNoAxeViolations(document.body)
    })

    it('has no violations in ja-JP with the Japanese calendar', async () => {
      const japanese = (iso: string) => toCalendar(parseDate(iso), new JapaneseCalendar())
      bound({ start: japanese('2026-12-14'), end: japanese('2026-12-18') }, {}, (picker) =>
        h(ConfigProvider, { locale: 'ja-JP-u-ca-japanese' }, () => [label(), picker()]),
      )
      await open()
      await expectNoAxeViolations(document.body)
    })

    it.each(['light', 'dark'] as const)('has no violations in the demo (%s)', async (mode) => {
      const root = await mountDemo('date-range-picker', { mode })
      await nextTick()
      await expectNoAxeViolations(root)
    })
  })
})

function label() {
  return h('span', { id: 'stay-label' }, 'Stay')
}
