import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { FilterBar, type FilterBarFilter } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(() => unmountAll())

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

// The popover's and the select's enter animation, as in their own tests.
const fade = () => new Promise((resolve) => setTimeout(resolve, 400))

const status: FilterBarFilter = {
  id: 'status',
  label: 'Status',
  options: [
    { value: 'active', label: 'Active' },
    { value: 'trial', label: 'Trial' },
    { value: 'churned', label: 'Churned' },
  ],
}
const plan: FilterBarFilter = {
  id: 'plan',
  label: 'Plan',
  options: [
    { value: 'free', label: 'Free' },
    { value: 'team', label: 'Team' },
  ],
}
const extra = (id: string, label: string): FilterBarFilter => ({
  id,
  label,
  options: [
    { value: `${id}-a`, label: `${label} A` },
    { value: `${id}-b`, label: `${label} B` },
  ],
})
const four = [status, plan, extra('owner', 'Owner'), extra('region', 'Region')]
const five = [...four, extra('source', 'Source')]

// Mounts the bar with both models held in refs, as a page would bind them.
function renderBar(
  props: Record<string, unknown> = {},
  start: { search?: string; values?: Record<string, string> } = {},
) {
  const search = ref(start.search ?? '')
  const values = ref<Record<string, string>>(start.values ?? {})
  render(() =>
    h(FilterBar, {
      filters: [status, plan],
      ...props,
      search: search.value,
      'onUpdate:search': (value: string) => (search.value = value),
      values: values.value,
      'onUpdate:values': (value: Record<string, string>) => (values.value = value),
    }),
  )
  return { search, values }
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="filter-bar"]')!
const searchField = () => page.getByRole('searchbox', { name: 'Search' })
const clear = () => page.getByRole('button', { name: 'Clear filters' })
const filtersButton = () => page.getByRole('button', { name: /^Filters/ })

