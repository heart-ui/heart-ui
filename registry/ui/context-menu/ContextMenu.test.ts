import { ConfigProvider } from 'reka-ui'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { fluent } from '../../lib/icon'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '.'

afterEach(unmountAll)

const settle = () => new Promise((resolve) => setTimeout(resolve, 50))
const fade = () => new Promise((resolve) => setTimeout(resolve, 400))
const area = () => document.querySelector<HTMLElement>('.part-trigger')!
const menu = () => document.querySelector<HTMLElement>('[role="menu"]')
const draws = (element: Element | null, name: keyof typeof fluent) =>
  element?.querySelector('svg path')?.getAttribute('d') ===
  /d="([^"]+)"/.exec(fluent[name].body)![1]

async function rightClick(element: Element = area()) {
  await userEvent.click(element, { button: 'right' })
  await settle()
}

// What a browser sends for Shift+F10 or the ContextMenu key: a contextmenu event on the focused
// element.
function contextKey(target: Element) {
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: 20,
    clientY: 20,
  })
  target.dispatchEvent(event)
  return event
}

function actions(
  handlers: Record<string, (event: Event) => void> = {},
  options: { disabled?: boolean } = {},
) {
  const open = ref(false)
  render(() =>
    h(
      ContextMenu,
      {
        open: open.value,
        'onUpdate:open': (next: boolean | undefined) => (open.value = !!next),
      },
      () => [
        h(ContextMenuTrigger, { class: 'part-trigger', disabled: options.disabled }, () => [
          h('p', 'Q3 report.pdf'),
          h('button', { type: 'button' }, 'Open'),
        ]),
        h(ContextMenuContent, { class: 'part-content' }, () => [
          h(ContextMenuLabel, { class: 'part-label' }, () => 'File'),
          h(
            ContextMenuItem,
            { onSelect: handlers.rename, class: 'part-item' },
            { default: () => 'Rename', leading: () => h('span', 'R'), trailing: () => '⌘R' },
          ),
          h(ContextMenuItem, { disabled: true }, () => 'Archive'),
          h(ContextMenuItem, { onSelect: handlers.duplicate }, () => 'Duplicate'),
          h(ContextMenuSeparator, { class: 'part-separator' }),
          h(ContextMenuItem, { variant: 'danger', onSelect: handlers.remove }, () => 'Delete'),
        ]),
      ],
    ),
  )
  return { open }
}

function withSub(wrapper: Record<string, unknown> = {}, provider?: Record<string, unknown>) {
  const menuTree = () =>
    h(ContextMenu, null, () => [
      h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Q3 report.pdf'),
      h(ContextMenuContent, null, () => [
        h(ContextMenuItem, null, () => 'Rename'),
        h(ContextMenuSub, null, () => [
          h(ContextMenuSubTrigger, { class: 'part-sub-trigger' }, () => 'Move to'),
          h(ContextMenuSubContent, { class: 'part-sub-content' }, () => [
            h(ContextMenuItem, null, () => 'Archive'),
            h(ContextMenuItem, null, () => 'Trash'),
          ]),
        ]),
      ]),
    ])
  render(() =>
    h('div', { class: 'part-page', ...wrapper }, [
      provider ? h(ConfigProvider, provider, menuTree) : menuTree(),
    ]),
  )
}

async function openSub(key: '{ArrowRight}' | '{ArrowLeft}') {
  page.getByRole('menuitem', { name: 'Move to' }).element().focus()
  await userEvent.keyboard(key)
  await settle()
}

