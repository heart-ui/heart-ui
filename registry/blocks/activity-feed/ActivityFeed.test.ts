import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ActivityFeed, type ActivityFeedEvent } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 100))

const events: ActivityFeedEvent[] = [
  {
    id: 'evt_3',
    summary: 'Commented on the quarterly report',
    actor: 'Grace Hopper',
    description: 'Numbers look right to me.',
    time: '5 min ago',
    datetime: '2026-12-03T09:12:00Z',
  },
  { id: 'evt_2', summary: 'Upgraded to the team plan', actor: 'Ada Lovelace', time: 'Mar 3' },
  { id: 'evt_1', summary: 'Signed up for a free plan', time: 'Feb 27' },
]

const slots = { emptyActions: () => h('button', 'Invite to the workspace') }

function renderFeed(props: Record<string, unknown> = {}) {
  render(() => h(ActivityFeed, { events, ...props }, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="activity-feed"]')!
const heading = () => root().querySelector<HTMLElement>('[data-slot="activity-feed-title"]')!
const list = () => root().querySelector<HTMLElement>('[data-slot="activity-feed-list"]')
const status = () => root().querySelector<HTMLElement>('[data-slot="activity-feed-loading"]')!
const skeleton = () => root().querySelector<HTMLElement>('[data-slot="activity-feed-skeleton"]')
const entries = () => [...root().querySelectorAll<HTMLElement>('[data-slot="activity-feed-event"]')]

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

function retryRemovesButton(extra: Record<string, unknown> = {}) {
  const failed = ref(true)
  render(() =>
    h('div', [
      h(
        ActivityFeed,
        { events, error: failed.value, onRetry: () => (failed.value = false), ...extra },
        slots,
      ),
      h('button', 'After'),
    ]),
  )
  return failed
}

async function retryByKeyboard() {
  await settle()
  ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
  await userEvent.keyboard('{Enter}')
  await settle()
}

describe('ActivityFeed', () => {
  describe('content', () => {
    it('is a region named by its title, an h2 "Activity" by default', async () => {
      renderFeed()
      await settle()
      expect(page.getByRole('region', { name: 'Activity' }).element()).toBe(root())
      expect(heading().tagName).toBe('H2')
      expect(page.getByRole('heading', { level: 2, name: 'Activity' }).element()).toBe(heading())
    })

    it('sets the heading level by headingLevel and the title by headingLabel', async () => {
      renderFeed({ headingLevel: 3, headingLabel: 'Customer activity' })
      await settle()
      expect(heading().tagName).toBe('H3')
      expect(page.getByRole('region', { name: 'Customer activity' }).element()).toBe(root())
    })

    it('lists the events in an ordered list named by the title, in the order given', async () => {
      renderFeed()
      await settle()
      expect(list()!.tagName).toBe('OL')
      expect(page.getByRole('list', { name: 'Activity' }).element()).toBe(list())
      expect(entries().map((entry) => entry.tagName)).toEqual(['LI', 'LI', 'LI'])
      expect(entries().map((entry) => entry.textContent)).toEqual([
        expect.stringContaining('Commented on the quarterly report'),
        expect.stringContaining('Upgraded to the team plan'),
        expect.stringContaining('Signed up for a free plan'),
      ])
    })

    it('shows each event’s summary, actor, description and time', async () => {
      renderFeed()
      await settle()
      const [first, second, third] = entries()
      for (const text of [
        'Commented on the quarterly report',
        'Grace Hopper',
        'Numbers look right to me.',
        '5 min ago',
      ])
        expect(first!.textContent).toContain(text)
      expect(second!.textContent).toContain('Ada Lovelace')
      expect(third!.querySelector('[data-slot="activity-feed-actor"]')).toBeNull()
      expect(third!.querySelector('[data-slot="activity-feed-description"]')).toBeNull()
    })

    it('shows the time as a <time> only when a datetime is given', async () => {
      renderFeed()
      await settle()
      const [first, second] = entries()
      const time = first!.querySelector('[data-slot="activity-feed-time"]')!
      expect(time.tagName).toBe('TIME')
      expect(time.getAttribute('datetime')).toBe('2026-12-03T09:12:00Z')
      expect(time.textContent!.trim()).toBe('5 min ago')
      const plain = second!.querySelector('[data-slot="activity-feed-time"]')!
      expect(plain.tagName).not.toBe('TIME')
      expect(plain.textContent!.trim()).toBe('Mar 3')
    })

    it('renders an empty datetime as a plain time with no datetime attribute', async () => {
      renderFeed({ events: [{ id: 'a', summary: 'Signed in', time: 'Now', datetime: '' }] })
      await settle()
      const time = entries()[0]!.querySelector('[data-slot="activity-feed-time"]')!
      expect(time.tagName).not.toBe('TIME')
      expect(time.hasAttribute('datetime')).toBe(false)
    })

    it('joins the markers with a line as far from the next marker as from its own', async () => {
      renderFeed()
      await settle()
      const [first, second] = entries()
      const dot = (entry: HTMLElement) =>
        box(entry.querySelector('[data-slot="activity-feed-marker"] > span')!)
      const line = box(
        first!.querySelector('[data-slot="activity-feed-marker"] > [data-slot="separator"]')!,
      )
      const above = line.top - dot(first!).bottom
      const below = dot(second!).top - line.bottom
      expect(above).toBeGreaterThan(0)
      expect(Math.abs(below - above)).toBeLessThanOrEqual(0.5)
      expect(
        entries().at(-1)!.querySelector('[data-slot="separator"]')!.getClientRects(),
      ).toHaveLength(0)
    })

    it('hides the timeline marker and line from screen readers', async () => {
      renderFeed()
      await settle()
      const marker = entries()[0]!.querySelector('[data-slot="activity-feed-marker"]')!
      expect(marker.closest('[aria-hidden="true"]')).not.toBeNull()
    })
  })

  describe('loading', () => {
    it('replaces the list with three hidden entry-shaped rows and keeps the title', async () => {
      renderFeed({ loading: true })
      await settle()
      expect(list()).toBeNull()
      expect(skeleton()).not.toBeNull()
      expect(skeleton()!.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(skeleton()!.querySelectorAll(':scope > li')).toHaveLength(3)
      expect(skeleton()!.querySelector('[data-slot="skeleton"]')).not.toBeNull()
      expect(heading().textContent!.trim()).toBe('Activity')
    })

    it('fills the loading status after a painted frame, and renames it by prop', async () => {
      renderFeed({ loading: true, loadingLabel: 'Fetching' })
      expect(status().getAttribute('role')).toBe('status')
      expect(status().textContent!.trim()).toBe('')
      await nextTick()
      await new Promise((done) => requestAnimationFrame(done))
      expect(status().textContent!.trim()).toBe('')
      await pause()
      expect(status().textContent!.trim()).toBe('Fetching')
      unmountAll()
      renderFeed({ loading: true })
      await settle()
      await pause()
      expect(status().textContent!.trim()).toBe('Loading activity')
    })

    it('keeps the loading status mounted, so a reload is announced', async () => {
      const loading = ref(false)
      render(() => h(ActivityFeed, { events, loading: loading.value }, slots))
      await settle()
      await pause()
      const first = status()
      expect(first.textContent!.trim()).toBe('')
      loading.value = true
      await settle()
      expect(status()).toBe(first)
      expect(first.textContent!.trim()).toBe('Loading activity')
    })

    it('puts no busy element anywhere', async () => {
      renderFeed({ loading: true })
      await settle()
      expect(document.querySelector('[aria-busy]')).toBeNull()
    })

    it('shows loading over an error or empty state', async () => {
      renderFeed({ loading: true, error: true, events: [] })
      await settle()
      expect(skeleton()).not.toBeNull()
      expect(page.getByRole('alert').query()).toBeNull()
      expect(root().querySelector('[data-slot="empty-state"]')).toBeNull()
    })
  })

  describe('empty', () => {
    it('replaces the list with an empty state holding the next action', async () => {
      renderFeed({ events: [] })
      await settle()
      expect(list()).toBeNull()
      const empty = root().querySelector('[data-slot="empty-state"]')!
      expect(empty.textContent).toContain('No activity yet')
      expect(
        empty.contains(page.getByRole('button', { name: 'Invite to the workspace' }).element()),
      ).toBe(true)
    })

    it('is empty when no events are given, and renames it by emptyLabel', async () => {
      render(() => h(ActivityFeed, { emptyLabel: 'Nothing happened yet' }))
      await settle()
      expect(root().querySelector('[data-slot="empty-state"]')!.textContent).toContain(
        'Nothing happened yet',
      )
    })
  })

  describe('error', () => {
    it('shows a danger alert and a retry button that emits retry, over the empty state', async () => {
      const onRetry = vi.fn()
      renderFeed({ error: true, events: [], onRetry })
      await settle()
      // Only the danger variant of alert has the alert role.
      expect(page.getByRole('alert').element().textContent).toContain("Activity couldn't load")
      expect(list()).toBeNull()
      expect(root().querySelector('[data-slot="empty-state"]')).toBeNull()
      await userEvent.click(page.getByRole('button', { name: 'Try again' }).element())
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('renames the error and retry by prop', async () => {
      renderFeed({ error: true, errorLabel: 'Kaputt', retryLabel: 'Nochmal' })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain('Kaputt')
      expect(page.getByRole('button', { name: 'Nochmal' }).element()).toBeTruthy()
    })

    it('moves focus to the title with a ring when retry removes the button', async () => {
      retryRemovesButton()
      await retryByKeyboard()
      expect(document.activeElement).toBe(heading())
      expect(heading().matches(':focus-visible')).toBe(true)
      expect(getComputedStyle(heading()).boxShadow).not.toBe('none')
    })

    it('moves focus to the title when retry turns loading on', async () => {
      const loading = ref(false)
      render(() =>
        h(
          ActivityFeed,
          {
            events,
            error: !loading.value,
            loading: loading.value,
            onRetry: () => (loading.value = true),
          },
          slots,
        ),
      )
      await retryByKeyboard()
      expect(document.activeElement).toBe(heading())
    })

    it('stops the title being focusable once focus leaves it', async () => {
      retryRemovesButton()
      await retryByKeyboard()
      expect(document.activeElement).toBe(heading())
      await userEvent.keyboard('{Tab}')
      await settle()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'After' }).element())
      expect(heading().hasAttribute('tabindex')).toBe(false)
    })

    it('stays focusable while focus leaves only the window', async () => {
      retryRemovesButton()
      await retryByKeyboard()
      expect(document.activeElement).toBe(heading())
      heading().dispatchEvent(new FocusEvent('blur', { relatedTarget: null }))
      heading().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      await settle()
      await pause()
      expect(document.activeElement).toBe(heading())
      expect(heading().getAttribute('tabindex')).toBe('-1')
    })

    it('throws nothing when the feed unmounts just after focus leaves the window', async () => {
      const shown = ref(true)
      const failed = ref(true)
      render(() =>
        shown.value
          ? h(
              ActivityFeed,
              { events, error: failed.value, onRetry: () => (failed.value = false) },
              slots,
            )
          : h('p', 'Gone'),
      )
      await retryByKeyboard()
      const errors: unknown[] = []
      const onError = (event: ErrorEvent) => {
        errors.push(event.error)
        event.preventDefault()
      }
      window.addEventListener('error', onError)
      heading().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      shown.value = false
      await settle()
      await pause()
      window.removeEventListener('error', onError)
      expect(errors).toEqual([])
    })

    it('moves no focus when the error clears while focus is elsewhere', async () => {
      const failed = retryRemovesButton()
      await settle()
      const after = page.getByRole('button', { name: 'After' }).element() as HTMLElement
      after.focus()
      failed.value = false
      await settle()
      expect(document.activeElement).toBe(after)
      expect(heading().hasAttribute('tabindex')).toBe(false)
    })
  })

  describe('long content', () => {
    const long: ActivityFeedEvent[] = [
      {
        id: 'evt_long',
        summary:
          'Paid invoice INV-000000042-SECOND-REMINDER-FOR-THE-NORTHERN-DISTRICTS-COOPERATIVE by bank transfer',
        actor: 'Mary Kenneth Keller of the Basic Learning and Educational Computing Cooperative',
        description: 'accounts-payable.finance-office@basic-learning-cooperative.example',
        time: 'Yesterday at 11:45 PM',
        datetime: '2026-12-02T23:45:00Z',
      },
      ...events,
    ]

    it('wraps long summaries, names and descriptions inside the card', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        render(() => h(ActivityFeed, { events: long }))
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        for (const part of entries()[0]!.querySelectorAll('[data-slot^="activity-feed-"]'))
          expect(box(part).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the retry button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderFeed({ error: true })
      await settle()
      const min = length('var(--spacing-control-md)')
      expect(
        box(page.getByRole('button', { name: 'Try again' }).element()).height,
      ).toBeGreaterThanOrEqual(min - 0.5)
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('activity-feed', { state })
        await settle()
        expect(root()).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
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
          await mountDemo('activity-feed', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('activity-feed', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
