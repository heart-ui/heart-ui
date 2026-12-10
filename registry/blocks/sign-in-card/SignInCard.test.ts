import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { SignInCard } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

type Credentials = { email: string; password: string }

function renderCard(
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
) {
  render(() => h(SignInCard, props, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="sign-in-card"]')!
const email = () => page.getByLabelText(/^Email/).element() as HTMLInputElement
const password = () => page.getByLabelText(/^Password/).element() as HTMLInputElement
const submitButton = (name = 'Sign in') =>
  page.getByRole('button', { name }).element() as HTMLButtonElement
const alert = () => root().querySelector<HTMLElement>('[role="alert"]')
const messages = () =>
  [...root().querySelectorAll('[data-slot="form-message"]')].map((node) => node.textContent!.trim())

async function fill(address: string, secret: string) {
  await userEvent.fill(email(), address)
  await userEvent.fill(password(), secret)
}
async function submit() {
  await userEvent.click(submitButton())
  await settle()
}
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('SignInCard', () => {
  describe('heading', () => {
    it('shows an h1 reading Sign in that names the form', async () => {
      renderCard()
      await settle()
      const heading = root().querySelector('h1')!
      expect(heading.textContent!.trim()).toBe('Sign in')
      const form = root().querySelector('form')!
      expect(document.getElementById(form.getAttribute('aria-labelledby')!)).toBe(heading)
    })

    it('takes its level from headingLevel and its text from headingLabel', async () => {
      renderCard({ headingLevel: 2, headingLabel: 'Sign in to Acme' })
      await settle()
      expect(root().querySelector('h1')).toBeNull()
      expect(root().querySelector('h2')!.textContent!.trim()).toBe('Sign in to Acme')
    })

    it('shows the description under the heading only when given', async () => {
      renderCard({ description: 'Use your work email.' })
      await settle()
      const heading = root().querySelector('h1')!
      const description = [...root().querySelectorAll('p, div')].find(
        (node) => node.textContent!.trim() === 'Use your work email.',
      )!
      expect(box(description).top).toBeGreaterThanOrEqual(box(heading).bottom - 0.5)
      unmountAll()
      renderCard()
      await settle()
      expect(root().textContent).not.toContain('Use your work email.')
    })
  })

  describe('fields', () => {
    it('has a required Email field filled as a username', async () => {
      renderCard()
      await settle()
      expect(email().type).toBe('email')
      expect(email().autocomplete).toBe('username')
      expect(email().getAttribute('aria-required')).toBe('true')
    })

    it('has a required Password field filled as the current password', async () => {
      renderCard()
      await settle()
      expect(password().type).toBe('password')
      expect(password().autocomplete).toBe('current-password')
      expect(password().getAttribute('aria-required')).toBe('true')
    })

    it('ends in a full-width primary submit button reading submitLabel', async () => {
      renderCard({ submitLabel: 'Continue' })
      await settle()
      const button = submitButton('Continue')
      expect(button.type).toBe('submit')
      expect(button.className).toContain('bg-primary')
      expect(box(button).width).toBeCloseTo(box(root().querySelector('form')!).width, 0)
      expect(box(button).top).toBeGreaterThanOrEqual(box(password()).bottom)
    })

    it('shows the forgotPassword slot beside the Password label, and nothing without it', async () => {
      renderCard({}, { forgotPassword: () => h('a', { href: '#reset' }, 'Forgot password?') })
      await settle()
      const link = page.getByRole('link', { name: 'Forgot password?' }).element()
      expect(box(link).bottom).toBeLessThanOrEqual(box(password()).top + 0.5)
      unmountAll()
      renderCard()
      await settle()
      expect(root().querySelector('a')).toBeNull()
    })
  })

  describe('validation', () => {
    it('asks for a full email address and never calls the handler', async () => {
      let calls = 0
      renderCard({ onSubmit: () => calls++ })
      await settle()
      await fill('ada', 'secret')
      await submit()
      expect(messages()).toContain('Enter a full email address, like name@example.com.')
      expect(calls).toBe(0)
    })

    it('asks for the password and never calls the handler', async () => {
      let calls = 0
      renderCard({ onSubmit: () => calls++ })
      await settle()
      await fill('ada@example.com', '')
      await submit()
      expect(messages()).toContain('Enter your password.')
      expect(calls).toBe(0)
    })

    it('shows its own message when Enter submits a partial address, without a blur', async () => {
      let calls = 0
      renderCard({ onSubmit: () => calls++ })
      await settle()
      await userEvent.fill(password(), 'secret')
      await userEvent.fill(email(), 'ada@')
      password().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(messages()).toContain('Enter a full email address, like name@example.com.')
      expect(document.activeElement).toBe(email())
      expect(calls).toBe(0)
    })

    it('checks a long crafted email quickly', async () => {
      let calls = 0
      // One past the cap, and one under it that reaches the pattern itself.
      for (const crafted of ['@.'.repeat(1500) + ' ', 'a@' + 'a.'.repeat(120) + '@']) {
        renderCard({ email: crafted, onSubmit: () => calls++ })
        await settle()
        await userEvent.fill(password(), 'secret')
        const started = performance.now()
        submitButton().click()
        await settle()
        expect(performance.now() - started).toBeLessThan(250)
        expect(messages()).toContain('Enter a full email address, like name@example.com.')
        unmountAll()
      }
      expect(calls).toBe(0)
    })

    it('accepts a prefilled email with spaces around it and sends it trimmed', async () => {
      const calls: Credentials[] = []
      renderCard({
        email: ' ada@example.com ',
        onSubmit: (credentials: Credentials) => void calls.push({ ...credentials }),
      })
      await settle()
      await userEvent.fill(password(), 'secret')
      await submit()
      expect(messages()).toEqual([])
      expect(calls).toEqual([{ email: 'ada@example.com', password: 'secret' }])
    })

    it('takes its messages from emailInvalidLabel and passwordRequiredLabel', async () => {
      renderCard({ emailInvalidLabel: 'Bad email.', passwordRequiredLabel: 'No password.' })
      await settle()
      await submit()
      expect(messages()).toEqual(expect.arrayContaining(['Bad email.', 'No password.']))
    })
  })

  describe('submit', () => {
    it('calls the handler once with the email and password as typed', async () => {
      const calls: Credentials[] = []
      renderCard({ onSubmit: (credentials: Credentials) => void calls.push({ ...credentials }) })
      await settle()
      await fill('ada@example.com', ' s3cret pass ')
      await submit()
      expect(calls).toEqual([{ email: 'ada@example.com', password: ' s3cret pass ' }])
    })

    it('shows loading while the handler runs and ignores a second submit', async () => {
      let calls = 0
      let finish = () => {}
      renderCard({
        onSubmit: () => {
          calls++
          return new Promise<void>((resolve) => (finish = resolve))
        },
      })
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      expect(submitButton().getAttribute('aria-busy')).toBe('true')
      password().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(calls).toBe(1)
      finish()
      await settle()
      expect(submitButton().getAttribute('aria-busy')).not.toBe('true')
    })
  })

  describe('result', () => {
    it('shows a returned message in a danger alert above the fields', async () => {
      renderCard({ onSubmit: () => "That email and password don't match." })
      await settle()
      await fill('ada@example.com', 'wrong')
      await submit()
      expect(alert()!.textContent).toContain("That email and password don't match.")
      expect(alert()!.getAttribute('data-slot')).toBe('alert')
      expect(box(alert()!).bottom).toBeLessThanOrEqual(box(email()).top)
      expect(email().value).toBe('ada@example.com')
      expect(password().value).toBe('wrong')
    })

    it('shows submitErrorLabel, not the error text, when the handler rejects', async () => {
      renderCard({
        onSubmit: () => Promise.reject(new Error('ECONNRESET at signIn (api.ts:42)')),
      })
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      expect(alert()!.textContent).toContain("Couldn't sign in. Try again.")
      expect(root().textContent).not.toContain('ECONNRESET')
      expect(email().value).toBe('ada@example.com')
      expect(password().value).toBe('secret')
    })

    it('shows submitErrorLabel when the handler throws', async () => {
      renderCard({
        submitErrorLabel: 'Sign-in failed.',
        onSubmit: () => {
          throw new TypeError('x is undefined')
        },
      })
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      expect(alert()!.textContent).toContain('Sign-in failed.')
      expect(root().textContent).not.toContain('undefined')
    })

    it('shows no alert for a result that is not a non-empty string', async () => {
      for (const result of [undefined, '', { ok: true }]) {
        renderCard({ onSubmit: () => result })
        await settle()
        await fill('ada@example.com', 'secret')
        await submit()
        expect(alert()).toBeNull()
        expect(root().textContent).not.toContain('[object Object]')
        unmountAll()
      }
    })

    it('shows the message as text, not HTML', async () => {
      renderCard({ onSubmit: () => '<img src=x onerror="window.__signInXss=1">Nope' })
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      expect(alert()!.querySelector('img')).toBeNull()
      expect(alert()!.textContent).toContain('<img src=x')
    })
  })

  describe('error prop', () => {
    it('shows the error prop in the alert before any submit', async () => {
      renderCard({ error: 'That link has expired. Sign in again.' })
      await settle()
      expect(alert()!.textContent).toContain('That link has expired. Sign in again.')
    })

    it('replaces it with a submit result and clears it on the next submit', async () => {
      const results = ['Wrong password.', undefined]
      renderCard({ error: 'That link has expired.', onSubmit: () => results.shift() })
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      expect(alert()!.textContent).toContain('Wrong password.')
      expect(alert()!.textContent).not.toContain('That link has expired.')
      await submit()
      expect(alert()).toBeNull()
    })
  })

  describe('error prop, changed', () => {
    it('shows a new error from the page after a submit', async () => {
      const error = ref<string>()
      render(() =>
        h(SignInCard, {
          error: error.value,
          onSubmit: () => {
            error.value = 'Wrong password.'
          },
        }),
      )
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      expect(alert()!.textContent).toContain('Wrong password.')
    })

    it('shows the message the handler returns after the page clears error', async () => {
      const error = ref<string | undefined>('That link has expired.')
      render(() =>
        h(SignInCard, {
          error: error.value,
          onSubmit: async () => {
            error.value = undefined
            await new Promise((done) => setTimeout(done, 20))
            return 'Wrong password.'
          },
        }),
      )
      await settle()
      await fill('ada@example.com', 'secret')
      await submit()
      await wait(60)
      await settle()
      expect(alert()!.textContent).toContain('Wrong password.')
    })

    it('shows the same refusal again when the page clears error as each submit starts', async () => {
      const error = ref<string>()
      render(() =>
        h(SignInCard, {
          error: error.value,
          onSubmit: async () => {
            error.value = undefined
            await new Promise((done) => setTimeout(done, 20))
            error.value = "That email and password don't match."
          },
        }),
      )
      await settle()
      await fill('ada@example.com', 'secret')
      for (let attempt = 0; attempt < 2; attempt++) {
        await submit()
        await wait(60)
        await settle()
        expect(alert()!.textContent).toContain("That email and password don't match.")
      }
    })
  })

  describe('password', () => {
    it('keeps the password out of events and attributes', async () => {
      // Pinning the declared events means a new one, or a password model, fails here first.
      const declared = SignInCard.emits as string[] | Record<string, unknown>
      const names = Array.isArray(declared) ? declared : Object.keys(declared)
      expect(names).toEqual(['update:email'])
      const emitted: unknown[][] = []
      const listeners = Object.fromEntries(
        [...names, 'change', 'input', 'error', 'update:password', 'update:modelValue'].map(
          (name) => [
            `on${name[0]!.toUpperCase()}${name.slice(1)}`,
            (...args: unknown[]) => void emitted.push(args),
          ],
        ),
      )
      const emails: string[] = []
      renderCard({
        ...listeners,
        'onUpdate:email': (value: string) => {
          emails.push(value)
          emitted.push([value])
        },
        onSubmit: () => 'Wrong password.',
      })
      await settle()
      await fill('ada@example.com', 'hunter2-secret')
      await submit()
      expect(emitted.length).toBeGreaterThan(0)
      expect(JSON.stringify(emitted)).not.toContain('hunter2-secret')
      expect(emails.join(' ')).not.toContain('hunter2-secret')
      for (const element of root().querySelectorAll('*'))
        for (const attribute of element.attributes)
          expect(attribute.value).not.toContain('hunter2-secret')
      expect(root().textContent).not.toContain('hunter2-secret')
    })

    it('works with v-model:email, both ways', async () => {
      const address = ref('invited@example.com')
      render(() =>
        h(SignInCard, {
          email: address.value,
          'onUpdate:email': (value: string) => (address.value = value),
        }),
      )
      await settle()
      expect(email().value).toBe('invited@example.com')
      await userEvent.fill(email(), 'ada@example.com')
      expect(address.value).toBe('ada@example.com')
    })
  })

  describe('attributes', () => {
    it('passes attributes to the root and merges class last', async () => {
      renderCard({ id: 'sign-in', class: 'shadow-none' })
      await settle()
      expect(root().id).toBe('sign-in')
      expect(root().classList.contains('shadow-none')).toBe(true)
    })
  })

  describe('long content', () => {
    const long = {
      headingLabel: 'Sign in to the Basic Learning and Educational Computing Cooperative',
      description:
        'Use the work email you were invited with: accounts-payable.finance-office@basic-learning-cooperative.example.',
      error:
        'accounts-payable.finance-office@basic-learning-cooperative.example has no account in this workspace yet.',
      email: 'ada.lovelace-byron@basic-learning-and-educational-computing.example.org',
    }

    it('wraps a long heading, description, email and alert inside the card', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderCard(long)
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        for (const shown of [root().querySelector('h1')!, alert()!])
          expect(box(shown).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(box(email()).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'error', 'long']) {
        await mountDemo('sign-in-card', { state })
        await settle()
        expect(root()).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the fields and button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('sign-in-card')
      await settle()
      const min = length('var(--spacing-control-md)') - 0.5
      // A field's tap target is its box, which holds the bare input inside its border.
      const field = (input: HTMLElement) => input.closest('[data-slot="input"]')!
      for (const control of [field(email()), field(password()), submitButton()])
        expect(box(control).height).toBeGreaterThanOrEqual(min)
    })

    it('shows the demo error state with its alert, and the demo handler rejecting one address', async () => {
      await mountDemo('sign-in-card', { state: 'error' })
      await settle()
      expect(alert()).toBeTruthy()
      unmountAll()
      await mountDemo('sign-in-card')
      await settle()
      await fill('locked@example.com', 'secret')
      await submit()
      await wait(800)
      await settle()
      expect(alert()).toBeTruthy()
    })
  })

  describe('axe', () => {
    const states = ['default', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('sign-in-card', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('sign-in-card', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
