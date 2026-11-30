import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { mountDemo, unmountAll } from '../../../apps/playground-vite/test/harness'

afterEach(() => unmountAll())

const status = () => document.querySelector('[role="status"]')!

describe('Auth demo', () => {
  it('shows "Signed in." only in the state that was submitted', async () => {
    await mountDemo('auth')
    await page.getByLabelText(/Email/).fill('ada@example.com')
    await page.getByLabelText(/Password/).fill('correct horse')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('Signed in.')
    await page.getByRole('button', { name: 'error' }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('')
  })

  it('keeps the rejection, not "Signed in.", after a submit in the error state', async () => {
    await mountDemo('auth', { state: 'error' })
    await page.getByLabelText(/Password/).fill('correct horse')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await new Promise((done) => setTimeout(done, 800))
    expect(status().textContent!.trim()).toBe('')
    expect(document.querySelector('[role="alert"], [data-slot="alert"]')).not.toBeNull()
  })

  it('clears "Signed in." when a later submit fails', async () => {
    await mountDemo('auth')
    await page.getByLabelText(/Email/).fill('ada@example.com')
    await page.getByLabelText(/Password/).fill('correct horse')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('Signed in.')
    await page.getByLabelText(/Email/).fill('')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('')
  })

  it('drops field errors when the demo moves to another state', async () => {
    await mountDemo('auth')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect.poll(() => document.querySelectorAll('[aria-invalid="true"]').length).toBe(2)
    await page.getByRole('button', { name: 'long' }).click()
    await expect.poll(() => document.querySelectorAll('[aria-invalid="true"]').length).toBe(0)
  })

  it('keeps the status region rendered before any message, so it is announced', async () => {
    await mountDemo('auth')
    expect(getComputedStyle(status()).display).not.toBe('none')
  })

  it('makes every link at least control-md tall at 375 px', async () => {
    await page.viewport(375, 800)
    await mountDemo('auth')
    const probe = document.createElement('div')
    probe.style.height = 'var(--h-control-md)'
    document.body.append(probe)
    const target = probe.getBoundingClientRect().height
    probe.remove()
    const links = [...document.querySelectorAll('a')]
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.getBoundingClientRect().height, link.textContent!).toBeGreaterThanOrEqual(
        target - 0.5,
      )
    }
  })
})
