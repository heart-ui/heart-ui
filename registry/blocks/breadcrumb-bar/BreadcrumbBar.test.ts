import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, reactive, ref, type FunctionalComponent } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { BreadcrumbBar, type BreadcrumbBarItem } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(() => {
  unmountAll()
  history.replaceState(null, '', location.pathname)
})

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

// The menu's enter animation, as in dropdown-menu's own tests.
const fade = () => new Promise((resolve) => setTimeout(resolve, 400))

const trail = (count: number): BreadcrumbBarItem[] =>
  ['Home', 'Customers', 'Acme Corp', 'Orders', 'Order 1042', 'Invoice']
    .slice(0, count)
    .map((label, at, all) => (at === all.length - 1 ? { label } : { label, href: `#level-${at}` }))

function renderBar(items: BreadcrumbBarItem[], extra: Record<string, unknown> = {}, slots = {}) {
  render(() => h(BreadcrumbBar, { items, ...extra }, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const shown = (element: Element) => element.checkVisibility()
const nav = () => document.querySelector('nav')!
// The trail's shown entries, separators left out: each item's text, and "more" for the menu trigger.
const visibleTrail = () =>
  [...nav().querySelectorAll(':scope > ol > li:not([role="presentation"])')]
    .filter(shown)
    .map((li) =>
      li.querySelector('[data-slot="breadcrumb-bar-more"]') ? 'more' : li.textContent!.trim(),
    )
const visibleSeparators = () =>
  [...nav().querySelectorAll(':scope > ol > li[role="presentation"]')].filter(shown).length
// Each shown entry and separator in document order, to check that separators sit between items.
const visibleSequence = () =>
  [...nav().querySelectorAll(':scope > ol > li')]
    .filter(shown)
    .map((li) => (li.getAttribute('role') === 'presentation' ? '/' : 'item'))
const more = () => document.querySelector<HTMLElement>('[data-slot="breadcrumb-bar-more"]')
const menuLinks = () =>
  [...page.getByRole('menu').element().querySelectorAll('a')].map((link) => ({
    label: link.textContent!.trim(),
    href: link.getAttribute('href'),
  }))

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('BreadcrumbBar', () => {
  describe('content', () => {
    it('renders a nav landmark named by navLabel, holding an ordered list', async () => {
      renderBar(trail(3), { navLabel: 'You are here' })
      await settle()
      const landmark = page.getByRole('navigation', { name: 'You are here' }).element()
      expect(landmark.querySelector(':scope > ol')).toBeTruthy()
    })

    it('renders ancestors as links in order and the last item as the current page', async () => {
      renderBar(trail(3))
      await settle()
      const links = [...nav().querySelectorAll('a')].map((link) => [
        link.textContent!.trim(),
        link.getAttribute('href'),
      ])
      expect(links).toEqual([
        ['Home', '#level-0'],
        ['Customers', '#level-1'],
      ])
      const current = nav().querySelector('[aria-current="page"]')!
      expect(current.textContent!.trim()).toBe('Acme Corp')
      expect(current.closest('a')).toBeNull()
    })

    it('renders the last item as the current page even when it has an href', async () => {
      renderBar([
        { label: 'Home', href: '#home' },
        { label: 'Settings', href: '#settings' },
      ])
      await settle()
      expect(nav().querySelectorAll('a')).toHaveLength(1)
      expect(nav().querySelector('[aria-current="page"]')!.textContent!.trim()).toBe('Settings')
    })

    it('renders an ancestor without href as plain text', async () => {
      renderBar([{ label: 'Workspace' }, { label: 'Home', href: '#home' }, { label: 'Billing' }])
      await settle()
      const workspace = page.getByText('Workspace', { exact: true }).element()
      expect(workspace.closest('a')).toBeNull()
      expect(workspace.getAttribute('aria-current')).toBeNull()
    })
  })

  describe('from 768 px', () => {
    it('shows up to four items with a separator between each two and no menu', async () => {
      for (const width of [1280, 768]) {
        await page.viewport(width, 800)
        for (const count of [1, 2, 3, 4]) {
          renderBar(trail(count))
          await settle()
          expect(visibleTrail()).toEqual(trail(count).map((item) => item.label))
          expect(visibleSeparators()).toBe(count - 1)
          expect(more() && shown(more()!)).toBeFalsy()
          unmountAll()
        }
      }
    })

    it('past four, shows the first, the menu, the parent and the current page', async () => {
      renderBar(trail(6))
      await settle()
      expect(visibleTrail()).toEqual(['Home', 'more', 'Order 1042', 'Invoice'])
      expect(visibleSequence()).toEqual(['item', '/', 'item', '/', 'item', '/', 'item'])
      expect(more()!.getAttribute('aria-label')).toBe('More pages')
    })

    it('past four, lists the hidden items in order in the menu, as links', async () => {
      renderBar(trail(6))
      await settle()
      await userEvent.click(more()!)
      await settle()
      expect(menuLinks()).toEqual([
        { label: 'Customers', href: '#level-1' },
        { label: 'Acme Corp', href: '#level-2' },
        { label: 'Orders', href: '#level-3' },
      ])
    })
  })

  describe('at 375 px', () => {
    beforeEach(() => page.viewport(375, 800))

    it('shows one or two items with no menu', async () => {
      for (const count of [1, 2]) {
        renderBar(trail(count))
        await settle()
        expect(visibleTrail()).toEqual(trail(count).map((item) => item.label))
        expect(more() && shown(more()!)).toBeFalsy()
        unmountAll()
      }
    })

    it('past two, shows only the menu, the parent and the current page', async () => {
      for (const count of [3, 4, 6]) {
        renderBar(trail(count))
        await settle()
        const labels = trail(count).map((item) => item.label)
        expect(visibleTrail()).toEqual(['more', ...labels.slice(-2)])
        expect(visibleSequence()).toEqual(['item', '/', 'item', '/', 'item'])
        unmountAll()
      }
    })

    it('past two, lists every earlier ancestor in order in the menu', async () => {
      renderBar(trail(4), { moreLabel: 'Earlier pages' })
      await settle()
      expect(more()!.getAttribute('aria-label')).toBe('Earlier pages')
      await userEvent.click(more()!)
      await settle()
      expect(menuLinks()).toEqual([
        { label: 'Home', href: '#level-0' },
        { label: 'Customers', href: '#level-1' },
      ])
    })

    it('follows a menu link chosen by keyboard', async () => {
      renderBar(trail(4))
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{Enter}')
      await expect.poll(() => location.hash).toBe('#level-1')
    })

    it('closes the menu past 768 px and moves focus to the parent link', async () => {
      renderBar(trail(4))
      await settle()
      await userEvent.click(more()!)
      await fade()
      expect(page.getByRole('menu').query()).toBeTruthy()
      await page.viewport(1280, 800)
      await expect.poll(() => page.getByRole('menu').query()).toBeNull()
      await expect.poll(() => document.activeElement?.textContent?.trim()).toBe('Acme Corp')
    })

    const fixedBox = 'width: calc(var(--h-control-md) * 8); height: calc(var(--h-control-md) * 2)'

    it('updates the menu when the items change while it is open', async () => {
      const items = ref(trail(3))
      render(() => h('div', { style: fixedBox }, [h(BreadcrumbBar, { items: items.value })]))
      await settle()
      await userEvent.click(more()!)
      await fade()
      expect(menuLinks().map((link) => link.label)).toEqual(['Home'])
      items.value = trail(4)
      await expect.poll(() => menuLinks().map((link) => link.label)).toEqual(['Home', 'Customers'])
    })

    it('updates the menu when a fixed-size bar crosses 768 px while it is open', async () => {
      await page.viewport(1280, 800)
      render(() => h('div', { style: fixedBox }, [h(BreadcrumbBar, { items: trail(6) })]))
      await settle()
      await userEvent.click(more()!)
      await fade()
      expect(menuLinks().map((link) => link.label)).toEqual(['Customers', 'Acme Corp', 'Orders'])
      await page.viewport(375, 800)
      await expect
        .poll(() => menuLinks().map((link) => link.label))
        .toEqual(['Home', 'Customers', 'Acme Corp', 'Orders'])
    })

    it('moves focus into the trail when the items drop to two with focus on the closed trigger', async () => {
      const items = ref(trail(4))
      render(() => h(BreadcrumbBar, { items: items.value }))
      await settle()
      more()!.focus()
      items.value = trail(2)
      await expect.poll(() => nav().contains(document.activeElement)).toBe(true)
    })

    it('moves focus into the trail when the focused, closed trigger hides past 768 px', async () => {
      renderBar(trail(3))
      await settle()
      more()!.focus()
      await page.viewport(1280, 800)
      await expect.poll(() => nav().contains(document.activeElement)).toBe(true)
    })

    it('leaves focus alone when the trigger hides after the user moved focus away', async () => {
      renderBar(trail(3))
      await settle()
      more()!.focus()
      more()!.blur()
      await page.viewport(1280, 800)
      await settle()
      await settle()
      expect(nav().contains(document.activeElement)).toBe(false)
    })

    it('updates the open menu when the items array changes in place', async () => {
      const items = reactive(trail(3))
      render(() => h('div', { style: fixedBox }, [h(BreadcrumbBar, { items })]))
      await settle()
      await userEvent.click(more()!)
      await fade()
      items.splice(1, 0, { label: 'Region', href: '#region' })
      await expect.poll(() => menuLinks().map((link) => link.label)).toEqual(['Home', 'Region'])
    })

    it('updates the open menu across 768 px when both control heights are equal', async () => {
      document.documentElement.style.setProperty('--h-control-sm', 'var(--h-control-md)')
      try {
        await page.viewport(1280, 800)
        render(() => h('div', { style: fixedBox }, [h(BreadcrumbBar, { items: trail(6) })]))
        await settle()
        await userEvent.click(more()!)
        await fade()
        await page.viewport(375, 800)
        await expect
          .poll(() => menuLinks().map((link) => link.label))
          .toEqual(['Home', 'Customers', 'Acme Corp', 'Orders'])
      } finally {
        document.documentElement.style.removeProperty('--h-control-sm')
      }
    })

    it('moves focus into the trail when the items drop to two with focus in the menu', async () => {
      const items = ref(trail(4))
      render(() => h(BreadcrumbBar, { items: items.value }))
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(page.getByRole('menu').element().contains(document.activeElement)).toBe(true)
      items.value = trail(2)
      await expect.poll(() => nav().contains(document.activeElement)).toBe(true)
    })

    it('shows a focus ring on the current page when focus falls back to it, then lets go', async () => {
      renderBar([{ label: 'Org' }, { label: 'Team' }, { label: 'Project' }, { label: 'Page' }])
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await page.viewport(1280, 800)
      const current = nav().querySelector<HTMLElement>('[aria-current="page"]')!
      await expect.poll(() => document.activeElement).toBe(current)
      expect(current.matches(':focus-visible')).toBe(true)
      expect(getComputedStyle(current).boxShadow).not.toBe('none')
      current.blur()
      expect(current.hasAttribute('tabindex')).toBe(false)
    })

    it('never makes the current page focusable by a click', async () => {
      renderBar(trail(3))
      await settle()
      expect(nav().querySelector('[aria-current="page"]')!.hasAttribute('tabindex')).toBe(false)
    })

    it('closes the menu past 768 px inside a container whose size stays the same', async () => {
      render(() => h('div', { style: fixedBox }, [h(BreadcrumbBar, { items: trail(4) })]))
      await settle()
      await userEvent.click(more()!)
      await fade()
      await page.viewport(1280, 800)
      await expect.poll(() => page.getByRole('menu').query()).toBeNull()
      await expect.poll(() => document.activeElement?.textContent?.trim()).toBe('Acme Corp')
    })

    it('moves focus into the trail, never the page, when no ancestor is a link', async () => {
      renderBar([{ label: 'Org' }, { label: 'Team' }, { label: 'Project' }, { label: 'Page' }])
      await settle()
      await userEvent.click(more()!)
      await fade()
      await page.viewport(1280, 800)
      await expect.poll(() => page.getByRole('menu').query()).toBeNull()
      await expect.poll(() => nav().contains(document.activeElement)).toBe(true)
    })

    it('moves focus to the parent link, not an earlier one, when the parent is a link', async () => {
      renderBar([
        { label: 'Home', href: '#home' },
        { label: 'Team' },
        { label: 'Project', href: '#project' },
        { label: 'Page' },
      ])
      await settle()
      await userEvent.click(more()!)
      await fade()
      await page.viewport(1280, 800)
      await expect.poll(() => document.activeElement?.textContent?.trim()).toBe('Project')
    })

    it('returns focus to the trigger on Escape after an earlier resize closed the menu', async () => {
      renderBar(trail(4))
      await settle()
      await userEvent.click(more()!)
      await fade()
      await page.viewport(1280, 800)
      await page.viewport(375, 800)
      await settle()
      await userEvent.click(more()!)
      await fade()
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => document.activeElement).toBe(more())
    })

    it('keeps the menu closed when the items drop to two and grow again while it is open', async () => {
      const items = ref(trail(4))
      render(() => h(BreadcrumbBar, { items: items.value }))
      await settle()
      await userEvent.click(more()!)
      await fade()
      items.value = trail(2)
      await settle()
      items.value = trail(5)
      await settle()
      await fade()
      expect(page.getByRole('menu').query()).toBeNull()
    })

    it('lists folded ancestors that share a label without a duplicate key', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      renderBar([
        { label: 'Reports', href: '#a' },
        { label: 'Reports', href: '#b' },
        { label: 'Q1', href: '#c' },
        { label: 'Invoice' },
      ])
      await settle()
      await userEvent.click(more()!)
      await settle()
      expect(menuLinks()).toEqual([
        { label: 'Reports', href: '#a' },
        { label: 'Reports', href: '#b' },
      ])
      expect(warn.mock.calls.flat().join(' ')).not.toMatch(/duplicate keys/i)
      warn.mockRestore()
    })

    it('keeps every shown link and the menu trigger control-md tall', async () => {
      renderBar(trail(6))
      await settle()
      const md = length('var(--h-control-md)')
      const controls = [...nav().querySelectorAll('a, button')].filter(shown)
      expect(controls.length).toBeGreaterThanOrEqual(2)
      for (const control of controls) expect(box(control).height).toBeGreaterThanOrEqual(md - 0.5)
    })
  })

  describe('link slot', () => {
    // Stands in for RouterLink: it computes its own href from `to`.
    const RouteLink = defineComponent({
      props: { to: { type: String, required: true } },
      setup:
        (props, { slots }) =>
        () =>
          h('a', { href: `/app${props.to}`, 'data-route-link': '' }, slots.default?.()),
    })
    const items: BreadcrumbBarItem[] = [
      { label: 'Home', href: '/' },
      { label: 'Customers', href: '/customers' },
      { label: 'Acme Corp', href: '/customers/acme' },
      { label: 'Ada Lovelace' },
    ]
    const slots = {
      link: ({ item }: { item: BreadcrumbBarItem & { href: string } }) =>
        h(RouteLink, { to: item.href }, () => item.label),
    }

    it('folds and refocuses slot links whose component keeps attributes to itself', async () => {
      // Like an app link wrapper with inheritAttrs: false, which drops fallthrough attributes.
      const AppLink: FunctionalComponent<{ to: string }> = (props, { slots }) =>
        h('a', { href: `/app${props.to}` }, slots.default?.())
      AppLink.props = ['to']
      AppLink.inheritAttrs = false
      await page.viewport(375, 800)
      renderBar(
        items,
        {},
        {
          link: ({ item }: { item: BreadcrumbBarItem & { href: string } }) =>
            h(AppLink, { to: item.href }, () => item.label),
        },
      )
      await settle()
      await userEvent.click(more()!)
      await fade()
      expect(menuLinks().map((link) => link.label)).toEqual(['Home', 'Customers'])
      await page.viewport(1280, 800)
      await expect.poll(() => document.activeElement?.textContent?.trim()).toBe('Acme Corp')
    })

    it('renders each ancestor in the trail through the link slot, keeping its href', async () => {
      renderBar(items, {}, slots)
      await settle()
      const links = [...nav().querySelectorAll('a')]
      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        '/app/',
        '/app/customers',
        '/app/customers/acme',
      ])
      expect(links.every((link) => link.hasAttribute('data-route-link'))).toBe(true)
    })

    it('renders an ancestor without href as text in the trail and the menu, not through the slot', async () => {
      await page.viewport(375, 800)
      const calls: string[] = []
      renderBar(
        [{ label: 'Workspace' }, { label: 'Settings', href: '/settings' }, { label: 'Members' }],
        {},
        {
          link: ({ item }: { item: BreadcrumbBarItem }) => {
            calls.push(item.label)
            return h(RouteLink, { to: item.href! }, () => item.label)
          },
        },
      )
      await settle()
      expect(calls).not.toContain('Workspace')
      const workspace = [...nav().querySelectorAll('ol > li')].find(
        (li) => li.textContent!.trim() === 'Workspace',
      )!
      expect(workspace.querySelector('a')).toBeNull()
      await userEvent.click(more()!)
      await settle()
      const item = page.getByRole('menuitem', { name: 'Workspace' }).element()
      expect(item.tagName).not.toBe('A')
      expect(item.getAttribute('aria-disabled')).toBe('true')
      expect(calls).not.toContain('Workspace')
    })

    it('renders each menu item through the link slot, keeping its href', async () => {
      await page.viewport(375, 800)
      renderBar(items, {}, slots)
      await settle()
      await userEvent.click(more()!)
      await settle()
      expect(menuLinks()).toEqual([
        { label: 'Home', href: '/app/' },
        { label: 'Customers', href: '/app/customers' },
      ])
      const first = page.getByRole('menu').element().querySelector('a')!
      expect(first.hasAttribute('data-route-link')).toBe(true)
      expect(first.getAttribute('role')).toBe('menuitem')
    })
  })

  describe('axe', () => {
    const states = ['default', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('breadcrumb-bar', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it.each(states)(
      'reports no violations and never scrolls sideways at 375 px in the %s state',
      async (state) => {
        await page.viewport(375, 800)
        await mountDemo('breadcrumb-bar', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        await userEvent.click(more()!)
        await fade()
        await expectNoAxeViolations(page.getByRole('menu').element())
      },
    )
  })
})
