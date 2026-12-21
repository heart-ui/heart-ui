// The visual matrix covers every preset theme (blocks and layouts: the default theme), in both
// modes, at each kind's widths, and each block and layout state.
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  baselineName,
  demoFiles,
  demoStates,
  themeNames,
  visualShots,
  visualThemes,
  visualWidths,
} from '../apps/demo-files'

const visual = join(import.meta.dirname, '../apps/playground-vite/visual')

describe('visual matrix covers every theme', () => {
  it('lists the six presets', () => {
    expect(themeNames().sort()).toEqual([
      'default',
      'forest',
      'graphite',
      'rose',
      'sunset',
      'violet',
    ])
  })

  it('shoots blocks and layouts in the default theme only', () => {
    expect(visualThemes('layouts')).toEqual(['default'])
    expect(visualThemes('blocks')).toEqual(['default'])
    expect(visualThemes('ui')).toEqual(themeNames())
  })

  it('has exactly the baselines the matrix names', () => {
    const named = new Set(visualShots().map(baselineName))
    const files = new Set(readdirSync(join(visual, '__screenshots__')))
    expect([...named].filter((file) => !files.has(file))).toEqual([])
    expect([...files].filter((file) => !named.has(file))).toEqual([])
  })

  it('shoots every theme, mode, width and state left to right', () => {
    const named = new Set(
      visualShots()
        .filter((shot) => shot.dir === 'ltr')
        .map(baselineName),
    )
    for (const { kind, name } of demoFiles()) {
      for (const state of demoStates(kind, name)) {
        for (const theme of visualThemes(kind)) {
          for (const mode of ['light', 'dark'] as const) {
            for (const width of visualWidths[kind]) {
              expect(named).toContain(
                baselineName({ kind, name, state, theme, mode, width, dir: 'ltr' }),
              )
            }
          }
        }
      }
    }
  })

  it('names ui baselines as before and block baselines with their state', () => {
    const at = { theme: 'default', mode: 'light', width: 375 } as const
    expect(baselineName({ kind: 'ui', name: 'button', state: 'default', ...at })).toBe(
      'ui-button-default-light-375.png',
    )
    expect(baselineName({ kind: 'blocks', name: 'stats-row', state: 'empty', ...at })).toBe(
      'blocks-stats-row-empty-default-light-375.png',
    )
  })

  it('gives the placeholder block default plus all four states at three widths', () => {
    expect(demoStates('blocks', 'placeholder-block')).toEqual([
      'default',
      'empty',
      'loading',
      'error',
      'long',
    ])
    expect(demoStates('ui', 'button')).toEqual(['default'])
    expect(visualWidths.blocks).toEqual([375, 768, 1280])
  })

  it("reads a block's states defensively, and never reads item.json for ui", () => {
    const dir = mkdtempSync(join(tmpdir(), 'heart-ui-states-'))
    try {
      const write = (path: string, text: string) => {
        mkdirSync(join(dir, path, '..'), { recursive: true })
        writeFileSync(join(dir, path), text)
      }
      write('blocks/no-meta/item.json', '{"name":"no-meta"}')
      write('blocks/broken/item.json', '{"name": "broken",}')
      write('ui/odd/item.json', 'not json')
      expect(demoStates('blocks', 'no-meta', dir)).toEqual([
        'default',
        'empty',
        'loading',
        'error',
        'long',
      ])
      expect(demoStates('ui', 'odd', dir)).toEqual(['default'])
      expect(() => demoStates('blocks', 'broken', dir)).toThrow(/blocks\/broken\/item\.json/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('right-to-left', () => {
  const tier1 = [
    'button',
    'input',
    'textarea',
    'label',
    'checkbox',
    'radio-group',
    'switch',
    'select',
    'dialog',
    'dropdown-menu',
    'tooltip',
    'tabs',
    'card',
    'badge',
    'toast',
  ]
  const layouts = demoFiles()
    .filter((demo) => demo.kind === 'layouts')
    .map((demo) => demo.name)

  it('P3-22 AC-001 shoots Tier 1 at 1024 and every layout at three widths, right to left', () => {
    const rtl = visualShots().filter((shot) => shot.dir === 'rtl')
    const expected = [
      ...tier1.map((name) => `ui-${name}-default-light-1024-rtl.png`),
      ...layouts.flatMap((name) =>
        [375, 768, 1280].map((width) => `layouts-${name}-default-default-light-${width}-rtl.png`),
      ),
    ]
    expect(layouts.length).toBeGreaterThan(5)
    expect(rtl.map(baselineName).sort()).toEqual(expected.sort())
  })

  it('P3-22 AC-001 names a right-to-left baseline with -rtl and a left-to-right one as before', () => {
    const at = {
      kind: 'ui',
      name: 'button',
      state: 'default',
      theme: 'default',
      mode: 'light',
      width: 1024,
    } as const
    expect(baselineName({ ...at, dir: 'rtl' })).toBe('ui-button-default-light-1024-rtl.png')
    expect(baselineName({ ...at, dir: 'ltr' })).toBe('ui-button-default-light-1024.png')
  })
})
