import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { TableToolbar, type TableToolbarKey } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(() => unmountAll())

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

// Mounts the toolbar with its selection held in a ref, as a page would bind it. Each action
// records the keys it was given; "Archive" also clears the selection, as a finished action does.
function renderToolbar(
  start: TableToolbarKey[] = [],
  props: Record<string, unknown> = {},
  actionLabels = ['Export', 'Archive'],
) {
  const selected = ref<TableToolbarKey[]>(start)
  const given: TableToolbarKey[][] = []
  render(() =>
    h('div', [
      h(
        TableToolbar,
        {
          ...props,
          selected: selected.value,
          'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
        },
        {
          default: () => h('span', '48 customers'),
          actions: ({ selected: keys }: { selected: TableToolbarKey[] }) =>
            actionLabels.map((label) =>
              h(
                Button,
                // As the spec asks of a caller's action: it grows and its label wraps.
                {
                  class: 'h-auto min-h-control-md max-w-full py-1 *:min-w-0',
                  onClick: () => {
                    given.push([...keys])
                    if (label === 'Archive') selected.value = []
                  },
                },
                () => h('span', { class: 'min-w-0 wrap-break-word whitespace-normal' }, label),
              ),
            ),
        },
      ),
      h('button', { type: 'button', 'data-testid': 'outside' }, 'Outside'),
    ]),
  )
  return { selected, given }
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="table-toolbar"]')!
const live = () => root().querySelector<HTMLElement>('[aria-live="polite"]')
const clear = () => page.getByRole('button', { name: 'Clear selection' })
const button = (name: string) => page.getByRole('button', { name })

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('TableToolbar', () => {
  describe('nothing selected', () => {
    it('shows its default slot and no count, actions or Clear selection', async () => {
      renderToolbar()
      await settle()
      expect(root().textContent).toContain('48 customers')
      expect(live()?.textContent?.trim() ?? '').toBe('')
      expect(button('Export').query()).toBeNull()
      expect(clear().query()).toBeNull()
    })
  })

  describe('rows selected', () => {
    it('is a group named by toolbarLabel', async () => {
      renderToolbar(['a'])
      await settle()
      expect(page.getByRole('group', { name: 'Table actions' }).element()).toBe(root())
      unmountAll()
      renderToolbar(['a'], { toolbarLabel: 'Customer actions' })
      await settle()
      expect(page.getByRole('group', { name: 'Customer actions' }).element()).toBe(root())
    })

    it('shows the count in a polite live region from its first render', async () => {
      renderToolbar(['a', 'b', 'c'])
      await nextTick()
      expect(live()!.textContent!.trim()).toBe('3 selected')
      expect(root().textContent).not.toContain('48 customers')
    })

    it('keeps the live region mounted while nothing is selected, so the first count is announced', async () => {
      const { selected } = renderToolbar()
      await settle()
      const region = live()
      expect(region).not.toBeNull()
      expect(region!.getClientRects().length).toBeGreaterThan(0)
      selected.value = ['a']
      await settle()
      expect(live()).toBe(region)
      expect(region!.textContent!.trim()).toBe('1 selected')
    })

    it('renames the count by selectedLabel and Clear selection by clearLabel', async () => {
      renderToolbar([1, 2], { selectedLabel: '{count} customers chosen', clearLabel: 'Deselect' })
      await settle()
      expect(live()!.textContent!.trim()).toBe('2 customers chosen')
      expect(button('Deselect').query()).not.toBeNull()
    })

    it('passes the selected keys to the actions slot', async () => {
      const { given } = renderToolbar(['a', 'b'])
      await settle()
      await userEvent.click(button('Export').element())
      expect(given).toEqual([['a', 'b']])
    })

    it('empties the selection with Clear selection, and goes back to its default slot', async () => {
      const { selected } = renderToolbar(['a', 'b'])
      await settle()
      await userEvent.click(clear().element())
      await settle()
      expect(selected.value).toEqual([])
      expect(root().textContent).toContain('48 customers')
      expect(live()!.textContent!.trim()).toBe('')
      expect(button('Export').query()).toBeNull()
    })

    it('updates the count as the selection changes', async () => {
      const { selected } = renderToolbar(['a'])
      await settle()
      selected.value = ['a', 'b']
      await settle()
      expect(live()!.textContent!.trim()).toBe('2 selected')
    })
  })

  describe('focus', () => {
    it('moves focus to the toolbar, with its ring, when Clear selection chosen by keyboard goes away', async () => {
      renderToolbar(['a'])
      await settle()
      ;(clear().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(root())
      expect(root().matches(':focus-visible')).toBe(true)
      expect(getComputedStyle(root()).boxShadow).not.toBe('none')
    })

    it('moves focus to the toolbar when an action that clears the selection goes away', async () => {
      renderToolbar(['a'])
      await settle()
      ;(button('Archive').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(root())
    })

    it('moves focus to the toolbar when an action in a menu clears the selection', async () => {
      const selected = ref<TableToolbarKey[]>(['a'])
      render(() =>
        h(
          TableToolbar,
          {
            selected: selected.value,
            'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
          },
          {
            actions: () =>
              h(DropdownMenu, null, () => [
                h(DropdownMenuTrigger, { asChild: true }, () => h(Button, null, () => 'More')),
                h(DropdownMenuContent, null, () =>
                  h(DropdownMenuItem, { onSelect: () => (selected.value = []) }, () => 'Archive'),
                ),
              ]),
          },
        ),
      )
      await settle()
      ;(button('More').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await new Promise((resolve) => setTimeout(resolve, 400))
      await expect.element(page.getByRole('menuitem', { name: 'Archive' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(document.activeElement).toBe(root())
    })

    // A trigger that keeps focus off itself on press, as Safari and Firefox on macOS do with a
    // button: the menu opened by pointer gets the first focus.
    const noFocusOnPress = { onMousedown: (event: MouseEvent) => event.preventDefault() }
    const wait = () => new Promise((resolve) => setTimeout(resolve, 400))

    function renderWithMenus(onArchive?: () => void) {
      const selected = ref<TableToolbarKey[]>(['a'])
      const menu = (trigger: string, item: string, choose: () => void) =>
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () => h(Button, noFocusOnPress, () => trigger)),
          h(DropdownMenuContent, null, () => h(DropdownMenuItem, { onSelect: choose }, () => item)),
        ])
      render(() =>
        h('div', [
          h(
            TableToolbar,
            {
              selected: selected.value,
              'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
            },
            {
              actions: () =>
                menu('More', 'Archive', () => {
                  selected.value = []
                  onArchive?.()
                }),
            },
          ),
          menu('Row actions', 'Delete', () => (selected.value = [])),
          h('button', { type: 'button' }, 'Outside'),
        ]),
      )
      return { selected }
    }

    it('moves focus to the toolbar when a menu opened by pointer clears the selection', async () => {
      renderWithMenus()
      await settle()
      await userEvent.click(button('More').element())
      await wait()
      await userEvent.click(page.getByRole('menuitem', { name: 'Archive' }).element())
      await wait()
      expect(document.activeElement).toBe(root())
    })

    it("leaves focus to another menu that clears the selection, after the toolbar's menu closed", async () => {
      renderWithMenus()
      await settle()
      ;(button('More').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await wait()
      // A press outside dismisses the modal menu; the page under it takes no pointer events, so
      // the press goes to the page itself and no element takes focus.
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
      await wait()
      await userEvent.click(button('Row actions').element())
      await wait()
      await userEvent.click(page.getByRole('menuitem', { name: 'Delete' }).element())
      await wait()
      expect(document.activeElement).not.toBe(root())
      expect(root().hasAttribute('tabindex')).toBe(false)
    })

    it('leaves focus where an action moved it after clearing the selection', async () => {
      renderWithMenus(() => {
        void nextTick(() => (button('Outside').element() as HTMLElement).focus())
      })
      await settle()
      ;(button('More').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await wait()
      await userEvent.keyboard('{Enter}')
      await wait()
      expect(document.activeElement).toBe(button('Outside').element())
      expect(root().hasAttribute('tabindex')).toBe(false)
    })

    it('stays focusable while focus leaves only the window', async () => {
      renderToolbar(['a'])
      await settle()
      ;(clear().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      // A window switch blurs the focused element with no new target, and focus stays on it.
      root().dispatchEvent(new FocusEvent('blur', { relatedTarget: null }))
      root().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      await settle()
      expect(document.activeElement).toBe(root())
      expect(root().getAttribute('tabindex')).toBe('-1')
    })

    it('leaves focus in the dialog that holds the toolbar when the selection empties', async () => {
      const selected = ref<TableToolbarKey[]>(['a'])
      render(() =>
        h('div', { role: 'dialog', 'aria-label': 'Customers' }, [
          h(
            TableToolbar,
            {
              selected: selected.value,
              'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
            },
            { actions: () => h(Button, null, () => 'Export') },
          ),
          h('button', { type: 'button' }, 'Row'),
        ]),
      )
      await settle()
      ;(button('Export').element() as HTMLElement).focus()
      const row = button('Row').element() as HTMLElement
      row.focus()
      selected.value = []
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(document.activeElement).toBe(row)
      expect(root().hasAttribute('tabindex')).toBe(false)
    })

    it('leaves focus in a panel that was open before the toolbar was used', async () => {
      const selected = ref<TableToolbarKey[]>(['a'])
      render(() =>
        h('div', [
          h(
            TableToolbar,
            {
              selected: selected.value,
              'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
            },
            { actions: () => h(Button, null, () => 'Export') },
          ),
          h('div', { role: 'dialog', 'aria-label': 'Details' }, [
            h('button', { type: 'button', onClick: () => (selected.value = []) }, 'Deselect'),
          ]),
        ]),
      )
      await settle()
      ;(button('Export').element() as HTMLElement).focus()
      const deselect = button('Deselect').element() as HTMLElement
      deselect.focus()
      await userEvent.keyboard('{Enter}')
      await wait()
      expect(document.activeElement).toBe(deselect)
      expect(root().hasAttribute('tabindex')).toBe(false)
    })

    // A menu item that opens a dialog: as Reka's default leaves it (focus goes back to the
    // trigger as the menu closes), or with that skipped and the dialog opening after the menu
    // unmounted. A pause on the item before choosing it is the keyboard user's.
    async function chooseDialogFromMenu(options: { skipRestore: boolean; pause: number }) {
      const selected = ref<TableToolbarKey[]>(['a'])
      const open = ref(false)
      const openDialog = () =>
        options.skipRestore ? setTimeout(() => (open.value = true), 300) : (open.value = true)
      render(() =>
        h('div', [
          h(
            TableToolbar,
            {
              selected: selected.value,
              'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
            },
            {
              actions: () =>
                h(DropdownMenu, null, () => [
                  h(DropdownMenuTrigger, { asChild: true }, () => h(Button, null, () => 'More')),
                  h(
                    DropdownMenuContent,
                    options.skipRestore
                      ? { onCloseAutoFocus: (event: Event) => event.preventDefault() }
                      : null,
                    () => h(DropdownMenuItem, { onSelect: openDialog }, () => 'Archive…'),
                  ),
                ]),
            },
          ),
          h(
            Dialog,
            { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) },
            () =>
              h(DialogContent, null, () => [
                h(DialogTitle, null, () => 'Archive customers'),
                h(
                  Button,
                  {
                    onClick: () => {
                      selected.value = []
                      open.value = false
                    },
                  },
                  () => 'Archive',
                ),
              ]),
          ),
        ]),
      )
      await settle()
      ;(button('More').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await wait()
      await new Promise((resolve) => setTimeout(resolve, options.pause))
      await userEvent.keyboard('{Enter}')
      await wait()
      await expect.element(page.getByRole('dialog', { name: 'Archive customers' })).toBeVisible()
      await userEvent.click(button('Archive').element())
      await wait()
      expect(document.activeElement).toBe(root())
    }

    it('moves focus to the toolbar when a dialog a menu item opened clears the selection', () =>
      chooseDialogFromMenu({ skipRestore: false, pause: 0 }))

    it('does so when the dialog opens after the menu unmounted, chosen after a pause', () =>
      chooseDialogFromMenu({ skipRestore: true, pause: 1200 }))

    it('moves focus to the toolbar from a parent menu item after a pause in a submenu', async () => {
      const selected = ref<TableToolbarKey[]>(['a'])
      render(() =>
        h(
          TableToolbar,
          {
            selected: selected.value,
            'onUpdate:selected': (value: TableToolbarKey[]) => (selected.value = value),
          },
          {
            actions: () =>
              h(DropdownMenu, null, () => [
                h(DropdownMenuTrigger, { asChild: true }, () => h(Button, null, () => 'More')),
                h(DropdownMenuContent, null, () => [
                  h(DropdownMenuItem, { onSelect: () => (selected.value = []) }, () => 'Archive'),
                  h(DropdownMenuSub, null, () => [
                    h(DropdownMenuSubTrigger, null, () => 'Move to'),
                    h(DropdownMenuSubContent, null, () =>
                      h(DropdownMenuItem, null, () => 'Another workspace'),
                    ),
                  ]),
                ]),
              ]),
          },
        ),
      )
      await settle()
      ;(button('More').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await wait()
      await userEvent.keyboard('{ArrowDown}{ArrowRight}')
      await wait()
      await expect.element(page.getByRole('menuitem', { name: 'Another workspace' })).toHaveFocus()
      await new Promise((resolve) => setTimeout(resolve, 1200))
      await userEvent.keyboard('{ArrowLeft}{ArrowUp}')
      await wait()
      await expect.element(page.getByRole('menuitem', { name: 'Archive' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await wait()
      expect(document.activeElement).toBe(root())
    })

    it('is not focusable once focus leaves it', async () => {
      renderToolbar(['a'])
      await settle()
      expect(root().hasAttribute('tabindex')).toBe(false)
      ;(clear().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(root().getAttribute('tabindex')).toBe('-1')
      await userEvent.click(button('Outside').element())
      await settle()
      expect(root().hasAttribute('tabindex')).toBe(false)
    })

    it('leaves focus elsewhere where it is when the selection empties', async () => {
      const { selected } = renderToolbar(['a'])
      await settle()
      const outside = button('Outside').element() as HTMLElement
      outside.focus()
      selected.value = []
      await settle()
      expect(document.activeElement).toBe(outside)
      expect(root().hasAttribute('tabindex')).toBe(false)
    })
  })

  describe('responsive', () => {
    const longActions = [
      'Export the selected customers as a spreadsheet',
      'Send a renewal reminder to every selected customer',
      'Archive',
    ]

    it('keeps every control in the window and at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderToolbar(
        Array.from({ length: 1234 }, (_, index) => index),
        { selectedLabel: '{count} customer accounts selected across every page' },
        longActions,
      )
      await settle()
      const min = length('var(--spacing-control-md)')
      const controls = [...root().querySelectorAll<HTMLElement>('button')]
      expect(controls.length).toBe(4)
      for (const control of controls) {
        expect(box(control).height).toBeGreaterThanOrEqual(min - 0.5)
        expect(box(control).left).toBeGreaterThanOrEqual(0)
        expect(box(control).right).toBeLessThanOrEqual(window.innerWidth)
      }
      expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })

    it('wraps a long clearLabel instead of cutting it off at 375 px', async () => {
      await page.viewport(375, 800)
      renderToolbar(['a'], {
        clearLabel: 'Die Auswahl aller ausgewählten Kundenkonten auf dieser Seite wieder aufheben',
      })
      await settle()
      const control = button(
        'Die Auswahl aller ausgewählten Kundenkonten auf dieser Seite wieder aufheben',
      ).element()
      const label = control.querySelector('span')!
      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1)
      expect(label.scrollHeight).toBeLessThanOrEqual(control.clientHeight + 1)
      expect(box(control).right).toBeLessThanOrEqual(window.innerWidth)
    })

    it.each([768, 1280])(
      'puts the count, the actions and Clear selection on one row at %i px',
      async (width) => {
        await page.viewport(width, 800)
        renderToolbar(['a', 'b'])
        await settle()
        const middle = (element: Element) => box(element).top + box(element).height / 2
        const row = middle(clear().element())
        for (const element of [live()!, button('Export').element(), button('Archive').element()]) {
          expect(Math.abs(middle(element) - row)).toBeLessThanOrEqual(1)
        }
        expect(box(live()!).left).toBeLessThan(box(button('Export').element()).left)
        expect(box(button('Archive').element()).right).toBeLessThan(box(clear().element()).left)
      },
    )
  })

  describe('demo', () => {
    const rowBoxes = () => page.getByRole('checkbox', { name: /^Select (?!all)/ }).elements()
    const all = () => page.getByRole('checkbox', { name: 'Select all customers on this page' })

    it('selects rows with their checkboxes, the header checkbox showing some', async () => {
      await mountDemo('table-toolbar', { state: 'default' })
      await settle()
      expect(live()!.textContent!.trim()).toBe('2 selected')
      expect(all().element().getAttribute('aria-checked')).toBe('mixed')
      await userEvent.click(rowBoxes()[3]!)
      await settle()
      expect(live()!.textContent!.trim()).toBe('3 selected')
    })

    it('selects and clears every row on the page with the header checkbox', async () => {
      await mountDemo('table-toolbar', { state: 'default' })
      await settle()
      await userEvent.click(all().element())
      await settle()
      expect(all().element().getAttribute('aria-checked')).toBe('true')
      expect(live()!.textContent!.trim()).toBe(`${rowBoxes().length} selected`)
      await userEvent.click(all().element())
      await settle()
      expect(all().element().getAttribute('aria-checked')).toBe('false')
      expect(live()!.textContent!.trim()).toBe('')
    })

    it('exports the selected rows, says how many, and clears the selection', async () => {
      await mountDemo('table-toolbar', { state: 'default' })
      await settle()
      await userEvent.click(button('Export').element())
      await settle()
      await expect.element(page.getByText('2 customers exported')).toBeVisible()
      expect(live()!.textContent!.trim()).toBe('')
    })

    it('keeps the selection a state sets after paging', async () => {
      await mountDemo('table-toolbar', { state: 'default' })
      await settle()
      await userEvent.click(button('Page 2').element())
      await settle()
      expect(live()!.textContent!.trim()).toBe('')
      await userEvent.click(button('long').element())
      await settle()
      expect(live()!.textContent!.trim()).toBe(
        `${rowBoxes().length} customer accounts selected on this page`,
      )
    })

    it('holds the toolbar row in the loading skeleton, so the table does not move', async () => {
      await mountDemo('table-toolbar', { state: 'default' })
      await settle()
      const toolbar = box(root())
      const firstRow = box(document.querySelector('table')!)
      unmountAll()
      await mountDemo('table-toolbar', { state: 'loading' })
      await settle()
      const skeletons = [...document.querySelectorAll('[data-slot="skeleton"]')].map(box)
      expect(Math.abs(skeletons[0]!.top - toolbar.top)).toBeLessThanOrEqual(1)
      expect(Math.abs(skeletons[0]!.height - toolbar.height)).toBeLessThanOrEqual(1)
      expect(Math.abs(skeletons[1]!.top - firstRow.top)).toBeLessThanOrEqual(1)
    })

    it('shows no toolbar over the empty, loading and error states', async () => {
      for (const state of ['empty', 'loading', 'error'] as const) {
        await mountDemo('table-toolbar', { state })
        await settle()
        expect(root()).toBeNull()
        unmountAll()
      }
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('table-toolbar', { mode, state })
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
        await mountDemo('table-toolbar', { state })
        await settle()
        expect(document.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe(state)
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })
})
