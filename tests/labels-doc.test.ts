import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, onTestFinished } from 'vitest'
import { labelsDoc } from '../scripts/labels-doc.ts'
import { fixture, timeout } from './api-snapshot.helpers.ts'

const repo = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(repo, path), 'utf8')

type Api = {
  name: string
  components: { name: string; props: { name: string; default?: string; description?: string }[] }[]
}

// Every `*Label` prop in the API snapshots, read here independently of the script.
function labelProps() {
  const found: { item: string; component: string; prop: string; default?: string }[] = []
  for (const kind of ['ui', 'blocks', 'layouts']) {
    for (const name of readdirSync(join(repo, 'registry', kind))) {
      let api: Api
      try {
        api = JSON.parse(read(`registry/${kind}/${name}/${name}.api.json`)) as Api
      } catch {
        continue
      }
      for (const component of api.components)
        for (const prop of component.props)
          if (/[a-z]Label$/.test(prop.name))
            found.push({
              item: api.name,
              component: component.name,
              prop: prop.name,
              default: prop.default,
            })
    }
  }
  return found
}

describe('P3-22 labels page', () => {
  it('AC-006 docs/labels.md is what scripts/labels-doc.ts writes (run pnpm docs:labels)', () => {
    expect(read('docs/labels.md')).toBe(labelsDoc())
  })

  it('AC-006 lists every *Label prop with its component and default', () => {
    const page = read('docs/labels.md')
    const props = labelProps()
    expect(props.length).toBeGreaterThan(100)
    for (const { item, component, prop, default: value } of props) {
      const row = page
        .split('\n')
        .find((line) => line.includes(`\`${component}\``) && line.includes(`\`${prop}\``))
      expect(row, `${item} ${component}.${prop}`).toBeDefined()
      // A prop with no default shows an empty default cell, not the word "undefined".
      if (value === undefined)
        expect(row, `${item} ${component}.${prop} has no default`).toMatch(/\| {2}\|/)
      else expect(row, `${item} ${component}.${prop}`).toContain(value.replace(/\|/g, '\\|'))
    }
  })

  it('AC-006 escapes HTML in a description, outside its code', () => {
    const registry = mkdtempSync(join(tmpdir(), 'labels-'))
    onTestFinished(() => rmSync(registry, { recursive: true, force: true }))
    mkdirSync(join(registry, 'ui/sample'), { recursive: true })
    const prop = {
      name: 'closeLabel',
      default: "'<Close>'",
      description: 'Names a list of Array<string> & more, as `Array<string>` does.',
    }
    writeFileSync(
      join(registry, 'ui/sample/sample.api.json'),
      JSON.stringify({ name: 'sample', components: [{ name: 'Sample', props: [prop] }] }),
    )
    const row = labelsDoc(registry)
      .split('\n')
      .find((line) => line.includes('`closeLabel`'))
    expect(row).toContain("`'<Close>'`")
    expect(row).toContain(
      'Names a list of Array&lt;string&gt; &amp; more, as `Array<string>` does.',
    )
  })

  it('escapes HTML after a backtick run that no run of the same length closes', () => {
    const registry = mkdtempSync(join(tmpdir(), 'labels-'))
    onTestFinished(() => rmSync(registry, { recursive: true, force: true }))
    mkdirSync(join(registry, 'ui/sample'), { recursive: true })
    const prop = {
      name: 'closeLabel',
      default: "'Close'",
      description: 'A ``<img>` tag, and `x` code.',
    }
    writeFileSync(
      join(registry, 'ui/sample/sample.api.json'),
      JSON.stringify({ name: 'sample', components: [{ name: 'Sample', props: [prop] }] }),
    )
    const row = labelsDoc(registry)
      .split('\n')
      .find((line) => line.includes('`closeLabel`'))
    // The `` opens no span (no later run of two), so <img> is plain text and escaped.
    expect(row).toContain('A ``&lt;img&gt;` tag, and `x` code.')
  })
})

describe('registry:api and the labels page', () => {
  it(
    'writes the labels page beside the registry, and its check fails while the page is stale',
    () => {
      const reg = fixture()
      const page = join(reg.dir, 'docs/labels.md')
      mkdirSync(join(reg.dir, 'docs'))
      writeFileSync(page, '# Stale\n')
      expect(reg.api().status).toBe(0)
      expect(readFileSync(page, 'utf8')).toBe(labelsDoc(reg.registry))
      writeFileSync(page, '# Stale\n')
      const check = reg.api(['--check'])
      expect(check.status).toBe(1)
      expect(check.output).toContain('docs/labels.md is stale; run pnpm registry:api')
    },
    timeout,
  )
})
