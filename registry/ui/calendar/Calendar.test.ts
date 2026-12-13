import {
  CalendarDate,
  getLocalTimeZone,
  parseDate,
  today,
  type DateValue,
} from '@internationalized/date'
import { ConfigProvider } from 'reka-ui'
import { page, userEvent } from 'vitest/browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref, shallowRef, vShow, withDirectives, type VNode } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { fluent } from '../../lib/icon'
import { Calendar } from '.'

afterEach(unmountAll)

type Value = DateValue | undefined

/** A calendar bound to a ref, recording every update; `wrap` puts it inside a provider or page. */
function bound(
  initial: Value,
  props: Record<string, unknown> = {},
  wrap: (calendar: () => VNode) => VNode = (calendar) => h('div', { class: 'p-4' }, [calendar()]),
) {
  const value = shallowRef<Value>(initial)
  const updates: Value[] = []
  const root = render(() =>
    wrap(() =>
      h(Calendar, {
        modelValue: value.value,
        'onUpdate:modelValue': (next: Value) => {
          updates.push(next)
          value.value = next
        },
        ...props,
      }),
    ),
  )
  return { root, value, updates }
}

const december13 = () => parseDate('2026-12-13')
const calendarRoot = (root: Element) => root.querySelector<HTMLElement>('[data-slot="calendar"]')!
const group = (root: Element) => root.querySelector<HTMLElement>('[data-slot="calendar-group"]')!
const heading = (root: Element) =>
  root.querySelector<HTMLElement>('[data-slot="calendar-heading"]')!
const days = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="calendar-day"]'),
]
const day = (root: Element, iso: string) =>
  root.querySelector<HTMLElement>(`[data-slot="calendar-day"][data-value="${iso}"]`)!
const cellOf = (element: HTMLElement) => element.closest<HTMLElement>('[role="gridcell"]')!
const button = (name: string) => page.getByRole('button', { name, exact: true })
const focusedLabel = () => document.activeElement?.getAttribute('aria-label')
const draws = (element: Element | null, name: keyof typeof fluent) =>
  element?.querySelector('svg path')?.getAttribute('d') ===
  /d="([^"]+)"/.exec(fluent[name].body)![1]

/** The colour a token utility paints, read from a probe element. */
function tokenColour(
  utility: string,
  property: 'backgroundColor' | 'color' | 'textDecorationColor',
) {
  const probe = document.createElement('span')
  probe.className = utility
  document.body.append(probe)
  const colour = getComputedStyle(probe)[property]
  probe.remove()
  return colour
}

