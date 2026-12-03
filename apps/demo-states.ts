// Which states a demo is rendered in, shared by the Node runners (visual, SSR) and the browser tests.
import type { DemoState } from '../registry/blocks/_fixtures/demo-state'

const dataStates = ['empty', 'loading', 'error', 'long'] as const

/**
 * `default` for ui demos. Blocks and layouts add their `meta.states` and a block's
 * `meta.demoStates` (states its demo screen renders around it), or all four when the demo folder
 * has no item.json (a fixture such as placeholder-block).
 */
export function statesFor(
  kind: string,
  meta: { states?: unknown; demoStates?: unknown } | undefined,
): DemoState[] {
  if (kind === 'ui') return ['default']
  const listed = meta?.states
  if (!Array.isArray(listed)) return ['default', ...dataStates]
  const screen = kind === 'blocks' && Array.isArray(meta?.demoStates) ? meta.demoStates : []
  return [
    'default',
    ...dataStates.filter((state) => listed.includes(state) || screen.includes(state)),
  ]
}
