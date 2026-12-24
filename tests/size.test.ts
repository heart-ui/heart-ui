import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, onTestFinished } from 'vitest'
import { budgetFor, budgets, bundle, components, measure, problems } from '../scripts/size.ts'

const root = join(import.meta.dirname, '..')
type SizeCheck = { name: string; path: string; limit: string }
const config = () => JSON.parse(readFileSync(join(root, '.size-limit.json'), 'utf8')) as SizeCheck[]

// Every ui folder with a demo, read here independently of the script.
const expected = readdirSync(join(root, 'registry/ui'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter(
    (name) =>
      !name.startsWith('_') &&
      readdirSync(join(root, 'registry/ui', name)).some((file) => file.endsWith('.demo.vue')),
  )
  .sort()

describe('P3-23 config', () => {
  it('AC-001 has one check per component, measuring its bundle, with a limit in kB', () => {
    expect(expected.length).toBeGreaterThan(40)
    expect(components()).toEqual(expected)
    const checks = config()
    expect(checks.map((check) => check.name)).toEqual(expected)
    for (const check of checks) {
      expect(check.path, check.name).toBe(`dist/size/${check.name}.js`)
      expect(check.limit, check.name).toMatch(/^\d+\.\d kB$/)
      expect(Object.keys(check).sort(), check.name).toEqual(['limit', 'name', 'path'])
    }
  })
})

describe('P3-23 bundle', () => {
  it('AC-002 is the demo, minified, importing vue and reka-ui instead of bundling them', async () => {
    const out = mkdtempSync(join(tmpdir(), 'size-'))
    onTestFinished(() => rmSync(out, { recursive: true, force: true }))
    await bundle(['dialog'], out)
    const code = readFileSync(join(out, 'dialog.js'), 'utf8')
    expect(code).toMatch(/from\s*["']vue["']/)
    expect(code).toMatch(/from\s*["']reka-ui["']/)
    // Vue's runtime and Reka's dialog parts are defined in their packages, not here.
    expect(code).not.toMatch(/function createRenderer\b|DialogRoot\s*=\s*defineComponent/)
    // The demo's own text, so it's the demo that was built.
    const demo = readdirSync(join(root, 'registry/ui/dialog')).find((file) =>
      file.endsWith('.demo.vue'),
    )!
    const text = />([A-Z][a-z]+(?: [a-z]+)+)</.exec(
      readFileSync(join(root, 'registry/ui/dialog', demo), 'utf8'),
    )![1]!
    expect(code).toContain(text)
    // Minified: no line breaks between statements, short of a long bundle's few.
    expect(code.split('\n').length).toBeLessThan(20)
    expect(await measure(join(out, 'dialog.js'))).toBeGreaterThan(1000)
  }, 120_000)
})

describe('P3-23 budgets', () => {
  it('AC-003 a budget is the measured size plus 10%, rounded up to 0.1 kB', () => {
    expect(budgetFor(10_000)).toBe('11.0 kB')
    expect(budgetFor(19_268)).toBe('21.2 kB')
    expect(budgetFor(1_000)).toBe('1.1 kB')
    expect(budgetFor(1_001)).toBe('1.2 kB')
  })

  it('AC-003 writes one check per component, in name order', () => {
    expect(budgets([], { tabs: 10_000, badge: 2_000 }, ['badge', 'tabs'])).toEqual([
      { name: 'badge', path: 'dist/size/badge.js', limit: '2.2 kB' },
      { name: 'tabs', path: 'dist/size/tabs.js', limit: '11.0 kB' },
    ])
  })

  it('AC-003 keeps every budget it was not asked to measure, so others never creep up', () => {
    const badge = { name: 'badge', path: 'dist/size/badge.js', limit: '2.2 kB' }
    expect(budgets([badge], { tabs: 10_000 }, ['badge', 'tabs'])).toEqual([
      badge,
      { name: 'tabs', path: 'dist/size/tabs.js', limit: '11.0 kB' },
    ])
  })

  it('AC-003 replaces the budget of a component measured again', () => {
    const badge = { name: 'badge', path: 'dist/size/badge.js', limit: '2.2 kB' }
    expect(budgets([badge], { badge: 3_000 }, ['badge'])).toEqual([
      { name: 'badge', path: 'dist/size/badge.js', limit: '3.3 kB' },
    ])
  })

  it('AC-003 drops the budget of a component that is gone', () => {
    const gone = { name: 'gone', path: 'dist/size/gone.js', limit: '1.0 kB' }
    expect(budgets([gone], { badge: 2_000 }, ['badge']).map((check) => check.name)).toEqual([
      'badge',
    ])
  })

  it('AC-003 pnpm size:budgets writes the missing budgets, or one with --item', () => {
    const scripts = (
      JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
        scripts: Record<string, string>
      }
    ).scripts
    expect(scripts['size:budgets']).toBe('node scripts/size.ts --budgets')
    expect(scripts.size).toBe('node scripts/size.ts')
  })
})

describe('P3-23 budgets, run', () => {
  it('AC-003 pnpm size:budgets leaves every existing budget as it is', () => {
    const before = readFileSync(join(root, '.size-limit.json'), 'utf8')
    const result = spawnSync(process.execPath, [join(root, 'scripts/size.ts'), '--budgets'], {
      cwd: root,
      encoding: 'utf8',
    })
    expect(result.status, `${result.stdout}${result.stderr}`).toBe(0)
    expect(result.stdout).toContain('every component has a budget')
    expect(readFileSync(join(root, '.size-limit.json'), 'utf8')).toBe(before)
  })
})

describe('P3-23 over budget', () => {
  const checks: SizeCheck[] = [
    { name: 'badge', path: 'dist/size/badge.js', limit: '2.2 kB' },
    { name: 'tabs', path: 'dist/size/tabs.js', limit: '11.0 kB' },
  ]

  it('AC-004 passes when every bundle is within its budget', () => {
    expect(problems(checks, { badge: 2_200, tabs: 9_000 })).toEqual([])
  })

  it('AC-004 names a component over its budget', () => {
    expect(problems(checks, { badge: 2_201, tabs: 9_000 })).toEqual([
      'badge: 2201 B, over its 2.2 kB budget; to raise it on purpose, run pnpm size:budgets --item badge',
    ])
  })

  it('names a budget that is not a size, and the command that sets it again', () => {
    for (const limit of ['18.9kB', '1 KB', '', '2.2 kb']) {
      const bad = [{ name: 'badge', path: 'dist/size/badge.js', limit }]
      expect(problems(bad, { badge: 100 }), limit).toEqual([
        `badge: its budget ${JSON.stringify(limit)} isn't a size like "2.2 kB"; run pnpm size:budgets --item badge`,
      ])
    }
    // The nearest valid budget is still read.
    expect(
      problems([{ name: 'badge', path: 'dist/size/badge.js', limit: '0.1 kB' }], { badge: 100 }),
    ).toEqual([])
  })

  it('AC-004 names a component with no budget', () => {
    expect(problems(checks, { badge: 100, tabs: 100, tree: 100 })).toEqual([
      'tree: no budget in .size-limit.json; run pnpm size:budgets',
    ])
  })
})

describe('P3-23 within budget', () => {
  it('AC-006 pnpm size passes: every component is within its budget', () => {
    const result = spawnSync(process.execPath, [join(root, 'scripts/size.ts')], {
      cwd: root,
      encoding: 'utf8',
    })
    expect(result.status, `${result.stdout}${result.stderr}`).toBe(0)
    for (const name of expected) expect(result.stdout).toContain(name)
  }, 600_000)
})

describe('size: the build it measures', () => {
  it('measures the production build whatever NODE_ENV its caller runs under', () => {
    const measure = (env: string) =>
      spawnSync(process.execPath, [join(root, 'scripts/size.ts'), '--item', 'label'], {
        cwd: root,
        encoding: 'utf8',
        env: { ...process.env, NODE_ENV: env },
      }).stdout.match(/size: label [\d.]+ kB/)?.[0]
    const production = measure('production')
    expect(production).toMatch(/size: label/)
    expect(measure('test')).toBe(production)
  }, 600_000)
})