describe('Calendar', () => {
  describe('month grid', () => {
    it("shows the chosen day's month: a visible heading, six weeks of named days, a named root", async () => {
      const { root } = bound(december13())
      await nextTick()
      expect(heading(root).textContent?.trim()).toBe('December 2026')
      expect(heading(root).checkVisibility()).toBe(true)
      expect(days(root)).toHaveLength(42)
      await expect.element(button('Sunday, December 13, 2026')).toBeVisible()
      expect(group(root).getAttribute('role')).toBe('group')
      expect(group(root).getAttribute('aria-label')).toBe('Calendar, December 2026')
    })

    it('reads calendarLabel before the month in its name', async () => {
      const { root } = bound(december13(), { calendarLabel: 'Delivery date' })
      await nextTick()
      expect(group(root).getAttribute('aria-label')).toBe('Delivery date, December 2026')
    })

    it("opens on today's month without a value", async () => {
      const { root } = bound(undefined)
      await nextTick()
      const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(
        new Date(),
      )
      expect(heading(root).textContent?.trim()).toBe(month)
    })
  })

  describe('choosing', () => {
    it('chooses a pressed day, marks its cell selected, and clears it when pressed again', async () => {
      const { root, value, updates } = bound(december13())
      await button('Sunday, December 20, 2026').click()
      expect(value.value?.toString()).toBe('2026-12-20')
      expect(value.value).toBeInstanceOf(CalendarDate)
      await nextTick()
      expect(cellOf(day(root, '2026-12-20')).getAttribute('aria-selected')).toBe('true')
      expect(cellOf(day(root, '2026-12-13')).hasAttribute('aria-selected')).toBe(false)
      await button('Sunday, December 20, 2026').click()
      expect(value.value).toBeUndefined()
      expect(updates.map((update) => update?.toString())).toEqual(['2026-12-20', undefined])
    })

    it('chooses with a click alone, as a screen reader sends', async () => {
      const { root, value } = bound(december13())
      day(root, '2026-12-22').click()
      await nextTick()
      expect(value.value?.toString()).toBe('2026-12-22')
    })
  })

  describe('keyboard', () => {
    it('tabs to previous, next, then the chosen day, and moves by day, week, week edge and month', async () => {
      const { root, value } = bound(december13())
      await tab()
      expect(focusedLabel()).toBe('Previous month')
      await tab()
      expect(focusedLabel()).toBe('Next month')
      await tab()
      expect(focusedLabel()).toBe('Sunday, December 13, 2026')
      await userEvent.keyboard('{ArrowRight}')
      expect(focusedLabel()).toBe('Monday, December 14, 2026')
      await userEvent.keyboard('{ArrowDown}')
      expect(focusedLabel()).toBe('Monday, December 21, 2026')
      await userEvent.keyboard('{ArrowUp}')
      expect(focusedLabel()).toBe('Monday, December 14, 2026')
      await userEvent.keyboard('{End}')
      expect(focusedLabel()).toBe('Saturday, December 19, 2026')
      await userEvent.keyboard('{Home}')
      expect(focusedLabel()).toBe('Sunday, December 13, 2026')
      await userEvent.keyboard('{PageDown}')
      await nextTick()
      expect(focusedLabel()).toBe('Wednesday, January 13, 2027')
      expect(heading(root).textContent?.trim()).toBe('January 2027')
      await userEvent.keyboard('{Enter}')
      expect(value.value?.toString()).toBe('2027-01-13')
      await userEvent.keyboard('{ArrowLeft}')
      await userEvent.keyboard(' ')
      expect(value.value?.toString()).toBe('2027-01-12')
    })

    it('crosses into the next month with an arrow from the last day', async () => {
      const { root } = bound(parseDate('2026-12-31'))
      await tab()
      await tab()
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      await nextTick()
      expect(focusedLabel()).toBe('Friday, January 1, 2027')
      expect(heading(root).textContent?.trim()).toBe('January 2027')
    })
  })

  describe('month buttons', () => {
    it('pages by month and stops at the months of min and max, keeping focus', async () => {
      const { root } = bound(december13(), {
        min: parseDate('2026-11-05'),
        max: parseDate('2027-01-20'),
      })
      const previous = button('Previous month')
      const next = button('Next month')
      await previous.click()
      expect(heading(root).textContent?.trim()).toBe('November 2026')
      await expect.element(previous).toHaveAttribute('aria-disabled', 'true')
      expect(document.activeElement).toBe(previous.element())
      await previous.click({ force: true })
      expect(heading(root).textContent?.trim()).toBe('November 2026')
      await next.click()
      await next.click()
      expect(heading(root).textContent?.trim()).toBe('January 2027')
      await expect.element(next).toHaveAttribute('aria-disabled', 'true')
      expect(document.activeElement).toBe(next.element())
      await next.click({ force: true })
      expect(heading(root).textContent?.trim()).toBe('January 2027')
      await expect.element(previous).not.toHaveAttribute('aria-disabled')
    })

    it('takes its names from previousLabel and nextLabel', async () => {
      bound(december13(), { previousLabel: 'Mois précédent', nextLabel: 'Mois suivant' })
      await expect.element(button('Mois précédent')).toBeVisible()
      await expect.element(button('Mois suivant')).toBeVisible()
    })
  })

  describe('disabled days', () => {
    it('disables days outside min and max and those isDateDisabled names, and skips them', async () => {
      const { root, value, updates } = bound(parseDate('2026-12-14'), {
        min: parseDate('2026-12-05'),
        max: parseDate('2026-12-20'),
        isDateDisabled: (date: DateValue) => date.toString() === '2026-12-15',
      })
      await nextTick()
      for (const iso of ['2026-12-04', '2026-12-15', '2026-12-21']) {
        expect(day(root, iso).getAttribute('aria-disabled'), iso).toBe('true')
        expect(getComputedStyle(day(root, iso)).textDecorationLine, iso).toBe('line-through')
      }
      expect(day(root, '2026-12-16').hasAttribute('aria-disabled')).toBe(false)
      await tab()
      await tab()
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(focusedLabel()).toBe('Wednesday, December 16, 2026')
      expect(value.value?.toString()).toBe('2026-12-14')
      await userEvent.click(day(root, '2026-12-15'), { force: true })
      expect(updates).toEqual([])
    })
  })

  describe('disabled days, changed', () => {
    it('follows an isDateDisabled that changes after mount', async () => {
      const weekendsOff = ref(false)
      const root = render(() =>
        h(Calendar, {
          modelValue: december13(),
          isDateDisabled: weekendsOff.value
            ? (date: DateValue) => date.toDate('UTC').getUTCDay() % 6 === 0
            : undefined,
        }),
      )
      await nextTick()
      expect(day(root, '2026-12-19').hasAttribute('aria-disabled')).toBe(false)
      weekendsOff.value = true
      await nextTick()
      expect(day(root, '2026-12-19').getAttribute('aria-disabled')).toBe('true')
    })
  })

  describe('disabled', () => {
    it('takes no focus and ignores presses', async () => {
      const value = shallowRef<Value>(december13())
      const updates: Value[] = []
      const root = render(() =>
        h('div', [
          h(Calendar, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value) => updates.push(next),
            disabled: true,
          }),
          h('button', 'After'),
        ]),
      )
      await nextTick()
      expect(calendarRoot(root).hasAttribute('data-disabled')).toBe(true)
      await tab()
      expect(document.activeElement?.textContent).toBe('After')
      await userEvent.click(day(root, '2026-12-20'), { force: true })
      expect(updates).toEqual([])
    })

    it('keeps its chosen day visible and strikes no day through', async () => {
      const { root } = bound(december13(), { disabled: true })
      await nextTick()
      const chosen = getComputedStyle(day(root, '2026-12-13'))
      expect(chosen.backgroundColor).toBe(tokenColour('bg-muted', 'backgroundColor'))
      expect(chosen.borderTopStyle).toBe('solid')
      expect(chosen.borderTopColor).toBe(tokenColour('text-border-control', 'color'))
      const other = getComputedStyle(day(root, '2026-12-14'))
      expect(other.textDecorationColor).toBe(
        tokenColour('decoration-transparent', 'textDecorationColor'),
      )
    })

    it("ignores a disabled state on a caller's own group around it", async () => {
      const { root } = bound(december13(), {}, (calendar) =>
        h('div', { class: 'group', 'data-disabled': '' }, [calendar()]),
      )
      await nextTick()
      expect(getComputedStyle(day(root, '2026-12-13')).backgroundColor).toBe(
        tokenColour('bg-primary', 'backgroundColor'),
      )
    })
  })

  describe('marks', () => {
    it('marks today with aria-current, a bolder weight and a bar, not colour alone', async () => {
      const { root } = bound(undefined)
      await nextTick()
      const todayDay = day(root, today(getLocalTimeZone()).toString())
      expect(todayDay.getAttribute('aria-current')).toBe('date')
      expect(getComputedStyle(todayDay).fontWeight).toBe('600')
      const bar = todayDay.querySelector<HTMLElement>('[data-slot="calendar-today-mark"]')!
      expect(bar.getBoundingClientRect().height).toBeGreaterThan(0)
      expect(bar.getBoundingClientRect().width).toBeGreaterThan(0)
      expect(root.querySelectorAll('[aria-current="date"]')).toHaveLength(1)
    })

    it('moves the today mark when the date changes and the calendar is used again', async () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(2026, 11, 13, 23, 59))
      try {
        const { root } = bound(december13())
        await nextTick()
        expect(day(root, '2026-12-13').getAttribute('aria-current')).toBe('date')
        vi.setSystemTime(new Date(2026, 11, 14, 0, 1))
        calendarRoot(root).dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
        await nextTick()
        expect(day(root, '2026-12-14').getAttribute('aria-current')).toBe('date')
        expect(day(root, '2026-12-13').hasAttribute('aria-current')).toBe(false)
      } finally {
        vi.useRealTimers()
      }
    })

    it('paints the chosen day primary and days of other months muted', async () => {
      const { root } = bound(december13())
      await nextTick()
      const chosen = getComputedStyle(day(root, '2026-12-13'))
      expect(chosen.backgroundColor).toBe(tokenColour('bg-primary', 'backgroundColor'))
      expect(chosen.color).toBe(tokenColour('text-primary-foreground', 'color'))
      expect(getComputedStyle(day(root, '2026-11-30')).color).toBe(
        tokenColour('text-muted-foreground', 'color'),
      )
    })

    it('keeps a chosen disabled day looking disabled', async () => {
      const { root } = bound(december13(), {
        isDateDisabled: (date: DateValue) => date.toString() === '2026-12-13',
      })
      await nextTick()
      const chosen = getComputedStyle(day(root, '2026-12-13'))
      expect(chosen.textDecorationLine).toBe('line-through')
      expect(chosen.backgroundColor).not.toBe(tokenColour('bg-primary', 'backgroundColor'))
      await expectNoAxeViolations(root)
    })

    it('leaves today unmarked in server-rendered HTML, so hydration matches any time zone', async () => {
      const html = await renderToString(h(Calendar, { modelValue: undefined }))
      expect(html).not.toContain('aria-current')
      expect(html).not.toMatch(/\sdata-today[=\s>]/)
      expect(html).not.toContain('calendar-today-mark')
    })
  })

  describe('locale', () => {
    it("takes month names, day names and the week's first day from the provider's locale", async () => {
      const { root } = bound(december13(), { calendarLabel: 'Lieferdatum' }, (calendar) =>
        h(ConfigProvider, { locale: 'de-DE' }, () => calendar()),
      )
      await nextTick()
      expect(heading(root).textContent?.trim()).toBe('Dezember 2026')
      expect(group(root).getAttribute('aria-label')).toBe('Lieferdatum, Dezember 2026')
      expect(days(root)[0]!.getAttribute('aria-label')).toBe('Montag, 30. November 2026')
      await expectNoAxeViolations(root)
    })
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir'] as const)(
      'follows a right-to-left page: no dir of its own, ArrowLeft goes forward, arrows flipped (%s)',
      async (setup) => {
        const { root } = bound(december13(), {}, (calendar) =>
          h('div', { dir: 'rtl', class: 'p-4' }, [
            setup === 'page' ? calendar() : h(ConfigProvider, null, () => calendar()),
          ]),
        )
        await nextTick()
        expect(calendarRoot(root).getAttribute('dir')).toBeNull()
        expect(getComputedStyle(calendarRoot(root)).direction).toBe('rtl')
        await expect
          .poll(() => draws(button('Previous month').element(), 'chevron-right'))
          .toBe(true)
        expect(draws(button('Next month').element(), 'chevron-left')).toBe(true)
        await tab()
        await tab()
        await tab()
        await userEvent.keyboard('{ArrowLeft}')
        expect(focusedLabel()).toBe('Monday, December 14, 2026')
        await expectNoAxeViolations(root)
      },
    )

    it('goes the right way after the page flips while a day has focus', async () => {
      const dir = ref<'ltr' | 'rtl'>('ltr')
      const value = shallowRef<Value>(december13())
      render(() => h('div', { dir: dir.value }, [h(Calendar, { modelValue: value.value })]))
      await tab()
      await tab()
      await tab()
      dir.value = 'rtl'
      await nextTick()
      await userEvent.keyboard('{ArrowLeft}')
      expect(focusedLabel()).toBe('Monday, December 14, 2026')
      await expect.poll(() => draws(button('Previous month').element(), 'chevron-right')).toBe(true)
    })

    it('lets Reka write no dir, in server HTML or after mount', async () => {
      const html = await renderToString(
        h('div', { dir: 'rtl' }, [h(Calendar, { modelValue: december13() })]),
      )
      expect(html).not.toContain('dir="ltr"')
      const { root } = bound(december13(), {}, (calendar) => h('div', { dir: 'rtl' }, [calendar()]))
      await nextTick()
      await nextTick()
      expect(root.querySelectorAll('[data-slot="calendar"] [dir]')).toHaveLength(0)
    })

    it('keeps a dir the caller sets on the calendar itself', async () => {
      const { root } = bound(december13(), { dir: 'rtl' })
      await nextTick()
      expect(calendarRoot(root).getAttribute('dir')).toBe('rtl')
      await tab()
      await tab()
      await tab()
      await userEvent.keyboard('{ArrowLeft}')
      expect(focusedLabel()).toBe('Monday, December 14, 2026')
    })
  })

  describe('attributes', () => {
    it('passes other attributes to the root and merges class last', async () => {
      const { root } = bound(december13(), { id: 'delivery', 'data-test': 'x', class: 'w-fit' })
      await nextTick()
      const element = calendarRoot(root)
      expect(element.id).toBe('delivery')
      expect(element.dataset.test).toBe('x')
      expect(element.className).toMatch(/(^| )w-fit$/)
    })

    it("renders one root element that holds Reka's hidden label, so v-show and Transition work", async () => {
      const shown = ref(true)
      const root = render(() =>
        withDirectives(h(Calendar, { modelValue: december13() }), [[vShow, shown.value]]),
      )
      await nextTick()
      expect(root.children).toHaveLength(1)
      expect(root.firstElementChild).toBe(calendarRoot(root))
      const hidden = root.querySelector('[role="heading"][aria-level="2"]')!
      expect(calendarRoot(root).contains(hidden)).toBe(true)
      expect(getComputedStyle(calendarRoot(root)).position).toBe('relative')
      shown.value = false
      await nextTick()
      expect(calendarRoot(root).checkVisibility()).toBe(false)
    })

    it('keys its weekday headers uniquely, with no duplicate-key warning on a locale change', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const locale = ref('en-US')
      render(() =>
        h(ConfigProvider, { locale: locale.value }, () =>
          h(Calendar, { modelValue: december13() }),
        ),
      )
      await nextTick()
      locale.value = 'de-DE'
      await nextTick()
      const duplicate = warn.mock.calls.some((call) => String(call[0]).includes('Duplicate keys'))
      warn.mockRestore()
      expect(duplicate).toBe(false)
    })
  })

  describe('axe, focused day', () => {
    it('has no violations with a day focused, light and dark', async () => {
      const { root } = bound(december13())
      await tab()
      await tab()
      await tab()
      expect(focusedLabel()).toBe('Sunday, December 13, 2026')
      await expectNoAxeViolations(root)
      document.documentElement.classList.add('dark')
      // The days ease their colours; check the settled ones.
      await Promise.all(document.getAnimations().map((animation) => animation.finished))
      await expectNoAxeViolations(root)
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('has no violations in the demo (%s)', async (mode) => {
      const root = await mountDemo('calendar', { mode })
      await nextTick()
      await expectNoAxeViolations(root)
    })
  })
})
