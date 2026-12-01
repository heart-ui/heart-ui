import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { mountDemo, unmountAll } from '../../../apps/playground-vite/test/harness'

afterEach(() => unmountAll())

const status = () => document.querySelector('[data-slot="page-header"] [role="status"]')!

describe('PageHeader demo', () => {
  it('announces the label of the action chosen in the long state', async () => {
    await mountDemo('page-header', { state: 'long' })
    await page.getByRole('button', { name: 'Create a new order' }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('You chose “Create a new order”.')
  })

  it('clears the chosen action when the demo state changes', async () => {
    await mountDemo('page-header', { state: 'long' })
    await page.getByRole('button', { name: 'Create a new order' }).click()
    await expect.poll(() => status().textContent!.trim()).not.toBe('')
    await page.getByRole('button', { name: 'default', exact: true }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('')
    await page.getByRole('button', { name: 'long', exact: true }).click()
    await expect.poll(() => status().textContent!.trim()).toBe('')
  })

  it("shows each customer's own status", async () => {
    await mountDemo('page-header', { state: 'long' })
    expect(page.getByText(/^trial$/i).element()).toBeTruthy()
    unmountAll()
    await mountDemo('page-header')
    expect(page.getByText(/^active$/i).element()).toBeTruthy()
  })
})
