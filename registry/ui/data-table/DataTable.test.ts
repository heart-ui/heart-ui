import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref, type Component } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { TableToolbar } from '../../blocks/table-toolbar'
import { Badge } from '@/components/ui/badge'
import {
  DataTable,
  DataTablePagination,
  DataTableToolbar,
  DataTableViewOptions,
  type DataTableColumn,
  type DataTableSorting,
} from '.'

afterEach(() => {
  unmountAll()
  document.documentElement.removeAttribute('dir')
  document.documentElement.removeAttribute('data-heart-theme')
  document.documentElement.classList.remove('dark')
})

const settle = () => new Promise((resolve) => setTimeout(resolve, 60))

interface Invoice {
  id: number
  number: string
  customer: string
  amount: number
}

const invoices: Invoice[] = [
  { id: 1, number: '1042', customer: 'Northwind', amount: 1200 },
  { id: 2, number: '1043', customer: 'Contoso', amount: 90 },
  { id: 3, number: '1044', customer: 'Adatum', amount: 4500 },
  { id: 4, number: '1045', customer: 'Fabrikam', amount: 300 },
]

const columns: DataTableColumn<Invoice>[] = [
  { accessorKey: 'number', header: 'Invoice' },
  { accessorKey: 'customer', header: 'Customer' },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => `€${row.original.amount}`,
    meta: { class: 'text-end tabular-nums' },
  },
]

// The generic component, typed loosely for render functions.
const Table = DataTable as unknown as Component

interface MountOptions {
  props?: Record<string, unknown>
  slots?: Record<string, () => unknown>
  selected?: (string | number)[]
  sorting?: DataTableSorting
  page?: number
  columnVisibility?: Record<string, boolean>
}

function mount({
  props = {},
  slots = {},
  selected = [],
  sorting = [],
  page: startPage = 1,
  columnVisibility = {},
}: MountOptions = {}) {
  const state = {
    selected: ref(selected),
    sorting: ref(sorting),
    page: ref(startPage),
    columnVisibility: ref(columnVisibility),
    data: ref<unknown[]>((props.data as unknown[]) ?? invoices),
  }
  const events = {
    selected: [] as (string | number)[][],
    sorting: [] as DataTableSorting[],
    page: [] as number[],
    columnVisibility: [] as Record<string, boolean>[],
  }
  render(() =>
    h(
      Table,
      {
        columns,
        ...props,
        data: state.data.value,
        selected: state.selected.value,
        'onUpdate:selected': (value: (string | number)[]) => {
          events.selected.push(value)
          state.selected.value = value
        },
        sorting: state.sorting.value,
        'onUpdate:sorting': (value: DataTableSorting) => {
          events.sorting.push(value)
          state.sorting.value = value
        },
        page: state.page.value,
        'onUpdate:page': (value: number) => {
          events.page.push(value)
          state.page.value = value
        },
        columnVisibility: state.columnVisibility.value,
        'onUpdate:columnVisibility': (value: Record<string, boolean>) => {
          events.columnVisibility.push(value)
          state.columnVisibility.value = value
        },
      },
      { caption: () => 'Invoices', ...slots },
    ),
  )
  return { state, events }
}

const headers = () =>
  [...document.querySelectorAll<HTMLElement>('thead th')].map((th) => th.textContent?.trim())
const headCell = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('thead th')].find(
    (th) => th.textContent?.trim() === name,
  )!
const sortButton = (name: string) => headCell(name).querySelector('button')
const bodyRows = () => [...document.querySelectorAll<HTMLElement>('tbody tr')]
const rowHeaders = () =>
  [...document.querySelectorAll<HTMLElement>('tbody th[scope="row"]')].map((th) =>
    th.textContent?.trim(),
  )
const checkbox = (name: string) => page.getByRole('checkbox', { name, exact: true }).element()
const headerCheckbox = () => document.querySelector<HTMLElement>('thead [role="checkbox"]')!
const pageButton = (n: number) =>
  page.getByRole('button', { name: `Page ${n}`, exact: true }).element() as HTMLElement

function amounts(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    number: String(10000 + index),
    customer: `Customer ${index + 1}`,
    // A shuffled order: amounts 1..count, not in id order.
    amount: ((index * 7919) % count) + 1,
  }))
}

