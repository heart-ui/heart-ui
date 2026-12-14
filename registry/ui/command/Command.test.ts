import { ConfigProvider } from 'reka-ui'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, ref, type VNode } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  type CommandSelectEvent,
} from '.'

afterEach(() => {
  unmountAll()
  document.documentElement.removeAttribute('dir')
  document.documentElement.classList.remove('dark')
})

const settle = () => new Promise((resolve) => setTimeout(resolve, 80))

const field = () => document.querySelector<HTMLInputElement>('input[role="combobox"]')!
const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')!
const options = () =>
  [...document.querySelectorAll<HTMLElement>('[role="option"]')].map((option) =>
    option.textContent?.trim(),
  )
const option = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
    (element) => element.textContent?.trim() === name,
  )!
const highlighted = () =>
  document.querySelector<HTMLElement>('[role="option"][data-highlighted]')?.textContent?.trim()
const selectedNames = () =>
  [...document.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]')].map((el) =>
    el.textContent?.trim(),
  )

interface Options {
  root?: Record<string, unknown>
  input?: Record<string, unknown>
  list?: Record<string, unknown>
  wrap?: (node: VNode) => VNode
}

function palette({ root = {}, input = {}, list = {}, wrap }: Options = {}) {
  const chosen: string[] = []
  const select = (event: CommandSelectEvent) => chosen.push(event.detail.value)
  const view = () =>
    h(Command, root, () => [
      h(CommandInput, { placeholder: 'Type a command or search', ...input }),
      h(CommandList, list, () => [
        h(CommandGroup, { heading: 'Pages' }, () => [
          h(CommandItem, { value: 'dashboard', onSelect: select }, () => 'Dashboard'),
          h(CommandItem, { value: 'customers', onSelect: select }, () => 'Customers'),
          h(CommandItem, { value: 'orders', disabled: true, onSelect: select }, () => 'Orders'),
        ]),
        h(CommandGroup, { heading: 'Actions' }, () => [
          h(CommandItem, { value: 'new-invoice', onSelect: select }, () => 'New invoice'),
          h(CommandItem, { value: 'cafe', onSelect: select }, () => 'Café orders'),
        ]),
        h(CommandEmpty, null, () => 'No results.'),
      ]),
    ])
  render(() => (wrap ? wrap(view()) : view()))
  return { chosen }
}

/** Whether any layer of an element's box shadow can be seen (a colour with alpha, and a size). */
function shadowShows(element: HTMLElement) {
  const layer = /([a-z]+\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px/g
  return [...getComputedStyle(element).boxShadow.matchAll(layer)].some(
    ([, color, ...sizes]) =>
      !/[,/]\s*0\)$/.test(color!) && sizes.some((size) => Number(size) !== 0),
  )
}

async function type(text: string) {
  field().focus()
  await userEvent.keyboard(text)
  await settle()
}

