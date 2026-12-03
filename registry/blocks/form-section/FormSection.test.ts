import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, nextTick } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { FormSection } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const fields = () => [1, 2].map((at) => h('div', { 'data-testid': `field-${at}` }, `Field ${at}`))
const footer = () => h('button', { type: 'button' }, 'Save workspace')

function renderSection(props: Record<string, unknown> = {}, withFooter = true) {
  render(() =>
    h(
      FormSection,
      {
        title: 'Workspace',
        description: 'Shown on invoices and in emails to customers.',
        ...props,
      },
      withFooter ? { default: fields, footer } : { default: fields },
    ),
  )
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="form-section"]')!
const heading = () => root().querySelector<HTMLElement>('[data-slot="form-section-title"]')!
const description = () =>
  root().querySelector<HTMLElement>('[data-slot="form-section-description"]')
const field = (at: number) => root().querySelector<HTMLElement>(`[data-testid="field-${at}"]`)!
const footerPart = () => root().querySelector<HTMLElement>('[data-slot="form-section-footer"]')

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('FormSection', () => {
  describe('content', () => {
    it('is a group named by its title, an h2 by default', async () => {
      renderSection()
      await settle()
      expect(page.getByRole('group', { name: 'Workspace' }).element()).toBe(root())
      expect(heading().tagName).toBe('H2')
      expect(page.getByRole('heading', { level: 2, name: 'Workspace' }).element()).toBe(heading())
    })

    it('sets the heading level by headingLevel', async () => {
      renderSection({ headingLevel: 3 })
      await settle()
      expect(heading().tagName).toBe('H3')
    })

    it('is described by its description, shown under the title', async () => {
      renderSection()
      await settle()
      expect(description()!.textContent!.trim()).toBe(
        'Shown on invoices and in emails to customers.',
      )
      expect(root().getAttribute('aria-describedby')).toBe(description()!.id)
      expect(box(description()!).top).toBeGreaterThanOrEqual(box(heading()).bottom - 0.5)
    })

    it('joins a caller’s aria-labelledby and aria-describedby with its own', async () => {
      renderSection({ 'aria-labelledby': 'caller-label', 'aria-describedby': 'caller-help' })
      await settle()
      expect(root().getAttribute('aria-labelledby')!.split(' ')).toEqual([
        'caller-label',
        heading().id,
      ])
      expect(root().getAttribute('aria-describedby')!.split(' ')).toEqual([
        'caller-help',
        description()!.id,
      ])
    })

    it('renders no description or aria-describedby when none is given', async () => {
      renderSection({ description: undefined })
      await settle()
      expect(description()).toBeNull()
      expect(root().hasAttribute('aria-describedby')).toBe(false)
    })
  })

  describe('layout', () => {
    it('stacks the fields in one column, gap-lg apart, below the header', async () => {
      renderSection()
      await settle()
      const gap = length('var(--spacing-gap-lg)')
      expect(box(field(1)).top).toBeGreaterThanOrEqual(box(description()!).bottom - 0.5)
      expect(box(field(2)).left).toBeCloseTo(box(field(1)).left, 0)
      expect(box(field(2)).top - box(field(1)).bottom).toBeCloseTo(gap, 0)
    })

    it('puts the footer below the fields, on the trailing side', async () => {
      renderSection()
      await settle()
      const button = page.getByRole('button', { name: 'Save workspace' }).element()
      expect(footerPart()!.contains(button)).toBe(true)
      expect(box(button).top).toBeGreaterThanOrEqual(box(field(2)).bottom - 0.5)
      expect(box(button).right).toBeCloseTo(box(field(2)).right, 0)
    })

    it('renders no fields part when no default slot is given', async () => {
      render(() => h(FormSection, { title: 'Danger zone' }, { footer }))
      await settle()
      expect(root().querySelector('[data-slot="form-section-fields"]')).toBeNull()
      expect(footerPart()).not.toBeNull()
    })

    it('clears the demo’s saved message and errors when the demo state changes', async () => {
      await mountDemo('form-section')
      await settle()
      const status = () => document.querySelector('[data-slot="form-section"] [role="status"]')!
      const save = () => page.getByRole('button', { name: 'Save workspace' })
      const pick = (state: string) => page.getByRole('button', { name: state, exact: true })
      await save().click()
      await expect
        .poll(() => status().textContent!.trim(), { timeout: 2000 })
        .toBe('Workspace saved.')
      await pick('loading').click()
      await settle()
      expect(status().textContent!.trim()).toBe('')
      await pick('default').click()
      await settle()
      expect(status().textContent!.trim()).toBe('')

      await page.getByRole('textbox', { name: /^Name/ }).fill('')
      await save().click()
      await expect.poll(() => document.body.textContent).toContain('Enter the workspace name.')
      await pick('long').click()
      await settle()
      expect(document.body.textContent).not.toContain('Enter the workspace name.')
    })

    it('renders no footer when none is given', async () => {
      renderSection({}, false)
      await settle()
      expect(footerPart()).toBeNull()
    })

    it('passes attributes and class to the root', async () => {
      renderSection({ id: 'workspace', class: 'custom-section' })
      await settle()
      expect(root().id).toBe('workspace')
      expect(root().classList.contains('custom-section')).toBe(true)
    })
  })

  describe('long content', () => {
    const long = {
      title: 'Billing contact for the Basic Learning and Educational Computing Cooperative',
      description:
        'accounts-payable.finance-office@basic-learning-cooperative.example receives every invoice',
    }

    it('wraps a long title and description inside the card', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderSection(long)
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        for (const part of [heading(), description()!])
          expect(box(part).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'loading', 'error', 'long']) {
        await mountDemo('form-section', { state })
        await settle()
        // A record that couldn't load shows its alert in place of the sections.
        const shown = state === 'error' ? '[role="alert"]' : '[data-slot="form-section"]'
        expect(document.querySelector(shown)).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the demo footer button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('form-section')
      await settle()
      const min = length('var(--spacing-control-md)')
      const save = page.getByRole('button', { name: 'Save workspace' }).element()
      expect(box(save).height).toBeGreaterThanOrEqual(min - 0.5)
    })
  })

  describe('axe', () => {
    const states = ['default', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('form-section', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('form-section', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
