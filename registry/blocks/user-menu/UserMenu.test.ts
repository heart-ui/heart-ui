import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref, type FunctionalComponent } from 'vue'
import { Sidebar, SidebarFooter } from '@/components/ui/sidebar'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { UserMenu, type UserMenuLink, type UserMenuUser } from '.'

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

const ada: UserMenuUser = { name: 'Ada Lovelace', email: 'ada@analytical.example' }
const links: UserMenuLink[] = [
  { label: 'Profile', href: '#profile' },
  { label: 'Settings', href: '#settings' },
]
// A one-pixel image, so the picture loads without the network.
const picture =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

function renderMenu(props: Record<string, unknown> = {}, slots = {}) {
  render(() => h(UserMenu, { user: ada, links, ...props }, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const trigger = () => document.querySelector<HTMLElement>('[data-slot="user-menu-trigger"]')!
const shownInitials = () =>
  trigger().querySelector('[data-slot="avatar-fallback"]')!.textContent!.trim()
const menu = () => page.getByRole('menu').element()
const open = async () => {
  await userEvent.click(trigger())
  await fade()
}
const menuLinks = () =>
  [...menu().querySelectorAll('a')].map((link) => ({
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

describe('UserMenu', () => {
  describe('topbar trigger', () => {
    it('is a menu button named by the person', async () => {
      renderMenu()
      await settle()
      const button = page.getByRole('button', { name: 'Ada Lovelace', exact: true }).element()
      expect(button).toBe(trigger())
      expect(button.getAttribute('aria-haspopup')).toBe('menu')
    })

    it('shows the initials from the first and last words of the name', async () => {
      renderMenu({ user: { name: 'Ada King Lovelace' } })
      await settle()
      expect(shownInitials()).toBe('AL')
      unmountAll()
      renderMenu({ user: { name: 'Plato' } })
      await settle()
      expect(shownInitials()).toBe('P')
    })

    it('skips words that start with no letter and keeps one letter per word', async () => {
      renderMenu({ user: { name: 'Ada Lovelace (she/her)' } })
      await settle()
      expect(shownInitials()).toBe('AL')
      unmountAll()
      renderMenu({ user: { name: 'ßen Ülrich' } })
      await settle()
      expect(shownInitials()).toBe('SÜ')
    })

    it('keeps the open menu named by the trigger when an id is passed', async () => {
      renderMenu({ id: 'account-menu' })
      await settle()
      await open()
      const label = menu().getAttribute('aria-labelledby')!
      expect(document.getElementById(label)).toBe(trigger())
    })

    it('keeps quoted names and accents in the initials, whatever the case rules', async () => {
      for (const [name, expected] of [
        ['"Ada" Lovelace', 'AL'],
        ['(Ada) Lovelace', 'AL'],
        ['E\u0301mile Zola', 'ÉZ'],
        [' (Ada) Lovelace', 'AL'],
        ['ǰosé Ruiz', 'J\u030CR'],
        ['Q\u0303uin Doe', 'Q\u0303D'],
      ]) {
        renderMenu({ user: { name } })
        await settle()
        expect(shownInitials()).toBe(expected)
        unmountAll()
      }
    })

    it('follows an attribute that changes after mount', async () => {
      const testid = ref('account')
      render(() => h(UserMenu, { user: ada, 'data-testid': testid.value }))
      await settle()
      testid.value = 'profile'
      await settle()
      expect(trigger().dataset.testid).toBe('profile')
    })

    it('forwards attributes to the trigger', async () => {
      renderMenu({ id: 'account-menu', 'data-testid': 'account' })
      await settle()
      expect(trigger().dataset.testid).toBe('account')
    })

    it('shows given initials', async () => {
      renderMenu({ user: { name: 'Ada Lovelace', initials: 'AdL' } })
      await settle()
      expect(shownInitials()).toBe('AdL')
    })

    it('shows the picture when avatarUrl is set', async () => {
      renderMenu({ user: { ...ada, avatarUrl: picture } })
      await expect.poll(() => trigger().querySelector('img')?.getAttribute('src')).toBe(picture)
      expect(page.getByRole('button', { name: 'Ada Lovelace', exact: true }).element()).toBe(
        trigger(),
      )
    })
  })

  describe('topbar menu', () => {
    it('starts with the name and email, then the links in order, then sign out', async () => {
      renderMenu()
      await settle()
      await open()
      const text = menu().textContent!
      expect(text.indexOf('Ada Lovelace')).toBeGreaterThanOrEqual(0)
      expect(text.indexOf('ada@analytical.example')).toBeGreaterThan(text.indexOf('Ada Lovelace'))
      expect(menuLinks()).toEqual([
        { label: 'Profile', href: '#profile' },
        { label: 'Settings', href: '#settings' },
      ])
      const items = [...menu().querySelectorAll('[role="menuitem"]')].map((item) =>
        item.textContent!.trim(),
      )
      expect(items).toEqual(['Profile', 'Settings', 'Sign out'])
    })

    it('renames sign out with signOutLabel', async () => {
      renderMenu({ signOutLabel: 'Log out' })
      await settle()
      await open()
      expect(page.getByRole('menuitem', { name: 'Log out' }).element()).toBeTruthy()
    })

    it("has only the name header's separator without links", async () => {
      renderMenu({ links: [] })
      await settle()
      await open()
      const items = [...menu().querySelectorAll('[role="menuitem"]')]
      expect(items.map((item) => item.textContent!.trim())).toEqual(['Sign out'])
      expect(menu().querySelectorAll('[role="separator"]')).toHaveLength(1)
    })

    it('keeps links with the same address apart, in order', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const list = ref<UserMenuLink[]>([
        { label: 'Billing', href: '#settings' },
        { label: 'Plan', href: '#settings' },
      ])
      render(() => h(UserMenu, { user: ada, links: list.value }))
      await settle()
      await open()
      list.value = [
        { label: 'Plan', href: '#settings' },
        { label: 'Team', href: '#settings' },
        { label: 'Billing', href: '#settings' },
      ]
      await settle()
      expect(menuLinks().map((link) => link.label)).toEqual(['Plan', 'Team', 'Billing'])
      expect(warn.mock.calls.flat().join(' ')).not.toMatch(/Duplicate keys/)
      warn.mockRestore()
    })
  })

  describe('choosing', () => {
    it('emits signOut once when sign out is clicked', async () => {
      const onSignOut = vi.fn()
      renderMenu({ onSignOut })
      await settle()
      await open()
      await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }).element())
      expect(onSignOut).toHaveBeenCalledTimes(1)
    })

    it('emits signOut once when sign out is chosen by keyboard', async () => {
      const onSignOut = vi.fn()
      renderMenu({ onSignOut })
      await settle()
      trigger().focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{Enter}')
      await expect.poll(() => onSignOut.mock.calls.length).toBe(1)
    })

    it('follows a link chosen by keyboard', async () => {
      renderMenu()
      await settle()
      trigger().focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{Enter}')
      await expect.poll(() => location.hash).toBe('#settings')
    })
  })

  describe('link slot', () => {
    // Stands in for a RouterLink: its address comes from `to`, never from a bound href.
    const RouterLinkStub: FunctionalComponent<{ to: string }> = (props, { slots, attrs }) =>
      h('a', { ...attrs, href: `/app${props.to}`, 'data-router': '' }, slots.default?.())
    RouterLinkStub.props = ['to']

    it('renders each account link in the menu through the slot', async () => {
      renderMenu(
        {},
        {
          link: ({ link }: { link: UserMenuLink }) =>
            h(RouterLinkStub, { to: link.href.slice(1) }, () => link.label),
        },
      )
      await settle()
      await open()
      const anchors = [...menu().querySelectorAll('a')]
      expect(anchors.map((anchor) => anchor.hasAttribute('data-router'))).toEqual([true, true])
      expect(anchors.map((anchor) => anchor.getAttribute('href'))).toEqual([
        '/appprofile',
        '/appsettings',
      ])
    })
  })

  describe('sidebar placement', () => {
    function renderInSidebar(collapsed: boolean, user: UserMenuUser = ada) {
      render(() =>
        h(Sidebar, { collapsed, class: 'h-dvh' }, () =>
          h(SidebarFooter, () => h(UserMenu, { user, links, placement: 'sidebar' })),
        ),
      )
    }

    it('is a row as wide as its container showing the name and email', async () => {
      renderInSidebar(false)
      await settle()
      const footer = document.querySelector('[data-slot="sidebar-footer"]')!
      const inner = box(footer).width - 2 * length('calc(var(--spacing) * 2)')
      expect(Math.abs(box(trigger()).width - inner)).toBeLessThanOrEqual(1)
      expect(trigger().textContent).toContain('Ada Lovelace')
      expect(trigger().textContent).toContain('ada@analytical.example')
      const name = page.getByText('Ada Lovelace', { exact: true }).element()
      expect(name.checkVisibility()).toBe(true)
      expect(box(name).width).toBeGreaterThan(1)
    })

    it('names the trigger by the name alone', async () => {
      renderInSidebar(false)
      await settle()
      const button = page.getByRole('button', { name: 'Ada Lovelace', exact: true }).element()
      expect(button).toBe(trigger())
    })

    it('starts its menu with the name and email, so a collapsed rail shows who it is', async () => {
      renderInSidebar(true)
      await settle()
      await open()
      expect(menu().textContent).toContain('ada@analytical.example')
      expect(menu().textContent!.indexOf('Ada Lovelace')).toBeLessThan(
        menu().textContent!.indexOf('Profile'),
      )
      const items = [...menu().querySelectorAll('[role="menuitem"]')].map((item) =>
        item.textContent!.trim(),
      )
      expect(items).toEqual(['Profile', 'Settings', 'Sign out'])
    })

    it('collapsed, hides the name and email but keeps the name as its name', async () => {
      renderInSidebar(true)
      await settle()
      await new Promise((resolve) => setTimeout(resolve, 400))
      const button = page.getByRole('button', { name: 'Ada Lovelace', exact: true }).element()
      expect(button).toBe(trigger())
      const name = [...trigger().querySelectorAll('*')].find(
        (element) => element.textContent === 'Ada Lovelace' && element.children.length === 0,
      )!
      expect(box(name).width).toBeLessThanOrEqual(1)
      const nav = trigger().closest('nav')!
      expect(box(trigger()).right).toBeLessThanOrEqual(box(nav).right + 0.5)
      expect(box(trigger()).left).toBeGreaterThanOrEqual(box(nav).left - 0.5)
    })
  })

  describe('at 375 px', () => {
    beforeEach(() => page.viewport(375, 800))

    // The drawer's menu, open, with its row's menu open too.
    async function openInDrawer(extra: Record<string, unknown> = {}) {
      const isOpen = ref(true)
      render(() =>
        h(
          Sidebar,
          { open: isOpen.value, 'onUpdate:open': (value: boolean) => (isOpen.value = value) },
          () =>
            h(SidebarFooter, () =>
              h(UserMenu, { user: ada, links, placement: 'sidebar', ...extra }),
            ),
        ),
      )
      await fade()
      const row = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="user-menu-trigger"]'),
      ].find((element) => element.checkVisibility())!
      await userEvent.click(row)
      await fade()
      return isOpen
    }

    it('keeps the drawer open on a link opened elsewhere by a modified click', async () => {
      const isOpen = await openInDrawer()
      const profile = page.getByRole('menuitem', { name: 'Profile' }).element()
      profile.addEventListener('click', (event) => event.preventDefault(), { once: true })
      profile.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
      )
      await fade()
      expect(isOpen.value).toBe(true)
    })

    it('closes the drawer on a plain choice after a modified one', async () => {
      const isOpen = await openInDrawer()
      const profile = page.getByRole('menuitem', { name: 'Profile' }).element()
      profile.addEventListener('click', (event) => event.preventDefault(), { once: true })
      profile.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }),
      )
      await fade()
      expect(isOpen.value).toBe(true)
      const row = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="user-menu-trigger"]'),
      ].find((element) => element.checkVisibility())!
      await userEvent.click(row)
      await fade()
      await userEvent.click(page.getByRole('menuitem', { name: 'Settings' }).element())
      await expect.poll(() => isOpen.value).toBe(false)
    })

    it('keeps the drawer open on slot links opened elsewhere, by a modified click or a target', async () => {
      const slot = {
        link: ({ link }: { link: UserMenuLink }) =>
          h(
            'a',
            { href: link.href, ...(link.label === 'Settings' ? { target: '_blank' } : {}) },
            link.label,
          ),
      }
      for (const [label, init] of [
        ['Profile', { shiftKey: true }],
        ['Settings', {}],
      ] as const) {
        const isOpen = ref(true)
        render(() =>
          h(
            Sidebar,
            { open: isOpen.value, 'onUpdate:open': (value: boolean) => (isOpen.value = value) },
            () =>
              h(SidebarFooter, () => h(UserMenu, { user: ada, links, placement: 'sidebar' }, slot)),
          ),
        )
        await fade()
        const row = [
          ...document.querySelectorAll<HTMLElement>('[data-slot="user-menu-trigger"]'),
        ].find((element) => element.checkVisibility())!
        await userEvent.click(row)
        await fade()
        const item = page.getByRole('menuitem', { name: label }).element()
        item.addEventListener('click', (event) => event.preventDefault(), { once: true })
        item.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }))
        await fade()
        expect(isOpen.value).toBe(true)
        unmountAll()
      }
    })

    it('closes the sidebar drawer when sign out is chosen', async () => {
      const onSignOut = vi.fn()
      const isOpen = await openInDrawer({ onSignOut })
      await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }).element())
      await expect.poll(() => isOpen.value).toBe(false)
      expect(onSignOut).toHaveBeenCalledTimes(1)
    })

    it('closes the sidebar drawer when a link is chosen in its footer', async () => {
      const isOpen = await openInDrawer()
      await userEvent.click(page.getByRole('menuitem', { name: 'Profile' }).element())
      await expect.poll(() => isOpen.value).toBe(false)
      expect(location.hash).toBe('#profile')
    })

    it('the trigger is control-md tall in both placements', async () => {
      const md = length('var(--h-control-md)')
      for (const placement of ['topbar', 'sidebar']) {
        renderMenu({ placement })
        await settle()
        expect(box(trigger()).height).toBeGreaterThanOrEqual(md - 0.5)
        unmountAll()
      }
    })
  })

  describe('long', () => {
    const long: UserMenuUser = {
      name: 'Alexandrina Victoria Hanover-Saxe-Coburg Montgomery-Wellington',
      email: 'alexandrina.victoria.hanover-saxe-coburg@international-holdings.example',
    }

    it('keeps the sidebar row as wide as its container', async () => {
      render(() =>
        h('div', { class: 'w-sidebar-width' }, h(UserMenu, { user: long, placement: 'sidebar' })),
      )
      await settle()
      expect(box(trigger()).width).toBeLessThanOrEqual(box(trigger().parentElement!).width + 0.5)
      expect(trigger().scrollWidth).toBeLessThanOrEqual(trigger().clientWidth + 1)
    })

    it('fits the open topbar menu in the window at 375 px', async () => {
      await page.viewport(375, 800)
      render(() =>
        h(
          'div',
          { style: 'display: flex; justify-content: flex-end' },
          h(UserMenu, { user: long, links }),
        ),
      )
      await settle()
      await open()
      expect(box(menu()).left).toBeGreaterThanOrEqual(0)
      expect(box(menu()).right).toBeLessThanOrEqual(window.innerWidth)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })
  })

  describe('axe', () => {
    const states = ['default', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('user-menu', { mode, state })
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
        await mountDemo('user-menu', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        const visible = [
          ...document.querySelectorAll<HTMLElement>('[data-slot="user-menu-trigger"]'),
        ].find((element) => element.checkVisibility())!
        await userEvent.click(visible)
        await fade()
        await expectNoAxeViolations(menu())
      },
    )
  })
})
