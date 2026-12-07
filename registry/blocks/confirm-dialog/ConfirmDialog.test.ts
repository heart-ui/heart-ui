import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  focused,
  mountDemo,
  press,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConfirmDialog } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  // Styles are final, for axe's contrast and for positions, once enter animations end; a
  // loading spinner never does.
  const ending = document
    .getAnimations()
    .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
  await Promise.all(ending.map((animation) => animation.finished))
}

/** Waits until the dialog has played its exit animation and left the page. */
async function closed() {
  await expect.poll(() => document.querySelector('[role="alertdialog"]')).toBeNull()
  await settle()
}

type Confirm = () => void | string | Promise<void | string>

/** Mounts one dialog with a trigger, bound to a ref, recording every emit. */
function renderDialog(props: Record<string, unknown> = {}, { trigger = true, open = false } = {}) {
  const model = ref(open)
  const emitted: { open: boolean[]; close: number } = { open: [], close: 0 }
  render(() =>
    h(
      ConfirmDialog,
      {
        title: 'Delete Website redesign?',
        description: 'This removes the project and its 12 files for everyone.',
        confirmLabel: 'Delete project',
        open: model.value,
        'onUpdate:open': (next: boolean) => {
          emitted.open.push(next)
          model.value = next
        },
        onClose: () => (emitted.close += 1),
        ...props,
      },
      trigger
        ? { trigger: () => [h(Button, { variant: 'danger' }, () => 'Delete')], _: 1 }
        : undefined,
    ),
  )
  return { model, emitted }
}

/** A confirm the test settles by hand. */
function deferredConfirm() {
  let calls = 0
  let finish: (result?: string) => void = () => {}
  let fail: () => void = () => {}
  const onConfirm: Confirm = () => {
    calls += 1
    return new Promise<void | string>((resolve, reject) => {
      finish = (result) => resolve(result)
      fail = () => reject(new Error('Network down'))
    })
  }
  return {
    calls: () => calls,
    onConfirm,
    finish: (result?: string) => finish(result),
    fail: () => fail(),
  }
}

const box = (element: Element) => element.getBoundingClientRect()
const dialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]')
const trigger = () =>
  page.getByRole('button', { name: 'Delete', exact: true }).element() as HTMLElement
const cancelButton = () =>
  page.getByRole('button', { name: 'Cancel', exact: true }).element() as HTMLElement
const confirmButton = () =>
  page.getByRole('button', { name: 'Delete project', exact: true }).element() as HTMLElement

