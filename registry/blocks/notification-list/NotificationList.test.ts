import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { createApp, h, nextTick, ref, type FunctionalComponent } from 'vue'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { NotificationList, type NotificationListItem } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(() => {
  unmountAll()
  history.replaceState(null, '', location.pathname)
})

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

// The popover's enter animation, as in popover's own tests.
const fade = () => new Promise((resolve) => setTimeout(resolve, 400))

const notifications: NotificationListItem[] = [
  {
    id: 'n1',
    title: 'Grace Hopper paid invoice INV-0042',
    description: '€1,240.00 by card',
    time: '5 min ago',
    datetime: '2026-11-18T09:10:00Z',
    href: '#invoices/42',
  },
  {
    id: 'n2',
    title: 'Alan Turing commented on the quarterly report',
    time: '2 h ago',
    href: '#reports/q3',
  },
  { id: 'n3', title: 'Your export is ready', time: 'Yesterday', read: true },
]

function renderList(props: Record<string, unknown> = {}, slots = {}) {
  render(() => h(NotificationList, { notifications, ...props }, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="notification-list"]')!
const rows = () => [...root().querySelectorAll<HTMLElement>('li')]
const markAll = () => page.getByRole('button', { name: 'Mark all as read' })

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('NotificationList', () => {
  describe('list', () => {
    it('shows the heading, then each notification in order', async () => {
      renderList()
      await settle()
      const heading = page.getByRole('heading', { name: 'Notifications', level: 2 }).element()
      expect(root().contains(heading)).toBe(true)
      const list = page.getByRole('list').element()
      expect(list.getAttribute('aria-labelledby')).toBe(heading.id)
      expect(
        rows().map((row) =>
          row.querySelector('[data-slot="notification-title"]')!.textContent!.trim(),
        ),
      ).toEqual(notifications.map((item) => item.title))
      expect(rows()[0]!.textContent).toContain('€1,240.00 by card')
    })

    it('shows the time, with datetime when set', async () => {
      renderList()
      await settle()
      const times = rows().map((row) => row.querySelector('[data-slot="notification-time"]')!)
      expect(times[0]!.tagName).toBe('TIME')
      expect(times[0]!.textContent!.trim()).toBe('5 min ago')
      expect(times[0]!.getAttribute('datetime')).toBe('2026-11-18T09:10:00Z')
      // A <time> without datetime must hold a machine-readable date, so plain text is a span.
      expect(times[2]!.tagName).toBe('SPAN')
      expect(times[2]!.textContent!.trim()).toBe('Yesterday')
    })

    it("starts an unread link's name with the unread words, so they are read before it", async () => {
      renderList({ notifications: [notifications[0]!, { ...notifications[1]!, read: true }] })
      await settle()
      const unreadLink = page.getByRole('link', { name: /^Unread\s+Grace Hopper/ }).element()
      expect(unreadLink).toBe(rows()[0]!.querySelector('a'))
      expect(unreadLink.hasAttribute('aria-describedby')).toBe(false)
      expect(page.getByRole('link', { name: /^Alan Turing/ }).element()).toBe(
        rows()[1]!.querySelector('a'),
      )
    })

    it('marks unread notifications with a dot and words, and read ones with neither', async () => {
      renderList()
      await settle()
      const unread = (row: HTMLElement) => row.querySelector('[data-slot="notification-unread"]')
      expect(unread(rows()[0]!)!.textContent!.trim()).toBe('Unread')
      expect(unread(rows()[1]!)).not.toBeNull()
      expect(unread(rows()[2]!)).toBeNull()
      expect(rows()[2]!.querySelector('[data-slot="notification-dot"]')).toBeNull()
      expect(rows()[0]!.querySelector('[data-slot="notification-dot"]')).not.toBeNull()
    })

    it('never hides the unread words from screen readers, with or without a link slot', async () => {
      const words = (row: HTMLElement) => row.querySelector('[data-slot="notification-unread"]')!
      const items = [notifications[0]!, { ...notifications[2]!, read: false }]
      renderList({ notifications: items })
      await settle()
      expect(rows()[0]!.querySelector('a')!.contains(words(rows()[0]!))).toBe(true)
      for (const row of rows()) expect(words(row).closest('[aria-hidden="true"]')).toBeNull()
      unmountAll()
      // A slot link that binds nothing still leaves the words in the row's reading order.
      renderList(
        { notifications: items },
        {
          link: ({ notification }: { notification: NotificationListItem }) =>
            h('a', { href: notification.href }, notification.title),
        },
      )
      await settle()
      expect(rows()[0]!.querySelector('a')!.contains(words(rows()[0]!))).toBe(false)
      for (const row of rows()) expect(words(row).closest('[aria-hidden="true"]')).toBeNull()
    })

    it('renames the heading, its level and the unread words by prop', async () => {
      renderList({ headingLabel: 'Alerts', headingLevel: 3, unreadLabel: 'New' })
      await settle()
      expect(page.getByRole('heading', { name: 'Alerts', level: 3 }).element()).toBeTruthy()
      expect(
        rows()[0]!.querySelector('[data-slot="notification-unread"]')!.textContent!.trim(),
      ).toBe('New')
    })
  })

  describe('links', () => {
    it('makes a notification with href a link and emits select when it is followed', async () => {
      const onSelect = vi.fn()
      renderList({ onSelect })
      await settle()
      const link = page.getByRole('link', { name: /Grace Hopper paid invoice INV-0042/ }).element()
      expect(link.getAttribute('href')).toBe('#invoices/42')
      await userEvent.click(link)
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onSelect).toHaveBeenCalledWith(notifications[0], false)
      expect(location.hash).toBe('#invoices/42')
    })

    it('leaves a notification without href as plain text', async () => {
      renderList()
      await settle()
      expect(rows()[2]!.querySelector('a')).toBeNull()
      expect(root().querySelectorAll('a')).toHaveLength(2)
    })

    it('emits select when a link is followed by keyboard', async () => {
      const onSelect = vi.fn()
      renderList({ onSelect })
      await settle()
      const link = page.getByRole('link', { name: /Alan Turing/ }).element() as HTMLElement
      link.focus()
      await userEvent.keyboard('{Enter}')
      expect(onSelect).toHaveBeenCalledWith(notifications[1], false)
      expect(location.hash).toBe('#reports/q3')
    })

    it('renders each link through the link slot, binding no href over it', async () => {
      const onSelect = vi.fn()
      const RouterLinkStub: FunctionalComponent<{ to: string }> = (props, { slots }) =>
        h('a', { href: `/app${props.to.slice(1)}`, 'data-router': '' }, slots.default?.())
      renderList(
        { onSelect },
        {
          link: ({ notification }: { notification: NotificationListItem }) =>
            h(RouterLinkStub, { to: notification.href! }, () => notification.title),
        },
      )
      await settle()
      const links = [...root().querySelectorAll('a')]
      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        '/appinvoices/42',
        '/appreports/q3',
      ])
      expect(links.every((link) => link.hasAttribute('data-router'))).toBe(true)
      links[0]!.addEventListener('click', (event) => event.preventDefault())
      await userEvent.click(links[0]!)
      expect(onSelect).toHaveBeenCalledWith(notifications[0], false)
    })

    it('passes the unread words id to the link slot', async () => {
      renderList(
        {},
        {
          link: ({
            notification,
            describedby,
          }: {
            notification: NotificationListItem
            describedby?: string
          }) =>
            h(
              'a',
              { href: notification.href, 'aria-describedby': describedby },
              notification.title,
            ),
        },
      )
      await settle()
      const link = rows()[0]!.querySelector('a')!
      const described = document.getElementById(link.getAttribute('aria-describedby') ?? '')
      expect(described?.textContent?.trim()).toBe('Unread')
    })

    it('counts a download as elsewhere and a target naming this window as this tab', async () => {
      const onSelect = vi.fn()
      const before = window.name
      window.name = 'main'
      try {
        renderList(
          {
            notifications: [
              { id: 'd', title: 'Export', time: 'now', href: '#export.csv' },
              { id: 'w', title: 'Main', time: 'now', href: '#main' },
            ],
            onSelect,
          },
          {
            link: ({ notification }: { notification: NotificationListItem }) =>
              notification.id === 'd'
                ? h('a', { href: notification.href, download: '' }, notification.title)
                : h('a', { href: notification.href, target: 'main' }, notification.title),
          },
        )
        await settle()
        const flags = []
        for (const link of root().querySelectorAll('a')) {
          link.addEventListener('click', (event) => event.preventDefault())
          link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
          flags.push(onSelect.mock.lastCall![1])
        }
        expect(flags).toEqual([true, false])
      } finally {
        window.name = before
      }
    })

    it('counts only a new tab or named window as elsewhere, not _top or _parent', async () => {
      const onSelect = vi.fn()
      const targets = ['_top', '_PARENT', 'reports', '_BLANK']
      const items = targets.map((target, at) => ({
        id: `t${at}`,
        title: target,
        time: 'now',
        href: `#t${at}`,
      }))
      renderList(
        { notifications: items, onSelect },
        {
          link: ({ notification }: { notification: NotificationListItem }) =>
            h('a', { href: notification.href, target: notification.title }, notification.title),
        },
      )
      await settle()
      const flags = []
      for (const link of root().querySelectorAll('a')) {
        link.addEventListener('click', (event) => event.preventDefault())
        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
        flags.push(onSelect.mock.lastCall![1])
      }
      expect(flags).toEqual([false, false, true, true])
    })

    it('says a link opened elsewhere by a modified click or its own target', async () => {
      const onSelect = vi.fn()
      renderList(
        { onSelect },
        {
          link: ({ notification }: { notification: NotificationListItem }) =>
            h(
              'a',
              { href: notification.href, target: notification.id === 'n2' ? '_blank' : undefined },
              notification.title,
            ),
        },
      )
      await settle()
      const [first, second] = [...root().querySelectorAll('a')]
      first!.addEventListener('click', (event) => event.preventDefault())
      second!.addEventListener('click', (event) => event.preventDefault())
      first!.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
      )
      expect(onSelect).toHaveBeenLastCalledWith(notifications[0], true)
      first!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      expect(onSelect).toHaveBeenLastCalledWith(notifications[0], false)
      second!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      expect(onSelect).toHaveBeenLastCalledWith(notifications[1], true)
    })

    it('moves focus to the heading when a followed link removes its own row', async () => {
      const items = ref(notifications)
      render(() =>
        h(NotificationList, {
          notifications: items.value,
          onSelect: (picked: NotificationListItem) =>
            (items.value = items.value.filter((item) => item.id !== picked.id)),
        }),
      )
      await settle()
      const link = rows()[0]!.querySelector('a')!
      link.focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(link.isConnected).toBe(false)
      expect(document.activeElement).toBe(
        page.getByRole('heading', { name: 'Notifications' }).element(),
      )
    })

    it('emits select when a link is opened with the middle button', async () => {
      const onSelect = vi.fn()
      renderList({ onSelect })
      await settle()
      const link = rows()[1]!.querySelector('a')!
      link.addEventListener('auxclick', (event) => event.preventDefault())
      link.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 }))
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onSelect).toHaveBeenCalledWith(notifications[1], true)
      link.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 2 }))
      expect(onSelect).toHaveBeenCalledTimes(1)
    })
  })

  describe('mark all read', () => {
    it('shows while a notification is unread and emits markAllRead once', async () => {
      const onMarkAllRead = vi.fn()
      renderList({ onMarkAllRead })
      await settle()
      await userEvent.click(markAll().element())
      expect(onMarkAllRead).toHaveBeenCalledTimes(1)
    })

    it('moves focus to the heading when chosen by keyboard and it goes away', async () => {
      const items = ref(notifications)
      render(() =>
        h(NotificationList, {
          notifications: items.value,
          onMarkAllRead: () => (items.value = items.value.map((item) => ({ ...item, read: true }))),
        }),
      )
      await settle()
      ;(markAll().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(markAll().query()).toBeNull()
      expect(document.activeElement).toBe(
        page.getByRole('heading', { name: 'Notifications' }).element(),
      )
      // Not left in the tab order once focus moves on.
      ;(document.activeElement as HTMLElement).blur()
      await settle()
      expect(
        page.getByRole('heading', { name: 'Notifications' }).element().hasAttribute('tabindex'),
      ).toBe(false)
    })

    it('leaves focus on a link whose select marks the last unread notification read', async () => {
      const items = ref([{ ...notifications[0]!, href: '#n1' }])
      render(() =>
        h(NotificationList, {
          notifications: items.value,
          onSelect: () => (items.value = items.value.map((item) => ({ ...item, read: true }))),
        }),
      )
      await settle()
      const link = rows()[0]!.querySelector('a')!
      link.focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(link)
    })

    it('moves focus to the heading inside a shadow root too', async () => {
      const host = document.createElement('div')
      document.body.append(host)
      const shadow = host.attachShadow({ mode: 'open' })
      const mount = document.createElement('div')
      shadow.append(mount)
      const items = ref(notifications)
      const app = createApp({
        render: () =>
          h(NotificationList, {
            notifications: items.value,
            onMarkAllRead: () =>
              (items.value = items.value.map((item) => ({ ...item, read: true }))),
          }),
      })
      app.mount(mount)
      try {
        await settle()
        const button = [...shadow.querySelectorAll('button')].find((node) =>
          node.textContent!.includes('Mark all as read'),
        )!
        button.focus()
        button.click()
        await settle()
        const heading = shadow.querySelector('h2')!
        expect(shadow.activeElement).toBe(heading)
        expect(heading.getAttribute('tabindex')).toBe('-1')
      } finally {
        app.unmount()
      }
    })

    it('is hidden when every notification is read, and renamed by markAllReadLabel', async () => {
      renderList({ notifications: notifications.map((item) => ({ ...item, read: true })) })
      await settle()
      expect(markAll().query()).toBeNull()
      unmountAll()
      renderList({ markAllReadLabel: 'Clear' })
      await settle()
      expect(page.getByRole('button', { name: 'Clear' }).element()).toBeTruthy()
    })
  })

  describe('empty', () => {
    it('shows the empty state and no mark all as read', async () => {
      renderList({ notifications: [] })
      await settle()
      expect(root().querySelector('[data-slot="empty-state"]')!.textContent).toContain(
        'No notifications',
      )
      expect(root().querySelector('ul')).toBeNull()
      expect(markAll().query()).toBeNull()
      unmountAll()
      renderList({ notifications: [], emptyLabel: 'All caught up' })
      await settle()
      expect(root().textContent).toContain('All caught up')
    })
  })

  describe('loading and error', () => {
    it('shows three skeleton rows in a busy list while loading', async () => {
      renderList({ notifications: [], loading: true })
      await settle()
      const busy = root().querySelector('[aria-busy="true"]')!
      expect(busy).not.toBeNull()
      expect(busy.querySelectorAll('li')).toHaveLength(3)
      expect(busy.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThanOrEqual(3)
      expect(root().querySelector('[data-slot="empty-state"]')).toBeNull()
      expect(markAll().query()).toBeNull()
    })

    it('shows a danger alert and a retry button that emits retry', async () => {
      const onRetry = vi.fn()
      renderList({ notifications: [], error: true, onRetry })
      await settle()
      const alert = page.getByRole('alert').element()
      expect(alert.textContent).toContain("Notifications couldn't load")
      expect(root().querySelector('[data-slot="empty-state"]')).toBeNull()
      await userEvent.click(page.getByRole('button', { name: 'Try again' }).element())
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('moves focus to the heading when retry is chosen by keyboard and goes away', async () => {
      const failed = ref(true)
      render(() =>
        h(NotificationList, {
          notifications: [],
          error: failed.value,
          loading: !failed.value,
          onRetry: () => (failed.value = false),
        }),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(
        page.getByRole('heading', { name: 'Notifications' }).element(),
      )
    })

    it('says it is loading to screen readers and hides the placeholder rows', async () => {
      renderList({ notifications: [], loading: true, loadingLabel: 'Fetching' })
      await settle()
      const busy = root().querySelector('[aria-busy="true"]')!
      expect(busy.getAttribute('aria-hidden')).toBe('true')
      expect(page.getByRole('list').query()).toBeNull()
      const words = root().querySelector('[data-slot="notification-loading"]')!
      expect(words.getAttribute('role')).toBe('status')
      expect(words.textContent!.trim()).toBe('Fetching')
      expect(words.checkVisibility()).toBe(true)
      unmountAll()
      renderList({ notifications: [], loading: true })
      await settle()
      expect(root().querySelector('[data-slot="notification-loading"]')!.textContent!.trim()).toBe(
        'Loading notifications',
      )
    })

    it('fills the loading status after it mounts, so a list that starts loading is announced', async () => {
      render(() => h(NotificationList, { notifications: [], loading: true }))
      const status = root().querySelector('[data-slot="notification-loading"]')!
      expect(status.textContent!.trim()).toBe('')
      // Still empty at the first frame: the region must be painted empty before its text arrives.
      await nextTick()
      await new Promise((done) => requestAnimationFrame(done))
      expect(status.textContent!.trim()).toBe('')
      await fade()
      expect(status.textContent!.trim()).toBe('Loading notifications')
    })

    it('keeps the loading status mounted, so a reload is announced', async () => {
      const loading = ref(false)
      render(() => h(NotificationList, { notifications, loading: loading.value }))
      await settle()
      const status = root().querySelector('[data-slot="notification-loading"]')!
      expect(status.getAttribute('role')).toBe('status')
      expect(status.textContent!.trim()).toBe('')
      loading.value = true
      await settle()
      expect(root().querySelector('[data-slot="notification-loading"]')).toBe(status)
      expect(status.textContent!.trim()).toBe('Loading notifications')
    })

    it('moves focus to the heading when retry turns loading on while error stays set', async () => {
      const loading = ref(false)
      render(() =>
        h(NotificationList, {
          notifications: [],
          error: true,
          loading: loading.value,
          onRetry: () => (loading.value = true),
        }),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(
        page.getByRole('heading', { name: 'Notifications' }).element(),
      )
    })

    it('keeps focus in the popover when mark all as read goes away inside it', async () => {
      const items = ref(notifications)
      render(() =>
        h(Popover, { defaultOpen: true }, () => [
          h(PopoverTrigger, { asChild: true }, () => h(Button, () => 'Inbox')),
          h(PopoverContent, () =>
            h(NotificationList, {
              notifications: items.value,
              onMarkAllRead: () =>
                (items.value = items.value.map((item) => ({ ...item, read: true }))),
            }),
          ),
        ]),
      )
      await fade()
      ;(markAll().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      const panel = page.getByRole('dialog').element()
      expect(panel.contains(document.activeElement)).toBe(true)
      expect(document.activeElement).toBe(
        page.getByRole('heading', { name: 'Notifications' }).element(),
      )
    })

    it('renames the error and retry by prop', async () => {
      renderList({ error: true, errorLabel: 'Offline', retryLabel: 'Reload' })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain('Offline')
      expect(page.getByRole('button', { name: 'Reload' }).element()).toBeTruthy()
    })
  })

  describe('at 375 px', () => {
    beforeEach(() => page.viewport(375, 800))

    const long: NotificationListItem[] = [
      {
        id: 'l1',
        title:
          'Mary Kenneth Keller of Basic Learning International Holdings paid invoice INV-000000042-REMINDER-SECOND-NOTICE',
        description:
          'A payment of €12,400.00 by bank transfer from accounts-payable.finance-office@basic-learning-cooperative.example',
        time: '5 min ago',
        href: '#invoices/42',
      },
      ...notifications,
    ]

    async function openPopover(items = long) {
      render(() =>
        h('div', { style: 'display: flex; justify-content: flex-end' }, [
          h(Popover, () => [
            h(PopoverTrigger, { asChild: true }, () => h(Button, () => 'Notifications')),
            h(PopoverContent, { align: 'end' }, () =>
              h(NotificationList, { notifications: items }),
            ),
          ]),
        ]),
      )
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Notifications' }).element())
      await fade()
      return page.getByRole('dialog').element()
    }

    it('wraps long text and keeps the open popover in the window', async () => {
      const panel = await openPopover()
      expect(box(panel).left).toBeGreaterThanOrEqual(0)
      expect(box(panel).right).toBeLessThanOrEqual(window.innerWidth)
      for (const row of rows()) {
        expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth + 1)
        expect(box(row).right).toBeLessThanOrEqual(box(panel).right + 0.5)
      }
      expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth + 1)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })

    it('makes rows and mark all as read at least control-md tall', async () => {
      await openPopover([
        { id: 's1', title: 'Paid', time: 'now', href: '#paid' },
        { id: 's2', title: 'Export ready', time: 'now' },
      ])
      const min = length('var(--spacing-control-md)')
      expect(box(markAll().element()).height).toBeGreaterThanOrEqual(min - 0.5)
      // The link's target is its whole row: a click anywhere in it follows the link.
      for (const row of rows()) {
        expect(box(row).height).toBeGreaterThanOrEqual(min - 0.5)
      }
      const row = rows()[0]!
      const corner = document.elementFromPoint(box(row).right - 2, box(row).bottom - 2)
      expect(corner).toBe(row.querySelector('a'))
    })
  })

  describe('demo', () => {
    const openTopbar = async () => {
      await userEvent.click(page.getByRole('button', { name: /^Notifications \(/ }).element())
      await fade()
      return page.getByRole('dialog').element()
    }

    it('closes the popover on a link followed in this tab, not on one opened elsewhere', async () => {
      await mountDemo('notification-list', { state: 'default' })
      await settle()
      let panel = await openTopbar()
      const elsewhere = panel.querySelector('a')!
      elsewhere.addEventListener('click', (event) => event.preventDefault())
      elsewhere.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
      )
      await fade()
      expect(page.getByRole('dialog').query()).not.toBeNull()
      panel = page.getByRole('dialog').element()
      ;(panel.querySelectorAll('a')[1] as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(page.getByRole('dialog').query()).toBeNull()
    })

    it('changes the status each time retry is chosen', async () => {
      await mountDemo('notification-list', { state: 'error' })
      await settle()
      const retry = () =>
        userEvent.click(page.getByRole('button', { name: 'Try again' }).elements().at(-1)!)
      const status = () =>
        [...document.querySelectorAll('[role="status"]')]
          .map((node) => node.textContent!.trim())
          .find((text) => text.startsWith('You chose'))
      await retry()
      const first = status()
      await retry()
      expect(first).toBeTruthy()
      expect(status()).not.toBe(first)
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('notification-list', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it.each(states)(
      'reports no violations and never scrolls sideways at 375 px in the %s state, popover open',
      async (state) => {
        await page.viewport(375, 800)
        await mountDemo('notification-list', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        await userEvent.click(page.getByRole('button', { name: /^Notifications/ }).element())
        await fade()
        const panel = page.getByRole('dialog').element()
        await expectNoAxeViolations(panel)
        expect(box(panel).right).toBeLessThanOrEqual(window.innerWidth)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })
})