describe('ContextMenu', () => {
  describe('opening and choosing', () => {
    it('opens at the pointer on right-click, emits select on a chosen item and closes', async () => {
      const rename = vi.fn()
      const { open } = actions({ rename })
      await rightClick()
      expect(open.value).toBe(true)
      await expect.element(page.getByRole('menu')).toBeVisible()
      await userEvent.click(page.getByRole('menuitem', { name: /Rename/ }))
      await settle()
      expect(rename).toHaveBeenCalledTimes(1)
      expect(open.value).toBe(false)
    })

    it('stays open when select is prevented', async () => {
      const { open } = actions({ rename: (event) => event.preventDefault() })
      await rightClick()
      await userEvent.click(page.getByRole('menuitem', { name: /Rename/ }))
      await settle()
      expect(open.value).toBe(true)
    })

    it('opens on a contextmenu event from a focused element inside (Shift+F10)', async () => {
      const { open } = actions()
      const button = page.getByRole('button', { name: 'Open' }).element() as HTMLElement
      button.focus()
      const event = contextKey(button)
      await settle()
      expect(open.value).toBe(true)
      expect(event.defaultPrevented).toBe(true)
      await expect.element(page.getByRole('menu')).toBeVisible()
    })

    it('opens the demo from its focused row button, and offers the actions in a visible menu too', async () => {
      await mountDemo('context-menu')
      const more = page.getByRole('button', { name: 'More actions for Q3 report.pdf' })
      const button = more.element() as HTMLElement
      expect(button.closest('[data-state]')).not.toBeNull()
      button.focus()
      contextKey(button)
      await fade()
      expect(page.getByRole('menuitem', { name: /Delete/ }).query()).not.toBeNull()
      await userEvent.keyboard('{Escape}')
      await fade()
      await userEvent.click(more)
      await fade()
      for (const name of [/Duplicate/, /Rename/, /Export/, /Move to/, /Delete/])
        expect(page.getByRole('menuitem', { name }).query(), String(name)).not.toBeNull()
      expect(page.getByRole('menuitemcheckbox', { name: 'Starred' }).query()).not.toBeNull()
      expect(page.getByRole('group', { name: 'Access' }).query()).not.toBeNull()
      for (const name of ['Only me', 'Team'])
        expect(page.getByRole('menuitemradio', { name }).query(), name).not.toBeNull()
    })

    it('opens on a touch long-press', async () => {
      const { open } = actions()
      const box = area().getBoundingClientRect()
      area().dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          cancelable: true,
          pointerType: 'touch',
          clientX: box.left + 4,
          clientY: box.top + 4,
        }),
      )
      await new Promise((resolve) => setTimeout(resolve, 900))
      expect(open.value).toBe(true)
    })
  })

  describe('keyboard', () => {
    it('skips disabled items, jumps by letters, chooses on Enter and closes on Escape', async () => {
      const duplicate = vi.fn()
      const { open } = actions({ duplicate })
      await rightClick()
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement?.textContent).toContain('Rename')
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement?.textContent).toContain('Duplicate')
      await userEvent.keyboard('d')
      expect(document.activeElement?.textContent).toContain('Delete')
      await userEvent.keyboard('{ArrowUp}{Enter}')
      await settle()
      expect(duplicate).toHaveBeenCalledTimes(1)
      expect(open.value).toBe(false)
      await rightClick()
      expect(open.value).toBe(true)
      await userEvent.keyboard('{Escape}')
      await settle()
      expect(open.value).toBe(false)
    })
  })

  describe('items', () => {
    it('gives a danger item the danger subtle colours', async () => {
      actions()
      await rightClick()
      await fade()
      const remove = page.getByRole('menuitem', { name: 'Delete' }).element()
      const rename = page.getByRole('menuitem', { name: /Rename/ }).element()
      expect(getComputedStyle(remove).color).not.toBe(getComputedStyle(rename).color)
      expect(remove.classList.contains('text-danger-subtle-foreground')).toBe(true)
    })

    it('renders leading and trailing slots around the name, the leading one hidden', async () => {
      actions()
      await rightClick()
      const item = page.getByRole('menuitem', { name: /Rename/ }).element()
      expect(item.querySelector('[data-slot="leading"]')!.getAttribute('aria-hidden')).toBe('true')
      expect(item.textContent).toBe('RRename⌘R')
      expect(item.querySelector('[data-slot="trailing"]')!.textContent).toBe('⌘R')
    })

    it("can't choose a disabled item", async () => {
      const { open } = actions()
      await rightClick()
      const archive = page.getByRole('menuitem', { name: 'Archive' }).element()
      expect(archive.getAttribute('aria-disabled')).toBe('true')
      await userEvent.click(archive, { force: true })
      await settle()
      expect(open.value).toBe(true)
    })

    it('renders the trigger as a div and merges class last on each part', async () => {
      actions()
      expect(area().tagName).toBe('DIV')
      expect(area().className).toBe('part-trigger')
      await rightClick()
      for (const part of ['content', 'label', 'item', 'separator'])
        expect(document.querySelector(`.part-${part}`), part).not.toBeNull()
      expect(document.querySelector('.part-item')!.className.endsWith('part-item')).toBe(true)
      expect(document.querySelector('.part-content')!.className.endsWith('part-content')).toBe(true)
    })

    it('caps a long menu on screen and scrolls it', async () => {
      render(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Q3 report.pdf'),
          h(ContextMenuContent, null, () =>
            Array.from({ length: 80 }, (_, index) =>
              h(ContextMenuItem, null, () => `Action ${index}`),
            ),
          ),
        ]),
      )
      await rightClick()
      const list = menu()!
      expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight)
      expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
      expect(getComputedStyle(list).overflowY).toBe('auto')
    })

    it('lets a caller’s style set a lower max height', async () => {
      render(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Q3 report.pdf'),
          h(ContextMenuContent, { style: { maxHeight: 'var(--h-control-lg)' } }, () =>
            Array.from({ length: 20 }, (_, index) =>
              h(ContextMenuItem, null, () => `Item ${index}`),
            ),
          ),
        ]),
      )
      await rightClick()
      expect(menu()!.getBoundingClientRect().height).toBeLessThan(60)
    })
  })

  describe('disabled trigger', () => {
    it('opens nothing and leaves the event to the browser', async () => {
      const { open } = actions({}, { disabled: true })
      const event = contextKey(area())
      await settle()
      expect(event.defaultPrevented).toBe(false)
      expect(open.value).toBe(false)
      expect(menu()).toBeNull()
    })
  })

  describe('checkbox and radio', () => {
    it('toggles a checkbox item and chooses a radio item', async () => {
      const grid = ref(true)
      const sort = ref('name')
      render(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Board'),
          h(ContextMenuContent, null, () => [
            h(
              ContextMenuCheckboxItem,
              {
                modelValue: grid.value,
                'onUpdate:modelValue': (next: boolean) => (grid.value = next),
              },
              () => 'Show grid',
            ),
            h(
              ContextMenuRadioGroup,
              {
                modelValue: sort.value,
                'onUpdate:modelValue': (next: string | undefined) =>
                  (sort.value = next ?? sort.value),
              },
              () => [
                h(ContextMenuLabel, null, () => 'Sort by'),
                h(ContextMenuRadioItem, { value: 'name' }, () => 'Name'),
                h(ContextMenuRadioItem, { value: 'date' }, () => 'Date'),
              ],
            ),
          ]),
        ]),
      )
      await rightClick()
      await expect.element(page.getByRole('group', { name: 'Sort by' })).toBeVisible()
      const box = page.getByRole('menuitemcheckbox', { name: 'Show grid' }).element()
      expect(box.getAttribute('aria-checked')).toBe('true')
      expect(draws(box, 'check')).toBe(true)
      await userEvent.click(box)
      expect(grid.value).toBe(false)
      await rightClick()
      await userEvent.click(page.getByRole('menuitemradio', { name: 'Date' }))
      expect(sort.value).toBe('date')
      await rightClick()
      await expect
        .element(page.getByRole('menuitemradio', { name: 'Date' }))
        .toHaveAttribute('aria-checked', 'true')
    })

    it('names a radio group by aria-label', async () => {
      render(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Board'),
          h(ContextMenuContent, null, () => [
            h(ContextMenuRadioGroup, { modelValue: 'name', 'aria-label': 'Sort by' }, () => [
              h(ContextMenuRadioItem, { value: 'name' }, () => 'Name'),
            ]),
          ]),
        ]),
      )
      await rightClick()
      await expect.element(page.getByRole('group', { name: 'Sort by' })).toBeVisible()
    })
  })

  describe('submenu', () => {
    it('opens with ArrowRight and closes with ArrowLeft, the chevron pointing right', async () => {
      withSub()
      await rightClick()
      expect(
        draws(page.getByRole('menuitem', { name: 'Move to' }).element(), 'chevron-right'),
      ).toBe(true)
      await openSub('{ArrowRight}')
      expect(document.activeElement?.textContent).toBe('Archive')
      await userEvent.keyboard('{ArrowLeft}')
      await settle()
      expect(document.activeElement?.textContent).toContain('Move to')
      await expect.poll(() => page.getByRole('menuitem', { name: 'Archive' }).query()).toBeNull()
    })
  })

  describe('direction', () => {
    it.each([
      ['no provider', undefined],
      ['a provider without dir', {}],
    ] as const)('reads right to left on an RTL page with %s', async (_, provider) => {
      withSub({ dir: 'rtl' }, provider)
      await rightClick()
      expect(menu()!.getAttribute('dir')).toBe('rtl')
      expect(draws(page.getByRole('menuitem', { name: 'Move to' }).element(), 'chevron-left')).toBe(
        true,
      )
      await openSub('{ArrowLeft}')
      expect(document.activeElement?.textContent).toBe('Archive')
    })

    it('reads right to left from a provider with dir="rtl" on a left-to-right page', async () => {
      withSub({}, { dir: 'rtl' })
      await rightClick()
      expect(menu()!.getAttribute('dir')).toBe('rtl')
      await openSub('{ArrowLeft}')
      expect(document.activeElement?.textContent).toBe('Archive')
    })

    it('watches the page for a direction change only while the menu is open', async () => {
      const observe = vi.spyOn(MutationObserver.prototype, 'observe')
      const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
      try {
        withSub()
        await settle()
        // Reka's own parts observe too; only a watch on dir attributes is the menu's.
        const watchingDir = () =>
          observe.mock.calls.filter(([, options]) => options?.attributeFilter?.includes('dir'))
            .length
        expect(watchingDir()).toBe(0)
        await rightClick()
        expect(watchingDir()).toBe(1)
        const index = observe.mock.calls.findIndex(([, options]) =>
          options?.attributeFilter?.includes('dir'),
        )
        const own = observe.mock.contexts[index]
        document.querySelector('.part-page')!.setAttribute('dir', 'rtl')
        await settle()
        expect(menu()!.getAttribute('dir')).toBe('rtl')
        await userEvent.keyboard('{Escape}')
        await settle()
        expect(disconnect.mock.contexts).toContain(own)
      } finally {
        observe.mockRestore()
        disconnect.mockRestore()
      }
    })

    it('reads right to left when it is open at mount on an RTL page', async () => {
      render(() =>
        h('div', { dir: 'rtl' }, [
          h(ContextMenu, { open: true }, () => [
            h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Q3 report.pdf'),
            h(ContextMenuContent, null, () => [h(ContextMenuItem, null, () => 'Rename')]),
          ]),
        ]),
      )
      await settle()
      expect(menu()!.getAttribute('dir')).toBe('rtl')
    })

    it('follows a provider whose dir turns to rtl while the menu is open', async () => {
      const dir = ref<'ltr' | 'rtl'>('ltr')
      render(() =>
        h(ConfigProvider, { dir: dir.value }, () =>
          h(ContextMenu, null, () => [
            h(ContextMenuTrigger, { class: 'part-trigger' }, () => 'Q3 report.pdf'),
            h(ContextMenuContent, null, () => [h(ContextMenuItem, null, () => 'Rename')]),
          ]),
        ),
      )
      await rightClick()
      expect(menu()!.getAttribute('dir')).toBe('ltr')
      dir.value = 'rtl'
      await settle()
      expect(menu()!.getAttribute('dir')).toBe('rtl')
    })

    it('follows the page when it flips its direction', async () => {
      withSub({ dir: 'rtl' })
      document.querySelector('.part-page')!.setAttribute('dir', 'ltr')
      await settle()
      await rightClick()
      expect(menu()!.getAttribute('dir')).toBe('ltr')
      await userEvent.keyboard('{Escape}')
      await settle()
      document.querySelector('.part-page')!.setAttribute('dir', 'rtl')
      await settle()
      await rightClick()
      expect(menu()!.getAttribute('dir')).toBe('rtl')
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)(
      'reports no violations in the %s demo, closed and with the menu open',
      async (mode) => {
        await mountDemo('context-menu', { mode })
        await fade()
        await expectNoAxeViolations()
        await userEvent.click(page.getByText('Q3 report.pdf'), { button: 'right' })
        await fade()
        await openSub('{ArrowRight}')
        await fade()
        const menus = document.querySelectorAll('[role="menu"]')
        expect(menus.length).toBe(2)
        for (const each of menus) await expectNoAxeViolations(each)
      },
    )
  })
})