async function open() {
  await userEvent.click(trigger())
  await settle()
}

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('ConfirmDialog', () => {
  describe('structure', () => {
    it('renders only the trigger while closed and emits nothing at mount', async () => {
      const { emitted } = renderDialog()
      await settle()
      expect(trigger()).toBeTruthy()
      expect(dialog()).toBeNull()
      expect(emitted.open).toEqual([])
      expect(emitted.close).toBe(0)
    })

    it('opens as an alert dialog named by the title and described by the description', async () => {
      renderDialog()
      await open()
      const box = dialog()!
      const title = document.getElementById(box.getAttribute('aria-labelledby')!)!
      const description = document.getElementById(box.getAttribute('aria-describedby')!)!
      expect(title.textContent).toBe('Delete Website redesign?')
      expect(description.textContent).toBe(
        'This removes the project and its 12 files for everyone.',
      )
    })

    it('has no aria-describedby without a description', async () => {
      renderDialog({ description: undefined })
      await open()
      expect(dialog()!.hasAttribute('aria-describedby')).toBe(false)
    })

    it('puts Cancel then the confirm button last, danger by default, with no corner close', async () => {
      renderDialog()
      await open()
      const buttons = [...dialog()!.querySelectorAll('button')]
      expect(buttons.map((button) => button.textContent?.trim())).toEqual([
        'Cancel',
        'Delete project',
      ])
      expect(confirmButton().className).toContain('bg-danger')
    })

    it('uses the primary variant when asked', async () => {
      renderDialog({ variant: 'primary' })
      await open()
      expect(confirmButton().className).toContain('bg-primary')
      expect(confirmButton().className).not.toContain('bg-danger')
    })

    it('uses the default labels', async () => {
      renderDialog({ confirmLabel: undefined })
      await open()
      expect(page.getByRole('button', { name: 'Confirm', exact: true }).element()).toBeTruthy()
      expect(cancelButton()).toBeTruthy()
    })

    it('passes attributes and class to the dialog box', async () => {
      renderDialog({ class: 'custom-confirm', 'data-test': 'confirm' })
      await open()
      expect(dialog()!.classList.contains('custom-confirm')).toBe(true)
      expect(dialog()!.dataset.test).toBe('confirm')
    })
  })

  describe('opening and cancelling', () => {
    it('opens from the trigger with focus on Cancel', async () => {
      const { emitted } = renderDialog()
      await open()
      expect(emitted.open).toEqual([true])
      expect(focused()).toBe(cancelButton())
    })

    it('opens from v-model with focus on Cancel', async () => {
      const { model } = renderDialog({}, { trigger: false })
      model.value = true
      await settle()
      expect(dialog()).toBeTruthy()
      expect(focused()).toBe(cancelButton())
    })

    it('closes on Cancel without confirming, returns focus to the trigger and emits close', async () => {
      const confirm = deferredConfirm()
      const { emitted } = renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(cancelButton())
      await closed()
      expect(confirm.calls()).toBe(0)
      expect(emitted.open).toEqual([true, false])
      expect(focused()).toBe(trigger())
      expect(emitted.close).toBe(1)
    })

    it('closes on Escape without confirming and returns focus to the trigger', async () => {
      const confirm = deferredConfirm()
      const { emitted } = renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await press('Escape')
      await closed()
      expect(confirm.calls()).toBe(0)
      expect(emitted.open).toEqual([true, false])
      expect(focused()).toBe(trigger())
    })

    it('stays open on a click outside', async () => {
      const { emitted } = renderDialog()
      await open()
      await userEvent.click(document.body, { position: { x: 5, y: 5 }, force: true })
      await settle()
      expect(dialog()).toBeTruthy()
      expect(emitted.open).toEqual([true])
    })
  })

  describe('confirming', () => {
    it('calls onConfirm once, shows loading, then closes and returns focus to the trigger', async () => {
      const confirm = deferredConfirm()
      const { emitted } = renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      await settle()
      expect(confirm.calls()).toBe(1)
      expect(confirmButton().getAttribute('aria-busy')).toBe('true')
      await userEvent.click(confirmButton(), { force: true })
      await settle()
      expect(confirm.calls()).toBe(1)
      confirm.finish()
      await closed()
      expect(emitted.open).toEqual([true, false])
      expect(focused()).toBe(trigger())
      expect(emitted.close).toBe(1)
    })

    it('keeps the dialog open on Cancel, Escape and a click outside while confirming', async () => {
      const confirm = deferredConfirm()
      const { emitted } = renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      await settle()
      expect(cancelButton().getAttribute('aria-disabled')).toBe('true')
      await userEvent.click(cancelButton(), { force: true })
      await press('Escape')
      await userEvent.click(document.body, { position: { x: 5, y: 5 }, force: true })
      await settle()
      expect(dialog()).toBeTruthy()
      expect(emitted.open).toEqual([true])
      confirm.finish()
      await closed()
      expect(emitted.open).toEqual([true, false])
    })

    it('closes when onConfirm resolves to a value that is not a string', async () => {
      for (const value of [{ ok: true }, true, 1]) {
        const { emitted } = renderDialog({ onConfirm: () => Promise.resolve(value) })
        await open()
        await userEvent.click(confirmButton())
        await closed()
        expect(emitted.open, JSON.stringify(value)).toEqual([true, false])
        unmountAll()
      }
    })

    it('closes at once when there is no onConfirm', async () => {
      const { emitted } = renderDialog()
      await open()
      await userEvent.click(confirmButton())
      await closed()
      expect(emitted.open).toEqual([true, false])
    })
  })

  describe('messages', () => {
    it('shows a message onConfirm returns in an alert and stays open with focus on confirm', async () => {
      const confirm = deferredConfirm()
      const { emitted } = renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      confirm.finish('The project has open invoices. Close them first.')
      await settle()
      const alert = dialog()!.querySelector('[role="alert"]')!
      expect(alert.textContent).toContain('The project has open invoices. Close them first.')
      expect(dialog()).toBeTruthy()
      expect(emitted.open).toEqual([true])
      expect(focused()).toBe(confirmButton())
      expect(confirmButton().hasAttribute('aria-busy')).toBe(false)
    })

    it('shows confirmErrorLabel when onConfirm rejects', async () => {
      const confirm = deferredConfirm()
      renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      confirm.fail()
      await settle()
      const alert = dialog()!.querySelector('[role="alert"]')!
      expect(alert.textContent).toContain("Couldn't finish. Try again.")
      expect(alert.textContent).not.toContain('Network down')
    })

    it('clears the message on the next confirm and on reopening', async () => {
      const confirm = deferredConfirm()
      renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      confirm.finish('Try that again.')
      await settle()
      await userEvent.click(confirmButton())
      await settle()
      expect(dialog()!.textContent).not.toContain('Try that again.')
      confirm.finish('Try that again.')
      await settle()
      await userEvent.click(cancelButton())
      await closed()
      await open()
      expect(dialog()!.textContent).not.toContain('Try that again.')
    })
  })

  describe('message on close', () => {
    it('keeps the message in place while the dialog plays its exit animation', async () => {
      const confirm = deferredConfirm()
      renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      confirm.finish('Try that again.')
      await settle()
      await userEvent.click(cancelButton())
      await nextTick()
      expect(dialog()?.textContent).toContain('Try that again.')
      await closed()
    })
  })

  describe('menu focus', () => {
    /** A row menu whose Delete sits in a submenu and opens the dialog through v-model. */
    function renderSubmenu() {
      const model = ref(false)
      render(() =>
        h('div', [
          h(
            DropdownMenu,
            {},
            {
              default: () => [
                h(
                  DropdownMenuTrigger,
                  { asChild: true },
                  {
                    default: () => [h(Button, { 'aria-label': 'Row actions' }, () => 'Menu')],
                    _: 1,
                  },
                ),
                h(
                  DropdownMenuContent,
                  {},
                  {
                    default: () => [
                      h(
                        DropdownMenuSub,
                        {},
                        {
                          default: () => [
                            h(DropdownMenuSubTrigger, {}, { default: () => ['More'], _: 1 }),
                            h(
                              DropdownMenuSubContent,
                              {},
                              {
                                default: () => [
                                  h(
                                    DropdownMenuItem,
                                    { onSelect: () => (model.value = true) },
                                    { default: () => ['Delete'], _: 1 },
                                  ),
                                ],
                                _: 1,
                              },
                            ),
                          ],
                          _: 1,
                        },
                      ),
                    ],
                    _: 1,
                  },
                ),
              ],
              _: 1,
            },
          ),
          h(ConfirmDialog, {
            title: 'Delete Website redesign?',
            confirmLabel: 'Delete project',
            open: model.value,
            'onUpdate:open': (next: boolean) => (model.value = next),
          }),
        ]),
      )
    }

    it('returns focus to the outer menu button when a submenu item opened it', async () => {
      renderSubmenu()
      await settle()
      const button = page.getByRole('button', { name: 'Row actions' }).element() as HTMLElement
      button.focus()
      await press('Enter')
      await settle()
      await press('ArrowDown')
      await press('ArrowRight')
      await settle()
      await press('Enter')
      await settle()
      await expect.poll(() => dialog()).toBeTruthy()
      await settle()
      await userEvent.click(cancelButton())
      await closed()
      expect(focused()).toBe(button)
    })

    /** Menus built by hand, as a caller's own markup might label them; returns the focused item. */
    function handMenus(markup: string) {
      const host = document.createElement('div')
      host.innerHTML = markup
      document.body.append(host)
      const item = host.querySelector<HTMLElement>('[role="menuitem"]')!
      item.focus()
      return { host, item }
    }

    it('opens and closes when a menu labels itself', async () => {
      const { host } = handMenus(
        '<div role="menu" id="self" aria-labelledby="self"><div role="menuitem" tabindex="-1">Delete</div></div>',
      )
      const { model } = renderDialog({}, { trigger: false })
      model.value = true
      await settle()
      await expect.poll(() => dialog()).toBeTruthy()
      await userEvent.click(cancelButton())
      await closed()
      host.remove()
    })

    it('opens and closes when two menus label each other', async () => {
      const { host } = handMenus(
        '<div role="menu" id="a" aria-labelledby="b"><div role="menu" id="b" aria-labelledby="a"><div role="menuitem" tabindex="-1">Delete</div></div></div>',
      )
      const { model } = renderDialog({}, { trigger: false })
      model.value = true
      await settle()
      await expect.poll(() => dialog()).toBeTruthy()
      await userEvent.click(cancelButton())
      await closed()
      host.remove()
    })

    it('keeps the inner menu button when the outer menu has no label', async () => {
      const { host } = handMenus(
        '<div role="menu"><button id="inner-button" type="button">Row actions</button>' +
          '<div role="menu" aria-labelledby="inner-button extra"><div role="menuitem" tabindex="-1">Delete</div></div></div>',
      )
      const { model } = renderDialog({}, { trigger: false })
      model.value = true
      await settle()
      await expect.poll(() => dialog()).toBeTruthy()
      await userEvent.click(cancelButton())
      await closed()
      expect(focused()).toBe(document.getElementById('inner-button'))
      host.remove()
    })
  })

  describe('caller close', () => {
    it('drops a confirm still running when the caller closes the dialog', async () => {
      const confirm = deferredConfirm()
      const { model } = renderDialog({ onConfirm: confirm.onConfirm })
      await open()
      await userEvent.click(confirmButton())
      await settle()
      model.value = false
      await closed()
      confirm.finish('Too late.')
      await settle()
      await open()
      expect(dialog()!.textContent).not.toContain('Too late.')
      expect(confirmButton().hasAttribute('aria-busy')).toBe(false)
      expect(cancelButton().hasAttribute('aria-disabled')).toBe(false)
    })
  })

  describe('demo focus', () => {
    async function openFromRow(project: string) {
      await userEvent.click(page.getByRole('button', { name: `Actions for ${project}` }))
      await settle()
      await userEvent.click(page.getByRole('menuitem', { name: 'Delete' }))
      await settle()
      await expect.poll(() => dialog()?.textContent ?? '').toContain(`Delete ${project}?`)
    }

    it('returns focus to the row menu after a cancel, and to another row after a delete', async () => {
      await mountDemo('confirm-dialog')
      await settle()
      // The demo opens its dialog on load; close it first.
      await userEvent.click(cancelButton())
      await closed()

      await openFromRow('Mobile app')
      await userEvent.click(cancelButton())
      await closed()
      expect(focused()).toBe(page.getByRole('button', { name: 'Actions for Mobile app' }).element())

      await openFromRow('Mobile app')
      await userEvent.click(confirmButton())
      await closed()
      await expect.poll(() => document.body.textContent).not.toContain('Mobile app')
      expect(focused()?.getAttribute('aria-label')).toMatch(/^Actions for /)
    })
  })

  describe('demo states', () => {
    it('moves focus from Retry to the first row menu when Retry had it', async () => {
      await mountDemo('confirm-dialog', { state: 'error' })
      await settle()
      const retry = page.getByRole('button', { name: 'Retry' }).element() as HTMLElement
      retry.focus()
      await press('Enter')
      await settle()
      expect(focused()?.getAttribute('aria-label')).toBe('Actions for Website redesign')
    })

    it('marks the projects area busy while it loads', async () => {
      await mountDemo('confirm-dialog', { state: 'loading' })
      await settle()
      expect(document.querySelector('[aria-busy="true"] [data-slot="skeleton"]')).toBeTruthy()
    })
  })

  describe('long content', () => {
    it('wraps a long title and description inside the dialog', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderDialog({
          title:
            'Delete Quarterly revenue reconciliation for the Basic Learning and Educational Computing Cooperative?',
          description:
            'This removes accounts-payable.finance-office@basic-learning-cooperative.example and every report shared with it, for everyone in the workspace.',
        })
        await open()
        const content = dialog()!
        expect(content.scrollWidth, `${width}`).toBeLessThanOrEqual(content.clientWidth + 1)
        expect(box(content).right, `${width}`).toBeLessThanOrEqual(window.innerWidth)
        expect(box(content).left, `${width}`).toBeGreaterThanOrEqual(0)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('confirm-dialog', { state })
        await settle()
        expect(document.documentElement.scrollWidth, state).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes Cancel and confirm at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderDialog()
      await open()
      const min = length('var(--spacing-control-md)')
      expect(box(cancelButton()).height).toBeGreaterThanOrEqual(min - 0.5)
      expect(box(confirmButton()).height).toBeGreaterThanOrEqual(min - 0.5)
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('confirm-dialog', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('confirm-dialog', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })

    it('reports no violations with the dialog closed', async () => {
      renderDialog()
      await settle()
      await expectNoAxeViolations()
    })

    it('reports no violations with the demo dialog showing a message', async () => {
      await mountDemo('confirm-dialog')
      await settle()
      await userEvent.click(cancelButton())
      await closed()
      await userEvent.click(page.getByRole('button', { name: 'Actions for Billing portal' }))
      await settle()
      await userEvent.click(page.getByRole('menuitem', { name: 'Delete' }))
      await settle()
      await userEvent.click(confirmButton())
      await expect
        .poll(() => dialog()?.querySelector('[role="alert"]')?.textContent ?? '', {
          timeout: 3000,
        })
        .toContain('open invoices')
      await expectNoAxeViolations()
    })
  })
})