describe('DataTable', () => {
  describe('rendering', () => {
    it('renders a column header per column and the rows with their values', async () => {
      mount()
      await settle()
      expect(headers()).toEqual(['Invoice', 'Customer', 'Amount'])
      expect(bodyRows()).toHaveLength(4)
      const cells = [...bodyRows()[0]!.children].map((cell) => cell.textContent?.trim())
      expect(cells).toEqual(['1042', 'Northwind', '€1200'])
    })

    it('makes the first data column the row header', async () => {
      mount()
      await settle()
      expect(rowHeaders()).toEqual(['1042', '1043', '1044', '1045'])
      expect(bodyRows()[0]!.children[1]!.tagName).toBe('TD')
    })

    it('adds meta.class to the head and cells of its column', async () => {
      mount()
      await settle()
      expect(headCell('Amount').classList).toContain('text-end')
      for (const row of bodyRows()) expect(row.children[2]!.classList).toContain('tabular-nums')
    })

    it('names the table with the caption slot', async () => {
      mount()
      await settle()
      expect(document.querySelector('caption')?.textContent?.trim()).toBe('Invoices')
    })
  })

  describe('sorting', () => {
    it('sorts ascending, descending, then not at all, with aria-sort following', async () => {
      const { events } = mount()
      await settle()
      const button = sortButton('Customer')!
      expect(button.tagName).toBe('BUTTON')
      expect(headCell('Customer').hasAttribute('aria-sort')).toBe(false)

      await userEvent.click(button)
      await settle()
      expect(bodyRows().map((row) => row.children[1]!.textContent?.trim())).toEqual([
        'Adatum',
        'Contoso',
        'Fabrikam',
        'Northwind',
      ])
      expect(headCell('Customer').getAttribute('aria-sort')).toBe('ascending')

      await userEvent.click(sortButton('Customer')!)
      await settle()
      expect(bodyRows()[0]!.children[1]!.textContent?.trim()).toBe('Northwind')
      expect(headCell('Customer').getAttribute('aria-sort')).toBe('descending')

      await userEvent.click(sortButton('Customer')!)
      await settle()
      expect(rowHeaders()).toEqual(['1042', '1043', '1044', '1045'])
      expect(headCell('Customer').hasAttribute('aria-sort')).toBe(false)
      expect(events.sorting).toEqual([
        [{ id: 'customer', desc: false }],
        [{ id: 'customer', desc: true }],
        [],
      ])
    })

    it('sorts numbers ascending first', async () => {
      mount()
      await settle()
      await userEvent.click(sortButton('Amount')!)
      await settle()
      expect(rowHeaders()).toEqual(['1043', '1045', '1042', '1044'])
      expect(headCell('Amount').getAttribute('aria-sort')).toBe('ascending')
    })

    it('gives a column with sorting off no button', async () => {
      mount({
        props: {
          columns: [
            { accessorKey: 'number', header: 'Invoice', enableSorting: false },
            ...columns.slice(1),
          ],
        },
      })
      await settle()
      expect(sortButton('Invoice')).toBeNull()
      expect(headCell('Invoice').textContent?.trim()).toBe('Invoice')
    })

    it('sorts on load by a sorting the page set, without emitting', async () => {
      const { events } = mount({ sorting: [{ id: 'amount', desc: true }] })
      await settle()
      expect(rowHeaders()).toEqual(['1044', '1042', '1045', '1043'])
      expect(headCell('Amount').getAttribute('aria-sort')).toBe('descending')
      expect(events.sorting).toEqual([])
    })
  })

  describe('selection', () => {
    it('adds a checkbox per row, named by the label and the row header', async () => {
      mount({ props: { selectable: true } })
      await settle()
      expect(document.querySelectorAll('tbody [role="checkbox"]')).toHaveLength(4)
      expect(checkbox('Select row 1042')).toBeTruthy()
      expect(checkbox('Select all rows on this page')).toBe(headerCheckbox())
      // The checkbox column comes first, and the row header is still the first data column.
      expect(rowHeaders()).toEqual(['1042', '1043', '1044', '1045'])
    })

    it('emits the keys of the checked rows, numbers kept', async () => {
      const { events } = mount({ props: { selectable: true } })
      await settle()
      await userEvent.click(checkbox('Select row 1043'))
      await settle()
      await userEvent.click(checkbox('Select row 1045'))
      await settle()
      expect(events.selected.at(-1)).toEqual([2, 4])
      expect(bodyRows()[1]!.getAttribute('data-state')).toBe('selected')
      expect(bodyRows()[0]!.getAttribute('data-state')).toBeNull()
    })

    it('uses rowKey for the keys', async () => {
      const { events } = mount({
        props: { selectable: true, rowKey: (row: Invoice) => `inv-${row.number}` },
      })
      await settle()
      await userEvent.click(checkbox('Select row 1042'))
      await settle()
      expect(events.selected.at(-1)).toEqual(['inv-1042'])
    })

    it('makes the header checkbox mixed, then selects and clears the page', async () => {
      const { events } = mount({ props: { selectable: true } })
      await settle()
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('false')
      await userEvent.click(checkbox('Select row 1042'))
      await settle()
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('mixed')
      await userEvent.click(headerCheckbox())
      await settle()
      expect([...events.selected.at(-1)!].sort()).toEqual([1, 2, 3, 4])
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('true')
      await userEvent.click(headerCheckbox())
      await settle()
      expect(events.selected.at(-1)).toEqual([])
    })

    it('checks the rows whose keys the page set', async () => {
      mount({ props: { selectable: true }, selected: [3] })
      await settle()
      expect(checkbox('Select row 1044').getAttribute('aria-checked')).toBe('true')
      expect(checkbox('Select row 1042').getAttribute('aria-checked')).toBe('false')
    })
  })

  describe('view options', () => {
    const withOptions = (extra: MountOptions = {}) =>
      mount({
        ...extra,
        slots: {
          header: () => h(DataTableToolbar, null, () => h(DataTableViewOptions)),
        },
      })

    it('lists the columns that hide, checked while shown, and hides one', async () => {
      const { events } = withOptions({
        props: {
          columns: [
            { accessorKey: 'number', header: 'Invoice', enableHiding: false },
            {
              accessorKey: 'customer',
              header: () => h('span', 'Customer'),
              meta: { label: 'Client' },
            },
            columns[2],
          ],
        },
      })
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Columns' }).element())
      await settle()
      const items = [...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')]
      expect(items.map((item) => item.textContent?.trim())).toEqual(['Client', 'Amount'])
      expect(items.every((item) => item.getAttribute('aria-checked') === 'true')).toBe(true)

      await userEvent.click(items[1]!)
      await settle()
      expect(events.columnVisibility.at(-1)).toEqual({ amount: false })
      expect(headers()).toEqual(['Invoice', 'Customer'])
      expect(bodyRows()[0]!.children).toHaveLength(2)
    })

    it('hides the columns a columnVisibility from the page sets', async () => {
      withOptions({ columnVisibility: { customer: false } })
      await settle()
      expect(headers()).toEqual(['Invoice', 'Amount'])
    })
  })

  describe('paging', () => {
    const paged = (extra: MountOptions = {}) =>
      mount({
        ...extra,
        props: { pageSize: 2, ...extra.props },
        slots: { footer: () => h(DataTablePagination) },
      })

    it('cuts the rows into pages and moves between them', async () => {
      const { events } = paged()
      await settle()
      expect(rowHeaders()).toEqual(['1042', '1043'])
      expect(pageButton(2)).toBeTruthy()
      await userEvent.click(pageButton(2))
      await settle()
      expect(rowHeaders()).toEqual(['1044', '1045'])
      expect(events.page).toEqual([2])
      expect(pageButton(2).getAttribute('aria-current')).toBe('page')
    })

    it('moves to page 1 when the sort changes', async () => {
      const { events } = paged({ page: 2 })
      await settle()
      await userEvent.click(sortButton('Amount')!)
      await settle()
      expect(events.page).toEqual([1])
      expect(rowHeaders()).toEqual(['1043', '1045'])
    })

    it('shows the last page for a page past it, without emitting', async () => {
      const { events } = paged({ page: 9 })
      await settle()
      expect(rowHeaders()).toEqual(['1044', '1045'])
      expect(events.page).toEqual([])
    })

    it('shows every row without a pageSize', async () => {
      mount({ slots: { footer: () => h(DataTablePagination) } })
      await settle()
      expect(bodyRows()).toHaveLength(4)
    })
  })

  describe('thousand rows', () => {
    it('pages, sorts and selects 1,000 client-side rows', async () => {
      const rows = amounts(1000)
      const { events } = mount({
        props: { data: rows, pageSize: 25, selectable: true },
        slots: { footer: () => h(DataTablePagination) },
      })
      await settle()
      expect(bodyRows()).toHaveLength(25)
      expect(pageButton(40)).toBeTruthy()

      await userEvent.click(sortButton('Amount')!)
      await settle()
      const shown = () => bodyRows().map((row) => Number(row.children[3]!.textContent!.slice(1)))
      expect(shown()).toEqual(Array.from({ length: 25 }, (_, index) => index + 1))

      await userEvent.click(pageButton(40))
      await settle()
      expect(shown()).toEqual(Array.from({ length: 25 }, (_, index) => 976 + index))

      await userEvent.click(headerCheckbox())
      await settle()
      const keys = events.selected.at(-1)!
      expect(keys).toHaveLength(25)
      const onPage = new Set(rows.filter((row) => row.amount > 975).map((row) => row.id))
      expect(keys.every((key) => onPage.has(key as number))).toBe(true)
    })
  })

  describe('manual', () => {
    const serverPage = (n: number) => amounts(1000).slice((n - 1) * 25, n * 25)

    function server(extra: MountOptions = {}) {
      return mount({
        ...extra,
        props: { data: serverPage(1), manual: true, total: 1000, pageSize: 25, selectable: true },
        slots: { footer: () => h(DataTablePagination) },
      })
    }

    it('shows the rows as given, and a page count from total', async () => {
      server()
      await settle()
      expect(rowHeaders()).toEqual(serverPage(1).map((row) => row.number))
      expect(pageButton(40)).toBeTruthy()
    })

    it('reports a sort without reordering the rows', async () => {
      const { events } = server({ page: 3 })
      await settle()
      await userEvent.click(sortButton('Amount')!)
      await settle()
      expect(events.sorting).toEqual([[{ id: 'amount', desc: false }]])
      expect(events.page).toEqual([1])
      expect(rowHeaders()).toEqual(serverPage(1).map((row) => row.number))
      expect(headCell('Amount').getAttribute('aria-sort')).toBe('ascending')
    })

    it('reports a page without cutting the rows', async () => {
      const { events } = server()
      await settle()
      await userEvent.click(pageButton(2))
      await settle()
      expect(events.page).toEqual([2])
      expect(bodyRows()).toHaveLength(25)
      expect(rowHeaders()[0]).toBe(serverPage(1)[0]!.number)
    })

    it('keeps keys selected on another page, and checks only the rows shown', async () => {
      const { state, events } = server()
      await settle()
      await userEvent.click(checkbox(`Select row ${serverPage(1)[0]!.number}`))
      await settle()
      expect(events.selected.at(-1)).toEqual([1])

      state.data.value = serverPage(2)
      state.page.value = 2
      await settle()
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('false')
      await userEvent.click(headerCheckbox())
      await settle()
      const keys = events.selected.at(-1)!
      expect(keys).toHaveLength(26)
      expect(keys).toContain(1)

      state.data.value = serverPage(1)
      state.page.value = 1
      await settle()
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('mixed')
    })
  })

  describe('table toolbar', () => {
    it('shares selected with table-toolbar, unchanged', async () => {
      const selected = ref<(string | number)[]>([])
      render(() =>
        h(
          Table,
          {
            data: invoices,
            columns,
            selectable: true,
            selected: selected.value,
            'onUpdate:selected': (value: (string | number)[]) => (selected.value = value),
          },
          {
            caption: () => 'Invoices',
            header: () =>
              h(
                TableToolbar,
                {
                  selected: selected.value,
                  'onUpdate:selected': (value: (string | number)[]) => (selected.value = value),
                },
                { default: () => h('span', '4 invoices') },
              ),
          },
        ),
      )
      await settle()
      await userEvent.click(checkbox('Select row 1042'))
      await userEvent.click(checkbox('Select row 1044'))
      await settle()
      expect(document.querySelector('[data-slot="table-toolbar"]')?.textContent).toContain(
        '2 selected',
      )

      await userEvent.click(page.getByRole('button', { name: 'Clear selection' }).element())
      await settle()
      expect(selected.value).toEqual([])
      expect(checkbox('Select row 1042').getAttribute('aria-checked')).toBe('false')
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('false')
    })
  })

  describe('empty', () => {
    it('shows the empty slot across every visible column', async () => {
      mount({
        props: { data: [], selectable: true },
        slots: { empty: () => 'No invoices match.' },
      })
      await settle()
      expect(bodyRows()).toHaveLength(1)
      const cell = bodyRows()[0]!.children[0] as HTMLTableCellElement
      expect(cell.colSpan).toBe(4)
      expect(cell.textContent?.trim()).toBe('No invoices match.')
      expect(
        headerCheckbox().hasAttribute('disabled') ||
          headerCheckbox().getAttribute('data-disabled') !== null,
      ).toBe(true)
    })
  })

  describe('attributes', () => {
    it('merges class on each part and passes attributes to the root', async () => {
      mount({
        props: { class: 'table-extra', id: 'invoices', 'data-test': 'yes' },
        slots: {
          header: () =>
            h(DataTableToolbar, { class: 'toolbar-extra' }, () =>
              h(DataTableViewOptions, { class: 'options-extra' }),
            ),
          footer: () => h(DataTablePagination, { class: 'pagination-extra' }),
        },
      })
      await settle()
      const root = document.querySelector<HTMLElement>('[data-slot="data-table"]')!
      expect(root.id).toBe('invoices')
      expect(root.dataset.test).toBe('yes')
      expect(root.classList).toContain('table-extra')
      expect(document.querySelector('[data-slot="data-table-toolbar"]')?.classList).toContain(
        'toolbar-extra',
      )
      expect(page.getByRole('button', { name: 'Columns' }).element().classList).toContain(
        'options-extra',
      )
      expect(document.querySelector('nav')?.classList).toContain('pagination-extra')
      expect(sortButton('Invoice')?.classList.length).toBeGreaterThan(0)
    })

    it('writes no dir attribute on a right-to-left page', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      mount({
        props: { selectable: true, pageSize: 2 },
        slots: {
          header: () => h(DataTableToolbar, null, () => h(DataTableViewOptions)),
          footer: () => h(DataTablePagination),
        },
      })
      await settle()
      const root = document.querySelector('[data-slot="data-table"]')!
      expect(root.hasAttribute('dir')).toBe(false)
      expect(root.querySelector('[dir]')).toBeNull()
    })
  })

  describe('review round 1', () => {
    it('never keys a row by its index: rows with no id and no rowKey cannot be selected', async () => {
      const { events } = mount({
        props: {
          selectable: true,
          data: invoices.map(({ number, customer, amount }) => ({ number, customer, amount })),
        },
      })
      await settle()
      expect(rowHeaders()).toEqual(['1042', '1043', '1044', '1045'])
      for (const box of document.querySelectorAll<HTMLElement>('tbody [role="checkbox"]'))
        expect(box.hasAttribute('disabled') || box.hasAttribute('data-disabled')).toBe(true)
      headerCheckbox().click()
      await settle()
      expect(events.selected.flat()).toEqual([])
    })

    it('moves a page past the last back to 1 when the sort changes', async () => {
      const { events } = mount({
        props: { data: [], manual: true, total: 0, pageSize: 10 },
        page: 5,
      })
      await settle()
      await userEvent.click(sortButton('Amount')!)
      await settle()
      expect(events.page).toEqual([1])
    })

    it('renders one select-all checkbox and one aria-sort with grouped columns', async () => {
      mount({
        props: {
          selectable: true,
          columns: [
            { accessorKey: 'number', header: 'Invoice' },
            { id: 'billing', header: 'Billing', columns: columns.slice(1) },
          ],
        },
      })
      await settle()
      expect(document.querySelectorAll('thead [role="checkbox"]')).toHaveLength(1)
      await userEvent.click(sortButton('Invoice')!)
      await settle()
      expect(document.querySelectorAll('thead [aria-sort]')).toHaveLength(1)
    })

    /** A colour as [r, g, b], read through a canvas so any CSS colour syntax compares. */
    function rgb(color: string) {
      const context = document.createElement('canvas').getContext('2d')!
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
    }

    it.each(['default', 'forest', 'graphite', 'rose', 'sunset', 'violet'])(
      'fills a selected row visibly apart from the page in %s, light and dark',
      async (theme) => {
        document.documentElement.setAttribute('data-heart-theme', theme)
        mount({ props: { selectable: true }, selected: [2] })
        const page = document.createElement('div')
        page.className = 'bg-background'
        document.body.append(page)
        for (const dark of [false, true]) {
          document.documentElement.classList.toggle('dark', dark)
          await new Promise((resolve) => setTimeout(resolve, 250))
          const row = rgb(getComputedStyle(bodyRows()[1]!).backgroundColor)
          const ground = rgb(getComputedStyle(page).backgroundColor)
          const distance = Math.max(...row.map((value, index) => Math.abs(value - ground[index]!)))
          expect(distance, `${theme} ${dark ? 'dark' : 'light'}`).toBeGreaterThanOrEqual(8)
        }
      },
    )

    it.each(['ltr', 'rtl'] as const)(
      'lines a sort button title up with its column cells (%s)',
      async (dir) => {
        document.documentElement.setAttribute('dir', dir)
        mount()
        await settle()
        const textBox = (element: Element) => {
          const range = document.createRange()
          range.selectNodeContents(element)
          return range.getBoundingClientRect()
        }
        const title = (name: string) => {
          const walker = document.createTreeWalker(sortButton(name)!, NodeFilter.SHOW_TEXT)
          while (walker.nextNode()) {
            if (walker.currentNode.textContent?.trim())
              return textBox(walker.currentNode as Element)
          }
          throw new Error(`no title in ${name}`)
        }
        const start = (rect: DOMRect) => (dir === 'ltr' ? rect.left : rect.right)
        const end = (rect: DOMRect) => (dir === 'ltr' ? rect.right : rect.left)
        const firstCell = textBox(bodyRows()[0]!.children[1]!)
        expect(Math.abs(start(title('Customer')) - start(firstCell))).toBeLessThanOrEqual(1)
        const amountCell = textBox(bodyRows()[0]!.children[2]!)
        expect(
          Math.abs(
            end(sortButton('Amount')!.querySelector('svg')!.getBoundingClientRect()) -
              end(amountCell),
          ),
        ).toBeLessThanOrEqual(1)
      },
    )

    it('makes the sort buttons control-md tall below 768 px', async () => {
      await page.viewport(375, 800)
      mount()
      await settle()
      const probe = document.createElement('div')
      probe.className = 'h-control-md'
      document.body.append(probe)
      expect(sortButton('Customer')!.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        probe.getBoundingClientRect().height,
      )
      await page.viewport(1024, 800)
    })

    it('keeps the last shown column from being hidden', async () => {
      mount({
        columnVisibility: { customer: false, amount: false },
        slots: { header: () => h(DataTableToolbar, null, () => h(DataTableViewOptions)) },
      })
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Columns' }).element())
      await settle()
      const item = page.getByRole('menuitemcheckbox', { name: 'Invoice' }).element()
      expect(item.getAttribute('aria-disabled')).toBe('true')
    })

    it('treats a null id as no key, and disables the header box with nothing to select', async () => {
      const { events } = mount({
        props: {
          selectable: true,
          data: [
            { ...invoices[0], id: null },
            { ...invoices[1], id: null },
          ],
        },
      })
      await settle()
      for (const box of document.querySelectorAll<HTMLElement>('tbody [role="checkbox"]'))
        expect(box.hasAttribute('disabled') || box.hasAttribute('data-disabled')).toBe(true)
      expect(
        headerCheckbox().hasAttribute('disabled') || headerCheckbox().hasAttribute('data-disabled'),
      ).toBe(true)
      expect(events.selected).toEqual([])
    })

    it('selects only keyed rows next to unkeyed ones, and shows the page as all selected', async () => {
      const { events } = mount({
        props: {
          selectable: true,
          data: [
            invoices[0],
            { ...invoices[1], id: null },
            { ...invoices[2], id: undefined },
            invoices[3],
          ],
        },
      })
      await settle()
      await userEvent.click(headerCheckbox())
      await settle()
      expect([...events.selected.at(-1)!].sort()).toEqual([1, 4])
      expect(headerCheckbox().getAttribute('aria-checked')).toBe('true')
    })

    it('spans the select-all cell over grouped headers, with no rows and a hidden column', async () => {
      mount({
        props: {
          selectable: true,
          data: [],
          columns: [
            { accessorKey: 'number', header: 'Invoice' },
            { id: 'billing', header: 'Billing', columns: columns.slice(1) },
          ],
        },
        columnVisibility: { amount: false },
        slots: { empty: () => 'No invoices match.' },
      })
      await settle()
      expect(document.querySelectorAll('thead [role="checkbox"]')).toHaveLength(1)
      const cell = bodyRows()[0]!.children[0] as HTMLTableCellElement
      expect(cell.colSpan).toBe(3)
    })

    it.each(['default', 'forest', 'graphite', 'rose', 'sunset', 'violet'])(
      'keeps a neutral badge visible on a selected row in %s, light and dark',
      async (theme) => {
        document.documentElement.setAttribute('data-heart-theme', theme)
        mount({
          props: {
            selectable: true,
            columns: [
              ...columns,
              {
                id: 'state',
                header: 'State',
                cell: () => h(Badge, { variant: 'neutral' }, () => 'Draft'),
              },
            ],
          },
          selected: [2],
        })
        for (const dark of [false, true]) {
          document.documentElement.classList.toggle('dark', dark)
          await new Promise((resolve) => setTimeout(resolve, 250))
          const row = bodyRows()[1]!
          const badge =
            row.querySelector<HTMLElement>('[data-slot="badge"]') ??
            (row.lastElementChild!.firstElementChild as HTMLElement)
          const fill = rgb(getComputedStyle(row).backgroundColor)
          const pill = rgb(getComputedStyle(badge).backgroundColor)
          const distance = Math.max(...fill.map((value, index) => Math.abs(value - pill[index]!)))
          expect(distance, `${theme} ${dark ? 'dark' : 'light'}`).toBeGreaterThanOrEqual(8)
        }
      },
    )

    it('renders no row label without selectable', async () => {
      mount()
      await settle()
      expect(document.querySelector('[data-slot="data-table"] [hidden]')).toBeNull()
    })
  })

  describe('axe', () => {
    const full = (extra: MountOptions = {}) =>
      mount({
        ...extra,
        props: { selectable: true, pageSize: 3, ...extra.props },
        slots: {
          header: () => h(DataTableToolbar, null, () => h(DataTableViewOptions)),
          footer: () => h(DataTablePagination),
          empty: () => 'No invoices match.',
        },
      })

    it('reports no violations at rest, sorted, selected and with a hidden column', async () => {
      full()
      await settle()
      await expectNoAxeViolations()
      await userEvent.click(sortButton('Customer')!)
      // Adatum's invoice leads the first page once sorted by customer.
      await userEvent.click(checkbox('Select row 1044'))
      await settle()
      await expectNoAxeViolations()
      unmountAll()
      full({ columnVisibility: { customer: false }, selected: [1, 2, 3] })
      await settle()
      await expectNoAxeViolations()
    })

    it('reports no violations with the view options menu open', async () => {
      full()
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Columns' }).element())
      await new Promise((resolve) => setTimeout(resolve, 400))
      // The open menu is modal and hides the page, so it is checked on its own, as dropdown-menu's are.
      await expectNoAxeViolations(document.querySelector('[role="menu"]')!)
    })

    it('reports no violations with no rows', async () => {
      full({ props: { data: [] } })
      await settle()
      await expectNoAxeViolations()
    })

    it.each(['sm', 'lg'] as const)('reports no violations at %s', async (size) => {
      full({ props: { size } })
      await settle()
      await expectNoAxeViolations()
    })

    it('reports no violations right to left', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      full()
      await settle()
      await expectNoAxeViolations()
    })

    it.each([
      ['light', 1024],
      ['dark', 1024],
      ['light', 375],
    ] as const)('reports no violations in the %s demo at %d px', async (mode, width) => {
      await page.viewport(width, 800)
      await mountDemo('data-table', { mode })
      await settle()
      await nextTick()
      await expectNoAxeViolations()
    })
  })
})
