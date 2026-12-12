import { afterEach, describe, expect, inject, it } from 'vitest'
import { demoStatesOf, demos } from '../../gallery-rules'
import { expectNoAxeViolations, mountDemo, unmountAll } from './harness'

afterEach(unmountAll)

const only = inject('item')
// Blocks and layouts are checked in every state they render, not just the one open on load.
const cases = [...demos.keys()]
  .filter((name) => !only || name === only)
  // The default state keeps the plain title that the seeded-regression harness matches.
  .flatMap((name) =>
    demoStatesOf(name).map(
      (state) => [state === 'default' ? name : `${name} in state ${state}`, name, state] as const,
    ),
  )

declare module 'vitest' {
  export interface ProvidedContext {
    item: string
  }
}

describe.each(['light', 'dark'] as const)('every demo in %s mode', (mode) => {
  it.each(cases)('%s has no axe violations', async (_, name, state) => {
    await mountDemo(name, { mode, state })
    // The whole body, so content a demo teleports out of its root (portals) is checked too.
    await expectNoAxeViolations(document.body)
  })
})

describe('page landmark', () => {
  // A layout renders the page's main, so the wrapper must not add one around a demo that uses it.
  it.each([...demos.keys()].filter((name) => !only || name === only))(
    '%s renders exactly one main',
    async (name) => {
      await mountDemo(name, {})
      expect(document.querySelectorAll('main')).toHaveLength(1)
    },
  )
})