describe('Command', () => {
  describe('field', () => {
    it('wires the field to the list as a combobox, named by default', async () => {
      palette()
      await settle()
      const input = field()
      expect(input.tagName).toBe('INPUT')
      expect(input.getAttribute('aria-expanded')).toBe('true')
      expect(input.getAttribute('aria-autocomplete')).toBe('list')
      expect(input.getAttribute('aria-controls')).toBe(listbox().id)
      expect(listbox().id).not.toBe('')
      await expect.element(page.getByRole('combobox', { name: 'Search' })).toBeInTheDocument()
      await expect.element(page.getByRole('listbox', { name: 'Commands' })).toBeInTheDocument()
      expect(options()).toEqual(['Dashboard', 'Customers', 'Orders', 'New invoice', 'Café orders'])
    })

    it('takes its names from searchLabel and listLabel', async () => {
      palette({ input: { searchLabel: 'Find' }, list: { listLabel: 'Shortcuts' } })
      await settle()
      await expect.element(page.getByRole('combobox', { name: 'Find' })).toBeInTheDocument()
      await expect.element(page.getByRole('listbox', { name: 'Shortcuts' })).toBeInTheDocument()
    })

    it('names groups by their heading and marks a disabled item', async () => {
      palette()
      await settle()
      await expect.element(page.getByRole('group', { name: 'Pages' })).toBeInTheDocument()
      await expect.element(page.getByRole('group', { name: 'Actions' })).toBeInTheDocument()
      expect(option('Orders').getAttribute('aria-disabled')).toBe('true')
      expect(option('Dashboard').getAttribute('aria-disabled')).toBeNull()
    })

    it('highlights the first item on mount, named by the field and the only one selected', async () => {
      palette()
      await settle()
      expect(highlighted()).toBe('Dashboard')
      expect(field().getAttribute('aria-activedescendant')).toBe(option('Dashboard').id)
      expect(selectedNames()).toEqual(['Dashboard'])
      expect(option('Customers').getAttribute('aria-selected')).toBe('false')
    })

    it('neither scrolls the page nor takes focus on mount, with or without a field', async () => {
      for (const withInput of [true, false]) {
        window.scrollTo(0, 0)
        render(() =>
          h('div', [
            h('div', { style: { height: '200vh' } }),
            h(Command, null, () => [
              withInput ? h(CommandInput) : null,
              h(CommandList, null, () => [
                h(CommandItem, { value: 'a' }, () => 'Alpha'),
                h(CommandItem, { value: 'b' }, () => 'Beta'),
              ]),
            ]),
          ]),
        )
        await settle()
        expect(highlighted()).toBe('Alpha')
        expect(window.scrollY).toBe(0)
        expect(document.activeElement).toBe(document.body)
        unmountAll()
      }
    })

    it('renders every group, the listbox and its options in server HTML', async () => {
      const html = await renderToString(
        h(Command, null, () => [
          h(CommandInput),
          h(CommandList, null, () => [
            h(CommandGroup, { heading: 'Pages' }, () => [
              h(CommandItem, { value: 'a' }, () => 'Alpha'),
            ]),
            h(CommandEmpty, null, () => 'No results.'),
          ]),
        ]),
      )
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const list = doc.querySelector('[role="listbox"]')
      expect(list?.getAttribute('aria-label')).toBe('Commands')
      expect(doc.querySelector('[role="group"]')!.hasAttribute('hidden')).toBe(false)
      expect(doc.querySelector('[role="option"]')?.textContent?.trim()).toBe('Alpha')
      expect(html).not.toContain('No results.')
    })

    it('keeps the empty message out of server HTML wherever it sits', async () => {
      const html = await renderToString(
        h(Command, null, () => [
          h(CommandInput),
          h(CommandList, null, () => [
            h(CommandEmpty, null, () => 'No results.'),
            h(CommandItem, { value: 'a' }, () => 'Alpha'),
          ]),
        ]),
      )
      expect(html).toContain('Alpha')
      expect(html).not.toContain('No results.')
    })

    it('shows a focus ring around the palette while the field has focus', async () => {
      palette()
      await settle()
      const box = document.querySelector<HTMLElement>('[data-slot="command"]')!
      const resting = getComputedStyle(box).boxShadow
      field().focus()
      await userEvent.keyboard('{Shift}')
      await settle()
      expect(getComputedStyle(box).boxShadow).not.toBe(resting)
      expect(shadowShows(box)).toBe(true)
    })
  })

  describe('filtering', () => {
    it('shows only items containing the text, ignoring case, and highlights the first', async () => {
      palette()
      await type('IN')
      expect(options()).toEqual(['New invoice'])
      expect(highlighted()).toBe('New invoice')
      expect(field().getAttribute('aria-activedescendant')).toBe(option('New invoice').id)
    })

    it('matches across accents and hides groups with no match', async () => {
      palette()
      await type('cafe')
      expect(options()).toEqual(['Café orders'])
      expect(page.getByRole('group', { name: 'Actions' }).query()).not.toBeNull()
      expect(page.getByRole('group', { name: 'Pages' }).query()).toBeNull()
    })

    it('shows the empty message only when nothing matches', async () => {
      palette()
      await settle()
      expect(page.getByText('No results.').query()).toBeNull()
      await type('cust')
      expect(page.getByText('No results.').query()).toBeNull()
      await type('xyz')
      expect(options()).toEqual([])
      await expect.element(page.getByText('No results.')).toBeVisible()
    })
  })

  describe('moving', () => {
    it('moves with the arrows, skipping disabled items and stopping at the ends', async () => {
      palette()
      await settle()
      field().focus()
      await userEvent.keyboard('{ArrowUp}')
      await settle()
      expect(highlighted()).toBe('Dashboard')
      await userEvent.keyboard('{ArrowDown}')
      await settle()
      expect(highlighted()).toBe('Customers')
      await userEvent.keyboard('{ArrowDown}')
      await settle()
      expect(highlighted()).toBe('New invoice')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await settle()
      expect(highlighted()).toBe('Café orders')
      await userEvent.keyboard('{ArrowUp}')
      await settle()
      expect(highlighted()).toBe('New invoice')
      expect(field().getAttribute('aria-activedescendant')).toBe(option('New invoice').id)
      expect(selectedNames()).toEqual(['New invoice'])
      expect(document.activeElement).toBe(field())
    })

    it('goes to the first and last item with Home and End', async () => {
      palette()
      await settle()
      field().focus()
      await userEvent.keyboard('{End}')
      await settle()
      expect(highlighted()).toBe('Café orders')
      await userEvent.keyboard('{Home}')
      await settle()
      expect(highlighted()).toBe('Dashboard')
    })

    it.each(['light', 'dark'] as const)(
      'paints the highlighted item apart from the box (%s)',
      async (mode) => {
        document.documentElement.classList.toggle('dark', mode === 'dark')
        palette()
        await settle()
        const box = document.querySelector<HTMLElement>('[data-slot="command"]')!
        const fill = getComputedStyle(option('Dashboard')).backgroundColor
        expect(fill).not.toBe(getComputedStyle(box).backgroundColor)
        expect(fill).not.toBe(getComputedStyle(option('Customers')).backgroundColor)
      },
    )

    it('highlights an item under the pointer', async () => {
      palette()
      await settle()
      await userEvent.hover(option('New invoice'))
      await settle()
      expect(highlighted()).toBe('New invoice')
      expect(selectedNames()).toEqual(['New invoice'])
    })
  })

  describe('choosing', () => {
    it('emits select with the value on Enter, every time, and keeps nothing checked', async () => {
      const { chosen } = palette()
      await settle()
      field().focus()
      await userEvent.keyboard('{ArrowDown}{Enter}')
      await settle()
      expect(chosen).toEqual(['customers'])
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(chosen).toEqual(['customers', 'customers'])
      expect(document.querySelector('[role="option"][data-state="checked"]')).toBeNull()
      expect(selectedNames()).toEqual(['Customers'])
    })

    it('emits select on a click and leaves focus in the field', async () => {
      const { chosen } = palette()
      await settle()
      field().focus()
      await userEvent.click(option('Café orders'))
      await settle()
      expect(chosen).toEqual(['cafe'])
      expect(document.activeElement).toBe(field())
    })

    it('never runs a disabled item', async () => {
      const { chosen } = palette()
      await settle()
      await userEvent.click(option('Orders'), { force: true })
      await settle()
      expect(chosen).toEqual([])
    })

    it('keeps Enter from submitting an enclosing form while an item is highlighted', async () => {
      let submits = 0
      const { chosen } = palette({
        wrap: (node) =>
          h(
            'form',
            {
              onSubmit: (event: Event) => {
                event.preventDefault()
                submits++
              },
            },
            [node],
          ),
      })
      await settle()
      field().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(chosen).toEqual(['dashboard'])
      expect(submits).toBe(0)
    })
  })

  describe('highlight', () => {
    it('drops aria-activedescendant when nothing matches, and Enter does nothing', async () => {
      const { chosen } = palette()
      await type('xyz')
      expect(field().hasAttribute('aria-activedescendant')).toBe(false)
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(chosen).toEqual([])
    })

    it('highlights the first item again when the text clears', async () => {
      palette()
      await type('xyz')
      await userEvent.keyboard('{Backspace}{Backspace}{Backspace}')
      await settle()
      expect(highlighted()).toBe('Dashboard')
      expect(field().getAttribute('aria-activedescendant')).toBe(option('Dashboard').id)
    })

    it('highlights the first new item when the caller replaces the results', async () => {
      const results = ref(['Alpha', 'Beta'])
      render(() =>
        h(Command, { filter: false }, () => [
          h(CommandInput),
          h(CommandList, null, () =>
            results.value.map((name) => h(CommandItem, { key: name, value: name }, () => name)),
          ),
        ]),
      )
      await settle()
      field().focus()
      await userEvent.keyboard('{ArrowDown}')
      await settle()
      expect(highlighted()).toBe('Beta')
      results.value = ['Gamma', 'Delta']
      await settle()
      expect(highlighted()).toBe('Gamma')
      expect(field().getAttribute('aria-activedescendant')).toBe(option('Gamma').id)
    })
  })

  describe('filter off', () => {
    it('shows every item whatever is typed, and reports the text', async () => {
      const query = ref('')
      palette({
        root: { filter: false },
        input: { modelValue: query.value, 'onUpdate:modelValue': (v: string) => (query.value = v) },
      })
      await type('zzz')
      expect(query.value).toBe('zzz')
      expect(options()).toEqual(['Dashboard', 'Customers', 'Orders', 'New invoice', 'Café orders'])
      expect(page.getByText('No results.').query()).toBeNull()
    })

    it('shows the empty message when the caller renders no items', async () => {
      render(() =>
        h(Command, { filter: false }, () => [
          h(CommandInput),
          h(CommandList, null, () => [h(CommandEmpty, null, () => 'No customer matches.')]),
        ]),
      )
      await settle()
      await expect.element(page.getByText('No customer matches.')).toBeVisible()
    })
  })

  describe('dialog', () => {
    function dialog(props: Record<string, unknown> = {}, keepOpen = false) {
      const open = ref(false)
      const events: string[] = []
      const select = (event: CommandSelectEvent) => {
        events.push(`select:${event.detail.value}`)
        if (keepOpen) event.preventDefault()
      }
      render(() =>
        h('div', [
          h(Button, { onClick: () => (open.value = true) }, () => 'Open palette'),
          h(
            CommandDialog,
            {
              ...props,
              open: open.value,
              'onUpdate:open': (next: boolean) => {
                events.push(`open:${next}`)
                open.value = next
              },
            },
            () => [
              h(CommandInput),
              h(CommandList, null, () => [
                h(CommandItem, { value: 'dashboard', onSelect: select }, () => 'Dashboard'),
                h(CommandItem, { value: 'customers', onSelect: select }, () => 'Customers'),
              ]),
            ],
          ),
        ]),
      )
      return { open, events }
    }
    const opener = () => page.getByRole('button', { name: 'Open palette' })
    const fade = () => new Promise((resolve) => setTimeout(resolve, 400))

    it('opens a modal dialog named by default, with focus in the field', async () => {
      dialog()
      await userEvent.click(opener())
      await fade()
      const element = page.getByRole('dialog', { name: 'Command palette' })
      await expect.element(element).toBeVisible()
      // Modal: Reka hides the rest of the page from assistive tech.
      const button = [...document.querySelectorAll('button')].find(
        (element) => element.textContent?.trim() === 'Open palette',
      )!
      expect(button.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(document.activeElement).toBe(field())
      const body = document.querySelector<HTMLElement>('[data-slot="dialog-body"]')!
      expect(getComputedStyle(body).paddingTop).toBe(getComputedStyle(body).paddingBottom)
      expect(Number.parseFloat(getComputedStyle(body).paddingTop)).toBe(0)
      expect(shadowShows(document.querySelector<HTMLElement>('[data-slot="command"]')!)).toBe(false)
    })

    it('takes its name from titleLabel', async () => {
      dialog({ titleLabel: 'Go to' })
      await userEvent.click(opener())
      await fade()
      await expect.element(page.getByRole('dialog', { name: 'Go to' })).toBeVisible()
    })

    it('closes after a choice and returns focus to the opener', async () => {
      const { open, events } = dialog()
      await userEvent.click(opener())
      await fade()
      await userEvent.keyboard('{ArrowDown}{Enter}')
      await fade()
      expect(events).toEqual(['select:customers', 'open:false'])
      expect(open.value).toBe(false)
      expect(document.querySelector('[role="dialog"]')).toBeNull()
      expect(document.activeElement).toBe(opener().element())
    })

    it('stays open when the select handler prevents the default', async () => {
      const { open, events } = dialog({}, true)
      await userEvent.click(opener())
      await fade()
      await userEvent.click(page.getByRole('option', { name: 'Customers' }))
      await fade()
      expect(events).toEqual(['select:customers'])
      expect(open.value).toBe(true)
      expect(document.activeElement).toBe(field())
    })

    it('closes on Escape without choosing', async () => {
      const { events } = dialog()
      await userEvent.click(opener())
      await fade()
      await userEvent.keyboard('{Escape}')
      await fade()
      expect(events).toEqual(['open:false'])
      expect(document.activeElement).toBe(opener().element())
    })
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir'] as const)(
      'writes no dir on a right-to-left page (%s)',
      async (wrap) => {
        document.documentElement.setAttribute('dir', 'rtl')
        palette({
          wrap: wrap === 'page' ? undefined : (node) => h(ConfigProvider, null, () => node),
        })
        await settle()
        const box = document.querySelector<HTMLElement>('[data-slot="command"]')!
        expect(box.querySelectorAll('[dir]')).toHaveLength(0)
        expect(box.hasAttribute('dir')).toBe(false)
        expect(getComputedStyle(box).direction).toBe('rtl')
      },
    )
  })

  describe('attributes', () => {
    it('merges class on each part and passes attributes to the input', async () => {
      render(() =>
        h(Command, { class: 'box-extra' }, () => [
          h(CommandInput, { class: 'row-extra', id: 'palette-search', 'aria-describedby': 'hint' }),
          h(CommandList, { class: 'list-extra' }, () => [
            h(CommandGroup, { heading: 'Pages', class: 'group-extra' }, () => [
              h(CommandItem, { value: 'a', class: 'item-extra' }, () => 'Alpha'),
            ]),
            h(CommandEmpty, { class: 'empty-extra' }, () => 'None'),
          ]),
        ]),
      )
      await settle()
      expect(document.querySelector('[data-slot="command"]')!.classList).toContain('box-extra')
      expect(field().closest('.row-extra')).not.toBeNull()
      expect(field().classList).not.toContain('row-extra')
      expect(field().id).toBe('palette-search')
      expect(field().getAttribute('aria-describedby')).toBe('hint')
      expect(listbox().classList).toContain('list-extra')
      expect(page.getByRole('group', { name: 'Pages' }).element().classList).toContain(
        'group-extra',
      )
      expect(option('Alpha').classList).toContain('item-extra')
      await type('zzz')
      expect(page.getByText('None').element().classList).toContain('empty-extra')
    })

    it('merges class and passes attributes to the dialog element', async () => {
      render(() =>
        h(CommandDialog, { open: true, class: 'dialog-extra', 'data-test': 'palette' }, () => [
          h(CommandInput),
          h(CommandList, null, () => [h(CommandItem, { value: 'a' }, () => 'Alpha')]),
        ]),
      )
      await settle()
      const element = document.querySelector<HTMLElement>('[role="dialog"]')!
      expect(element.classList).toContain('dialog-extra')
      expect(element.dataset.test).toBe('palette')
    })
  })

  describe('axe', () => {
    const fade = () => new Promise((resolve) => setTimeout(resolve, 400))

    it('reports no violations at rest, with a disabled item, and filtered to nothing', async () => {
      palette()
      await settle()
      await expectNoAxeViolations()
      await type('xyz')
      await expectNoAxeViolations()
    })

    it('reports no violations right to left', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      palette()
      await settle()
      await expectNoAxeViolations()
    })

    it.each(['light', 'dark'] as const)(
      'reports no violations in the dialog (%s)',
      async (mode) => {
        document.documentElement.classList.toggle('dark', mode === 'dark')
        try {
          render(() =>
            h(CommandDialog, { open: true }, () => [
              h(CommandInput, { placeholder: 'Type a command or search' }),
              h(CommandList, null, () => [
                h(CommandGroup, { heading: 'Pages' }, () => [
                  h(CommandItem, { value: 'a' }, () => 'Alpha'),
                  h(CommandItem, { value: 'b', disabled: true }, () => 'Beta'),
                ]),
              ]),
            ]),
          )
          await fade()
          await expectNoAxeViolations(document.querySelector<HTMLElement>('[role="dialog"]')!)
        } finally {
          document.documentElement.classList.remove('dark')
        }
      },
    )

    it.each([
      ['light', 1024],
      ['dark', 1024],
      ['light', 375],
    ] as const)('reports no violations in the %s demo at %d px', async (mode, width) => {
      await page.viewport(width, 800)
      await mountDemo('command', { mode })
      await fade()
      await expectNoAxeViolations()
    })
  })
})
