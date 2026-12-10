import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ProfileSummary, type ProfileSummaryField, type ProfileSummaryPerson } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}
const pause = () => new Promise((resolve) => setTimeout(resolve, 100))

const person: ProfileSummaryPerson = { name: 'Ada Lovelace', subtitle: 'Head of Finance' }
const fields: ProfileSummaryField[] = [
  { id: 'email', label: 'Email', value: 'ada@northwind.example' },
  { id: 'phone', label: 'Phone', value: '+44 20 7946 0958' },
  { id: 'location', label: 'Location', value: 'London' },
  { id: 'time', label: 'Local time', value: '14:20' },
]

function renderCard(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  render(() => h(ProfileSummary, { person, fields, ...props }, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="profile-summary"]')!
const avatar = () => root().querySelector<HTMLElement>('[data-slot="avatar"]')!
const terms = () => [...root().querySelectorAll('dt')].map((node) => node.textContent!.trim())
const details = () => [...root().querySelectorAll('dd')].map((node) => node.textContent!.trim())
const status = () => root().querySelector<HTMLElement>('[role="status"]')!
const columnsOf = () =>
  new Set([...root().querySelectorAll('dt')].map((term) => Math.round(box(term).left))).size

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('ProfileSummary', () => {
  describe('header', () => {
    it('shows the name as an h2 with the subtitle under it', async () => {
      renderCard()
      await settle()
      const heading = root().querySelector('h2')!
      expect(heading.textContent!.trim()).toBe('Ada Lovelace')
      const subtitle = [...root().querySelectorAll('p, div')].find(
        (node) => node.textContent!.trim() === 'Head of Finance',
      )!
      expect(box(subtitle).top).toBeGreaterThanOrEqual(box(heading).bottom - 0.5)
    })

    it('takes its level from headingLevel, and shows no subtitle without one', async () => {
      renderCard({ headingLevel: 3, person: { name: 'Ada Lovelace' } })
      await settle()
      expect(root().querySelector('h2')).toBeNull()
      expect(root().querySelector('h3')!.textContent!.trim()).toBe('Ada Lovelace')
      expect(root().textContent).not.toContain('Head of Finance')
    })
  })

  describe('avatar', () => {
    it('shows initials from the first and last words, leaving out a bracketed note', async () => {
      renderCard({ person: { name: 'Ada King Lovelace (she/her)' } })
      await settle()
      expect(avatar().textContent!.trim()).toBe('AL')
      expect(avatar().closest('[aria-hidden="true"]')).toBeTruthy()
    })

    it('takes initials from the person, and shows nothing odd for a name with no letters', async () => {
      renderCard({ person: { name: 'Ada Lovelace', initials: 'AK' } })
      await settle()
      expect(avatar().textContent!.trim()).toBe('AK')
      unmountAll()
      renderCard({ person: { name: '—' } })
      await settle()
      expect(avatar().textContent!.trim()).toBe('')
    })

    it('shows the picture when avatarUrl loads', async () => {
      const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
      renderCard({ person: { ...person, avatarUrl: pixel } })
      await settle()
      await pause()
      const image = root().querySelector<HTMLImageElement>('[data-slot="avatar-image"]')!
      expect(image.getAttribute('src')).toBe(pixel)
      expect(image.getAttribute('alt')).toBe('')
    })
  })

  describe('fields', () => {
    it('shows each field in order as a term and its description', async () => {
      renderCard()
      await settle()
      expect(terms()).toEqual(['Email', 'Phone', 'Location', 'Local time'])
      expect(details()).toEqual(['ada@northwind.example', '+44 20 7946 0958', 'London', '14:20'])
    })

    it('renders a value through the value slot', async () => {
      renderCard(
        {},
        {
          value: ({ field }: { field: ProfileSummaryField }) =>
            field.id === 'email'
              ? h('a', { href: `mailto:${field.value}` }, field.value)
              : field.value,
        },
      )
      await settle()
      const link = page.getByRole('link', { name: 'ada@northwind.example' }).element()
      expect(link.closest('dd')).toBeTruthy()
      expect(details()[1]).toBe('+44 20 7946 0958')
    })

    it('shows the name, subtitle, labels and values as text, not HTML', async () => {
      const markup = '<img src=x onerror="1">'
      renderCard({
        person: { name: `${markup}Ada`, subtitle: `${markup}Finance`, initials: 'AL' },
        fields: [{ id: 'x', label: `${markup}Note`, value: `${markup}Hi` }],
      })
      await settle()
      expect(root().querySelectorAll('img')).toHaveLength(0)
      expect(root().querySelector('h2')!.textContent).toContain('<img src=x')
      expect(root().textContent).toContain(`${markup}Finance`)
      expect(terms()[0]).toContain('<img src=x')
      expect(details()[0]).toContain('<img src=x')
    })

    it('shows no heading or avatar without a person', async () => {
      renderCard({ person: undefined })
      await settle()
      expect(root().querySelector('h1, h2, h3, h4, h5, h6')).toBeNull()
      expect(root().querySelector('[data-slot="avatar"]')).toBeNull()
      expect(terms()).toEqual(['Email', 'Phone', 'Location', 'Local time'])
    })

    it('renders the actions slot beside the name, and nothing without it', async () => {
      renderCard({}, { actions: () => h('button', { type: 'button' }, 'Edit') })
      await settle()
      const edit = page.getByRole('button', { name: 'Edit' }).element()
      const heading = root().querySelector('h2')!
      expect(box(edit).left).toBeGreaterThan(box(heading).left)
      expect(box(edit).top).toBeLessThan(box(root().querySelector('dl')!).top)
      unmountAll()
      renderCard()
      await settle()
      expect(root().querySelector('button')).toBeNull()
    })
  })

  describe('columns', () => {
    it('keeps its content width in a parent sized by its content', async () => {
      render(() =>
        h('div', { class: 'flex items-start gap-gap-md' }, [
          h(ProfileSummary, { person, fields }),
          h('p', 'Beside'),
        ]),
      )
      await settle()
      for (const shown of root().querySelectorAll('h2, dt, dd'))
        expect(box(shown).right).toBeLessThanOrEqual(box(root()).right + 0.5)
      expect(box(root()).width).toBeGreaterThan(box(root().querySelector('h2')!).width)
    })

    it('follows the card width, not the window', async () => {
      for (const [width, expected] of [
        ['w-xs', 1],
        ['w-md', 2],
        ['w-4xl', 4],
      ] as const) {
        render(() => h('div', { class: width }, h(ProfileSummary, { person, fields })))
        await settle()
        expect(columnsOf()).toBe(expected)
        unmountAll()
      }
    })
  })

  describe('empty', () => {
    it('shows emptyLabel under the header with no fields, and keeps the actions', async () => {
      renderCard({ fields: [] }, { actions: () => h('button', { type: 'button' }, 'Add details') })
      await settle()
      expect(root().textContent).toContain('No details yet.')
      expect(root().querySelector('dl')).toBeNull()
      expect(page.getByRole('button', { name: 'Add details' }).element()).toBeTruthy()
      unmountAll()
      renderCard({ fields: [], emptyLabel: 'Nothing here.' })
      await settle()
      expect(root().textContent).toContain('Nothing here.')
    })
  })

  describe('loading', () => {
    it('is as tall as the loaded card, with and without actions, in summary and aside', async () => {
      const actions = () => h('button', { type: 'button', class: 'h-control-md' }, 'Edit contact')
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        for (const wrapper of ['w-full', 'w-xs'])
          for (const slots of [{}, { actions }]) {
            const heights: number[] = []
            for (const loading of [true, false]) {
              render(() =>
                h('div', { class: wrapper }, h(ProfileSummary, { person, fields, loading }, slots)),
              )
              await settle()
              heights.push(box(root()).height)
              unmountAll()
            }
            expect(heights[0]).toBeCloseTo(heights[1]!, 0)
          }
      }
    })

    it('shows a hidden skeleton with a round avatar and a pair per field, or four', async () => {
      renderCard({ loading: true, fields: fields.slice(0, 2) })
      await settle()
      const skeleton = root().querySelector('[data-slot="profile-summary-skeleton"]')!
      expect(skeleton.getAttribute('aria-hidden')).toBe('true')
      expect(skeleton.querySelectorAll('[data-slot="skeleton"].rounded-full')).toHaveLength(1)
      expect(
        skeleton.querySelectorAll('[data-slot="profile-summary-skeleton-field"]'),
      ).toHaveLength(2)
      expect(root().textContent).not.toContain('Ada Lovelace')
      expect(root().querySelector('dl')).toBeNull()
      unmountAll()
      renderCard({ loading: true, fields: [], person: undefined })
      await settle()
      expect(root().querySelectorAll('[data-slot="profile-summary-skeleton-field"]')).toHaveLength(
        4,
      )
    })

    it('fills the loading status after mounting, and renames it by prop', async () => {
      renderCard({ loading: true, loadingLabel: 'Fetching' })
      expect(status().textContent!.trim()).toBe('')
      await settle()
      await pause()
      expect(status().textContent!.trim()).toBe('Fetching')
      expect(status().closest('[aria-busy="true"]')).toBeNull()
      unmountAll()
      renderCard({ loading: true })
      await settle()
      await pause()
      expect(status().textContent!.trim()).toBe('Loading profile')
    })
  })

  describe('error', () => {
    it('shows a danger alert and a retry button that emits retry', async () => {
      const onRetry = vi.fn()
      renderCard({ error: true, onRetry })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain("Profile couldn't load")
      expect(root().querySelector('dl')).toBeNull()
      await userEvent.click(page.getByRole('button', { name: 'Try again' }).element())
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('renames the error and retry by prop', async () => {
      renderCard({ error: true, errorLabel: 'Kaputt', retryLabel: 'Nochmal' })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain('Kaputt')
      expect(page.getByRole('button', { name: 'Nochmal' }).element()).toBeTruthy()
    })

    it('moves focus to the card when retry removes the button, until focus leaves', async () => {
      const failed = ref(true)
      render(() =>
        h('div', [
          h(ProfileSummary, {
            person,
            fields,
            error: failed.value,
            loading: !failed.value,
            onRetry: () => (failed.value = false),
          }),
          h('button', 'After'),
        ]),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(root())
      expect(root().matches(':focus-visible')).toBe(true)
      await userEvent.keyboard('{Tab}')
      await settle()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'After' }).element())
      expect(root().hasAttribute('tabindex')).toBe(false)
    })
  })

  describe('attributes', () => {
    it('passes attributes to the root and merges class last', async () => {
      renderCard({ id: 'contact', class: 'shadow-none' })
      await settle()
      expect(root().id).toBe('contact')
      expect(root().classList.contains('shadow-none')).toBe(true)
    })
  })

  describe('long content', () => {
    const long = {
      person: {
        name: 'Ada Augusta King, Countess of Lovelace-Byron-Somerville-Montgomery',
        subtitle:
          'Head of Finance, Accounts Payable and Receivable, Basic Learning and Educational Computing Cooperative',
      },
      fields: [
        {
          id: 'email',
          label: 'Email address for invoices and statements',
          value:
            'accounts-payable.finance-office@basic-learning-and-educational-computing.example.org',
        },
        ...fields.slice(1),
      ],
    }

    it('wraps a long name, subtitle, label and value inside the card', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        for (const wrapper of ['w-full', 'w-xs']) {
          render(() => h('div', { class: wrapper }, h(ProfileSummary, long)))
          await settle()
          expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
          for (const shown of root().querySelectorAll('h2, dt, dd'))
            expect(box(shown).right).toBeLessThanOrEqual(box(root()).right + 0.5)
          expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
          unmountAll()
        }
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('profile-summary', { state })
        await settle()
        expect(root()).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the demo actions at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('profile-summary')
      await settle()
      const min = length('var(--spacing-control-md)') - 0.5
      const actions = [...root().querySelectorAll<HTMLElement>('button, a')]
      expect(actions.length).toBeGreaterThan(0)
      for (const action of actions) expect(box(action).height).toBeGreaterThanOrEqual(min)
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('profile-summary', { mode, state })
          await settle()
          await pause()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('profile-summary', { state })
        await settle()
        await pause()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
