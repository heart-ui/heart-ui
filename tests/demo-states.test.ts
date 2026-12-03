// meta.demoStates: states a block's demo screen renders around the block, beyond its own states.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { statesFor } from '../apps/demo-states'
import { buildIn, item, readJson, registry, timeout } from './registry-build.helpers'

const vue = '<template><p /></template>\n'
const block = (meta: Record<string, unknown>) =>
  item({
    name: 'sample',
    type: 'registry:block',
    files: ['Sample.vue'],
    meta: {
      version: '0.1.0',
      useWhen: 'A sample screen.',
      avoidWhen: 'Never: use another.',
      data: {},
      states: ['long'],
      ...meta,
    },
  })

describe('demo states', () => {
  it("adds a block's demoStates to its states, in the usual order", () => {
    expect(statesFor('blocks', { states: ['long'], demoStates: ['error', 'loading'] })).toEqual([
      'default',
      'loading',
      'error',
      'long',
    ])
    expect(statesFor('blocks', { states: ['long'] })).toEqual(['default', 'long'])
    expect(statesFor('blocks', { states: ['long'], demoStates: 'loading' })).toEqual([
      'default',
      'long',
    ])
  })

  it('ignores demoStates on a layout, which the build rejects', () => {
    expect(statesFor('layouts', { states: ['long'], demoStates: ['loading'] })).toEqual([
      'default',
      'long',
    ])
  })

  it(
    'builds a block with demoStates and keeps them in its meta',
    () => {
      const dir = registry({
        'registry/blocks/sample/item.json': block({ demoStates: ['loading', 'error'] }),
        'registry/blocks/sample/Sample.vue': vue,
      })
      const result = buildIn(dir)
      expect(result.status, result.output).toBe(0)
      const built = readJson(join(dir, 'dist/r/sample.json'))
      expect((built.meta as { demoStates: string[] }).demoStates).toEqual(['loading', 'error'])
    },
    timeout,
  )

  it(
    'rejects demoStates outside the four states, and on a ui item',
    () => {
      let dir = registry({
        'registry/blocks/sample/item.json': block({ demoStates: ['busy'] }),
        'registry/blocks/sample/Sample.vue': vue,
      })
      let result = buildIn(dir)
      expect(result.status).toBe(1)
      expect(result.output).toMatch(/blocks\/sample.*demoStates/)
      dir = registry({
        'registry/ui/sample/item.json': item({
          meta: { version: '0.1.0', tier: 1, demoStates: ['loading'] },
        }),
        'registry/ui/sample/Sample.vue': vue,
      })
      result = buildIn(dir)
      expect(result.status).toBe(1)
      expect(result.output).toMatch(/ui\/sample.*demoStates does not apply/)
    },
    timeout,
  )
})