async function choose(combobox: string, option: string) {
  await userEvent.click(page.getByRole('combobox', { name: combobox }).element())
  await fade()
  await userEvent.click(page.getByRole('option', { name: option }).element())
  await settle()
}

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('FilterBar', () => {
  describe('search', () => {
    it('is a search landmark whose first control is the search field', async () => {
      renderBar()
      await settle()
      expect(root().getAttribute('role')).toBe('search')
      const first = root().querySelector('input, button')
      expect(first).toBe(searchField().element())
      expect(searchField().element().getAttribute('type')).toBe('search')
    })

    it('updates v-model:search as the person types', async () => {
      const { search } = renderBar()
      await settle()
      await userEvent.fill(searchField().element(), 'ada')
      expect(search.value).toBe('ada')
    })

    it('names the search field by searchLabel', async () => {
      renderBar({ searchLabel: 'Search customers' })
      await settle()
      expect(page.getByRole('searchbox', { name: 'Search customers' }).element()).toBeTruthy()
    })
  })

  describe('inline filters', () => {
    it('shows up to four filters as selects named by their labels', async () => {
      renderBar({ filters: four })
      await settle()
      for (const filter of four) {
        expect(root().contains(page.getByRole('combobox', { name: filter.label }).element())).toBe(
          true,
        )
      }
      expect(filtersButton().query()).toBeNull()
    })

    it("sets a filter's value when an option is chosen, and removes it on Any", async () => {
      const { values } = renderBar()
      await settle()
      await choose('Status', 'Trial')
      expect(values.value).toEqual({ status: 'trial' })
      await choose('Plan', 'Team')
      expect(values.value).toEqual({ status: 'trial', plan: 'team' })
      await choose('Status', 'Any')
      expect(values.value).toEqual({ plan: 'team' })
    })

    it("keeps each filter's name visible beside its chosen value", async () => {
      renderBar({}, { values: { status: 'trial' } })
      await settle()
      const trigger = page.getByRole('combobox', { name: 'Status' }).element()
      expect(trigger.textContent).toContain('Trial')
      const label = root().querySelector<HTMLLabelElement>(`label[for="${trigger.id}"]`)
      expect(label?.textContent?.trim()).toBe('Status')
      expect(label!.getClientRects().length).toBeGreaterThan(0)
    })

    it('renames Any by anyLabel', async () => {
      renderBar({ anyLabel: 'All' })
      await settle()
      await userEvent.click(page.getByRole('combobox', { name: 'Status' }).element())
      await fade()
      expect(page.getByRole('option', { name: 'All' }).element()).toBeTruthy()
    })
  })

  describe('inline filters by keyboard', () => {
    it('opens a select with Enter and chooses an option by its first letter', async () => {
      const { values } = renderBar()
      await settle()
      const trigger = page.getByRole('combobox', { name: 'Status' }).element() as HTMLElement
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(page.getByRole('listbox').query()).not.toBeNull()
      await userEvent.keyboard('t')
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(values.value).toEqual({ status: 'trial' })
      expect(document.activeElement).toBe(trigger)
    })
  })

  describe('inline filters by arrow keys', () => {
    it('moves through the options with the arrow keys and chooses with Enter', async () => {
      const { values } = renderBar()
      await settle()
      const trigger = page.getByRole('combobox', { name: 'Status' }).element() as HTMLElement
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
      await fade()
      expect(values.value).toEqual({ status: 'trial' })
      expect(document.activeElement).toBe(trigger)
    })
  })

  describe('filters popover', () => {
    it('collapses more than four filters into a Filters popover holding every filter', async () => {
      const { values } = renderBar({ filters: five })
      await settle()
      expect(root().querySelector('[role="combobox"]')).toBeNull()
      await userEvent.click(filtersButton().element())
      await fade()
      const panel = page.getByRole('dialog').element()
      for (const filter of five) {
        const select = page.getByRole('combobox', { name: filter.label }).element()
        expect(panel.contains(select)).toBe(true)
      }
      await choose('Source', 'Source B')
      expect(values.value).toEqual({ source: 'source-b' })
      expect(page.getByRole('dialog').query()).not.toBeNull()
    })

    it('counts the filters that are set in its name, and renames it by filtersLabel', async () => {
      renderBar({ filters: five, filtersLabel: 'More filters' }, { values: { status: 'active' } })
      await settle()
      expect(page.getByRole('button', { name: 'More filters 1 set' }).element()).toBeTruthy()
      unmountAll()
      renderBar({ filters: five }, { values: { status: 'active', plan: 'team' } })
      await settle()
      expect(page.getByRole('button', { name: 'Filters 2 set' }).element()).toBeTruthy()
      unmountAll()
      renderBar({ filters: five, setLabel: 'active' }, { values: { status: 'active' } })
      await settle()
      expect(page.getByRole('button', { name: 'Filters 1 active' }).element()).toBeTruthy()
      unmountAll()
      renderBar({ filters: five })
      await settle()
      expect(filtersButton().element().textContent!.trim()).toBe('Filters')
    })
  })

  describe('filters popover by keyboard', () => {
    it('opens with Enter, chooses inside, and closes with Escape back on its button', async () => {
      const { values } = renderBar({ filters: five })
      await settle()
      const button = filtersButton().element() as HTMLElement
      button.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      const panel = page.getByRole('dialog').element()
      const status = page.getByRole('combobox', { name: 'Status' }).element() as HTMLElement
      expect(panel.contains(status)).toBe(true)
      status.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await userEvent.keyboard('t')
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(values.value).toEqual({ status: 'trial' })
      expect(document.activeElement).toBe(status)
      await userEvent.keyboard('{Escape}')
      await fade()
      expect(page.getByRole('dialog').query()).toBeNull()
      expect(document.activeElement).toBe(button)
    })
  })

  describe('clear', () => {
    it('shows only while the search or a filter is set', async () => {
      renderBar()
      await settle()
      expect(clear().query()).toBeNull()
      unmountAll()
      renderBar({}, { search: 'ada' })
      await settle()
      expect(clear().query()).not.toBeNull()
      unmountAll()
      renderBar({}, { values: { status: 'active' } })
      await settle()
      expect(clear().query()).not.toBeNull()
    })

    it("shows while values holds a filter the bar doesn't list", async () => {
      renderBar({}, { values: { region: 'emea' } })
      await settle()
      expect(clear().query()).not.toBeNull()
    })

    it('stays hidden while values holds only empty values', async () => {
      renderBar({}, { values: { status: '' } })
      await settle()
      expect(clear().query()).toBeNull()
    })

    it('empties the search and every filter', async () => {
      const { search, values } = renderBar(
        { filters: five },
        { search: 'ada', values: { status: 'active', source: 'source-a' } },
      )
      await settle()
      await userEvent.click(clear().element())
      await settle()
      expect(search.value).toBe('')
      expect(values.value).toEqual({})
      expect(clear().query()).toBeNull()
    })

    it('moves focus to the search field when chosen by keyboard', async () => {
      renderBar({}, { values: { status: 'active' } })
      await settle()
      clear().element().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(searchField().element())
    })

    it('renames Clear filters by clearLabel', async () => {
      renderBar({ clearLabel: 'Reset' }, { search: 'ada' })
      await settle()
      expect(page.getByRole('button', { name: 'Reset' }).element()).toBeTruthy()
    })
  })

  describe('at 375 px', () => {
    beforeEach(() => page.viewport(375, 800))

    const longFilters: FilterBarFilter[] = [
      {
        id: 'segment',
        label: 'Customer segment by lifetime revenue band',
        options: [
          { value: 'enterprise', label: 'Enterprise accounts above one million in yearly revenue' },
        ],
      },
      status,
    ]

    it('keeps every control in the window and at least control-md tall', async () => {
      renderBar(
        { filters: longFilters, searchLabel: 'Search customers by name, email or company' },
        { values: { segment: 'enterprise' } },
      )
      await settle()
      const min = length('var(--spacing-control-md)')
      // The search's box is the Input's bordered wrapper; a click anywhere in it focuses the field.
      const controls = [...root().querySelectorAll<HTMLElement>('[data-slot="input"], button')]
      expect(controls.length).toBe(4)
      for (const control of controls) {
        expect(box(control).height).toBeGreaterThanOrEqual(min - 0.5)
        expect(box(control).right).toBeLessThanOrEqual(window.innerWidth)
      }
      expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })

    it('gives each select at least half the bar beside a long label', async () => {
      renderBar({ filters: longFilters }, { values: { segment: 'enterprise' } })
      await settle()
      for (const trigger of root().querySelectorAll('[role="combobox"]')) {
        expect(box(trigger).width).toBeGreaterThanOrEqual(box(root()).width / 2)
      }
    })

    it('keeps the open Filters popover and its selects in the window', async () => {
      renderBar({ filters: [...longFilters, ...four.slice(1)] }, { values: { status: 'trial' } })
      await settle()
      expect(box(filtersButton().element()).height).toBeGreaterThanOrEqual(
        length('var(--spacing-control-md)') - 0.5,
      )
      await userEvent.click(filtersButton().element())
      await fade()
      const panel = page.getByRole('dialog').element()
      expect(box(panel).left).toBeGreaterThanOrEqual(0)
      expect(box(panel).right).toBeLessThanOrEqual(window.innerWidth)
      expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth + 1)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })
  })

  describe('demo', () => {
    const rowStatuses = () =>
      [...document.querySelectorAll('tbody tr')].map((row) =>
        row.querySelector('td:last-child')!.textContent!.trim().toLowerCase(),
      )

    it('narrows the table to the rows a filter matches', async () => {
      await mountDemo('filter-bar', { state: 'default' })
      await settle()
      await choose('Status', 'Churned')
      const statuses = rowStatuses()
      expect(statuses.length).toBeGreaterThan(0)
      expect(new Set(statuses)).toEqual(new Set(['churned']))
    })

    it('shows a no-results state whose button clears the filters', async () => {
      await mountDemo('filter-bar', { state: 'default' })
      await settle()
      await userEvent.fill(page.getByRole('searchbox').element(), 'no such customer')
      await settle()
      expect(document.querySelectorAll('tbody tr').length).toBe(0)
      // One button per name: the bar's Clear filters and the empty state's own action.
      expect(page.getByRole('button', { name: 'Clear filters' }).elements().length).toBe(1)
      await userEvent.click(
        page.getByRole('button', { name: 'Clear search and filters' }).element(),
      )
      await settle()
      expect((page.getByRole('searchbox').element() as HTMLInputElement).value).toBe('')
      expect(document.querySelectorAll('tbody tr').length).toBeGreaterThan(0)
    })
  })

  describe('demo data states', () => {
    it('shows skeleton rows in a busy data region while loading, with the bar in place', async () => {
      await mountDemo('filter-bar', { state: 'loading' })
      await settle()
      expect(root()).toBeTruthy()
      expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
      expect(document.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0)
      expect(document.querySelectorAll('tbody tr').length).toBe(0)
      // Pagination shows only while there are rows to page.
      expect(page.getByRole('navigation', { name: 'Pagination' }).query()).toBeNull()
    })

    it('shows an error with Retry, which brings the rows back', async () => {
      await mountDemo('filter-bar', { state: 'error' })
      await settle()
      expect(root()).toBeTruthy()
      expect(document.querySelector('[role="alert"], [data-slot="alert"]')).not.toBeNull()
      expect(document.querySelectorAll('tbody tr').length).toBe(0)
      expect(page.getByRole('navigation', { name: 'Pagination' }).query()).toBeNull()
      await userEvent.click(page.getByRole('button', { name: 'Retry' }).element())
      await settle()
      expect(document.querySelectorAll('tbody tr').length).toBeGreaterThan(0)
      expect(page.getByRole('navigation', { name: 'Pagination' }).query()).not.toBeNull()
    })
  })

  describe('demo retry focus', () => {
    it('moves focus to the search field when Retry, chosen by keyboard, goes away', async () => {
      await mountDemo('filter-bar', { state: 'error' })
      await settle()
      ;(page.getByRole('button', { name: 'Retry' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(page.getByRole('searchbox').element())
    })
  })

  describe('axe', () => {
    const states = ['default', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('filter-bar', { mode, state })
          await settle()
          // A state the demo doesn't offer falls back to default, so check it is the one shown.
          expect(document.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe(state)
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it.each(states)(
      'reports no violations and never scrolls sideways at 375 px in the %s state',
      async (state) => {
        await page.viewport(375, 800)
        await mountDemo('filter-bar', { state })
        await settle()
        expect(document.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe(state)
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        if (state !== 'long') return
        await userEvent.click(filtersButton().element())
        await fade()
        const panel = page.getByRole('dialog').element()
        await expectNoAxeViolations(panel)
        expect(box(panel).right).toBeLessThanOrEqual(window.innerWidth)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })
})
