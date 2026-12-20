// The demos on disk, for Node-side runners that can't use the galleries' import.meta.glob.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { statesFor } from './demo-states.ts'

export const registryDir = join(import.meta.dirname, '../registry')
export type DemoKind = 'ui' | 'blocks' | 'layouts'

/** Visual widths: blocks and layouts reflow, so they are pinned at phone, tablet and desktop. */
export const visualWidths: Record<DemoKind, number[]> = {
  ui: [1024],
  blocks: [375, 768, 1280],
  layouts: [375, 768, 1280],
}

/** Every item folder under ui, blocks and layouts that holds a `*.demo.vue`. */
export function demoFiles(registry = registryDir): { kind: DemoKind; name: string }[] {
  return (['ui', 'blocks', 'layouts'] as const).flatMap((kind) => {
    const dir = join(registry, kind)
    if (!existsSync(dir)) return []
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .filter((entry) =>
        readdirSync(join(dir, entry.name)).some((file) => file.endsWith('.demo.vue')),
      )
      .map((entry) => ({ kind, name: entry.name }))
  })
}

/** Theme names from `registry/themes/*.json`. */
export function themeNames(registry = registryDir) {
  return readdirSync(join(registry, 'themes'))
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.slice(0, -'.json'.length))
}

/**
 * The themes a demo is screenshotted in. A block or layout only arranges components whose own
 * baselines cover every theme, so it is shot in the default theme: it is arranged alike in each.
 */
export function visualThemes(kind: DemoKind, registry = registryDir) {
  return kind === 'ui' ? themeNames(registry) : ['default']
}

/** The states a demo is screenshotted and server-rendered in (see statesFor). */
export function demoStates(kind: DemoKind, name: string, registry = registryDir) {
  if (kind === 'ui') return statesFor(kind, undefined)
  const itemPath = join(registry, kind, name, 'item.json')
  if (!existsSync(itemPath)) return statesFor(kind, undefined)
  let item: { meta?: { states?: unknown; demoStates?: unknown } } | null
  try {
    item = JSON.parse(readFileSync(itemPath, 'utf8')) as typeof item
  } catch {
    throw new Error(`${kind}/${name}/item.json is not valid JSON; run pnpm registry:build`)
  }
  return statesFor(kind, item?.meta)
}

/** One screenshot of the visual matrix. */
export type VisualShot = {
  kind: DemoKind
  name: string
  state: string
  theme: string
  mode: 'light' | 'dark'
  width: number
  dir?: 'ltr' | 'rtl'
}

/**
 * A baseline's file name. ui demos have one state, so their names carry none; a right-to-left
 * shot ends in `-rtl`.
 */
export function baselineName(at: VisualShot) {
  const state = at.kind === 'ui' ? '' : `-${at.state}`
  const dir = at.dir === 'rtl' ? '-rtl' : ''
  return `${at.kind}-${at.name}${state}-${at.theme}-${at.mode}-${at.width}${dir}.png`
}

/** The component names in the catalog's Tier 1 table (`docs/components/index.md`). */
export function tier1Components() {
  const catalog = readFileSync(join(registryDir, '../docs/components/index.md'), 'utf8')
  const section = /^## Tier 1\b.*$([\s\S]*?)^## /m.exec(catalog)?.[1] ?? ''
  return [...section.matchAll(/^\| `([a-z-]+)` \|/gm)].map((match) => match[1]!)
}

/**
 * Every shot of the visual matrix. Left to right: each theme, mode, state and width. Right to
 * left: Tier 1 components and every layout, in the default theme, light, default state, at the
 * kind's widths. Direction changes arrangement, not color.
 */
export function visualShots(registry = registryDir): VisualShot[] {
  const tier1 = new Set(tier1Components())
  const shots: VisualShot[] = []
  for (const { kind, name } of demoFiles(registry)) {
    for (const state of demoStates(kind, name, registry))
      for (const theme of visualThemes(kind, registry))
        for (const mode of ['light', 'dark'] as const)
          for (const width of visualWidths[kind])
            shots.push({ kind, name, state, theme, mode, width, dir: 'ltr' })
    if (kind === 'layouts' || (kind === 'ui' && tier1.has(name)))
      for (const width of visualWidths[kind])
        shots.push({
          kind,
          name,
          state: 'default',
          theme: 'default',
          mode: 'light',
          width,
          dir: 'rtl',
        })
  }
  return shots
}
