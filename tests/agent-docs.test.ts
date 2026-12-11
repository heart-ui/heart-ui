import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('..', import.meta.url))
const timeout = 120_000
const host = 'https://registry.heart.tammai.me'

function run(script: string, args: string[]) {
  const result = spawnSync(process.execPath, [join(root, 'scripts', script), ...args], {
    cwd: root,
    encoding: 'utf8',
  })
  if (result.error) throw result.error
  return { status: result.status, output: `${result.stdout}${result.stderr}` }
}

let out: string
beforeAll(() => {
  out = mkdtempSync(join(tmpdir(), 'heart-ui-agent-docs-'))
  const built = run('registry-build.ts', ['--out', join(out, 'registry')])
  if (built.status !== 0) throw new Error(built.output)
}, timeout)
afterAll(() => rmSync(out, { recursive: true, force: true }))
const read = (path: string) => readFileSync(join(out, 'registry', path), 'utf8')

const dirs: string[] = []
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

type Item = { name: string; type: string; description: string; meta?: { useWhen?: string } }
// Every item folder in the repository, with its kind and whether it has a doc.
function sources() {
  const found: { name: string; kind: string; doc: string | undefined }[] = []
  for (const kind of ['ui', 'blocks', 'layouts', 'lib']) {
    for (const name of readdirSync(join(root, 'registry', kind))) {
      if (name.startsWith('_') || !existsSync(join(root, 'registry', kind, name, 'item.json')))
        continue
      const doc = join(root, 'registry', kind, name, `${name}.md`)
      found.push({ name, kind, doc: existsSync(doc) ? doc : undefined })
    }
  }
  return found
}

function fixture(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'heart-ui-agent-docs-item-'))
  dirs.push(dir)
  const registry = join(dir, 'registry')
  cpSync(join(root, 'registry/lib/utils'), join(registry, 'lib/utils'), { recursive: true })
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(registry, file)), { recursive: true })
    writeFileSync(join(registry, file), text)
  }
  return { dir, registry }
}

const sample = (name: string, extra: Record<string, string> = {}) => ({
  [`ui/${name}/${pascal(name)}.vue`]: '<template><p /></template>\n',
  [`ui/${name}/index.ts`]: `export { default as ${pascal(name)} } from './${pascal(name)}.vue'\n`,
  [`ui/${name}/item.json`]: JSON.stringify({
    name,
    type: 'registry:ui',
    title: 'Sample',
    description: 'Shows a sample.',
    files: [`${pascal(name)}.vue`, 'index.ts'],
    meta: { version: '0.1.0', tier: 1 },
  }),
  [`ui/${name}/${name}.api.json`]: `${JSON.stringify(
    {
      name,
      version: '0.1.0',
      components: [{ name: pascal(name), props: [], slots: [], events: [] }],
    },
    null,
    2,
  )}\n`,
  ...extra,
})
function pascal(name: string) {
  return name.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())
}

describe('agent docs', () => {
  it('AC-001 publishes each item doc as written, and none for an item without one', () => {
    const items = sources()
    expect(items.some((item) => item.doc === undefined)).toBe(true)
    for (const item of items) {
      const published = join(out, 'registry/docs', `${item.name}.md`)
      if (item.doc) expect(readFileSync(published, 'utf8')).toBe(readFileSync(item.doc, 'utf8'))
      else expect(existsSync(published)).toBe(false)
    }
  })

  it('AC-001 gives every component, block and layout in the registry its doc', () => {
    const missing = sources()
      .filter((item) => item.kind !== 'lib' && item.doc === undefined)
      .map((item) => `${item.kind}/${item.name}/${item.name}.md`)
    expect(missing).toEqual([])
  })

  it(
    'AC-001 refuses a doc that is a link, and publishes nothing it points at',
    () => {
      const { dir, registry } = fixture(sample('sample'))
      writeFileSync(join(dir, 'secret.txt'), 'TOKEN=do-not-publish\n')
      symlinkSync(join(dir, 'secret.txt'), join(registry, 'ui/sample/sample.md'))
      const built = run('registry-build.ts', ['--registry', registry, '--out', join(dir, 'out')])
      expect(built.status).not.toBe(0)
      expect(built.output).toContain('sample.md')
      expect(built.output).not.toContain('do-not-publish')
      expect(existsSync(join(dir, 'out/docs/sample.md'))).toBe(false)
    },
    timeout,
  )

  it('AC-002 publishes the layout rules and tokens as written', () => {
    for (const doc of ['layout-rules.md', 'tokens.md'])
      expect(read(`docs/${doc}`)).toBe(readFileSync(join(root, 'docs', doc), 'utf8'))
  })

  it.each([
    ['layout-rules', true],
    ['tokens', true],
    ['tokens', false],
  ])(
    'AC-002 fails the build for an item named %s (doc: %s)',
    (name, doc) => {
      const { dir, registry } = fixture(
        sample(name, doc ? { [`ui/${name}/${name}.md`]: '# Clash\n' } : {}),
      )
      const built = run('registry-build.ts', ['--registry', registry, '--out', join(dir, 'out')])
      expect(built.status).not.toBe(0)
      expect(built.output).toContain(name)
      expect(built.output).not.toMatch(/\n\s+at /)
    },
    timeout,
  )

  it('AC-003 lists every item once in llms.txt, layouts and blocks with useWhen', () => {
    const llms = read('llms.txt')
    expect(llms).toMatch(/^# Heart UI\n\n> \S.*\n/)
    expect(llms).toMatch(/^## Docs\n\n- \[Layout rules\]/m)
    expect(llms).toContain(`](${host}/docs/layout-rules.md)`)
    expect(llms).toContain(`](${host}/docs/tokens.md)`)
    for (const heading of ['Layouts', 'Blocks', 'Components', 'Lib'])
      expect(llms).toMatch(new RegExp(`^## ${heading}$`, 'm'))
    const index = JSON.parse(read('registry.json')) as { items: { name: string }[] }
    const docs = new Map(sources().map((item) => [item.name, item.doc]))
    const lines = llms.split('\n').filter((line) => /^- \[[a-z0-9][\w-]*\]\(/.test(line))
    expect(lines).toHaveLength(index.items.length)
    for (const { name } of index.items) {
      const item = JSON.parse(read(`r/${name}.json`)) as Item
      const mine = lines.filter((line) => line.startsWith(`- [${name}](`))
      expect(mine, name).toHaveLength(1)
      const url = docs.get(name) ? `${host}/docs/${name}.md` : `${host}/r/${name}.json`
      const expected = `- [${name}](${url}): ${item.type}. ${item.description.replace(/\s+/g, ' ').trim()}`
      const line = mine[0]!
      if (item.type === 'registry:block' || item.type === 'registry:layout') {
        expect(item.meta?.useWhen, name).toBeTruthy()
        expect(line).toBe(
          `${expected} Use when: ${item.meta!.useWhen!.replace(/\s+/g, ' ').trim()}`,
        )
      } else {
        expect(line).toBe(expected)
        expect(line).not.toContain('Use when:')
      }
    }
  })

  it.each([
    ['useWhen', { useWhen: '   ' }],
    ['description', { description: ' \n ' }],
  ])(
    'AC-003 fails the build for a block whose %s is blank',
    (field, blank) => {
      const meta = {
        version: '0.1.0',
        useWhen: 'A list of samples.',
        avoidWhen: 'One sample.',
        data: { samples: 'Sample[]' },
        states: ['empty', 'loading', 'error', 'long'],
      }
      const { useWhen, description } = blank as { useWhen?: string; description?: string }
      const { dir, registry } = fixture({
        'blocks/sample/Sample.vue': '<template><p /></template>\n',
        'blocks/sample/sample.md': '# Sample\n',
        'blocks/sample/item.json': JSON.stringify({
          name: 'sample',
          type: 'registry:block',
          title: 'Sample',
          description: description ?? 'Shows samples.',
          files: ['Sample.vue'],
          meta: { ...meta, ...(useWhen === undefined ? {} : { useWhen }) },
        }),
      })
      const built = run('registry-build.ts', ['--registry', registry, '--out', join(dir, 'out')])
      expect(built.status).not.toBe(0)
      expect(built.output).toContain(field)
      expect(built.output).not.toMatch(/\n\s+at /)
    },
    timeout,
  )

  it(
    'AC-004 a new item appears in llms.txt and docs with no other edit',
    () => {
      const { dir, registry } = fixture(
        sample('sample', {
          'ui/sample/sample.md': '# Sample\n\nShows a sample.\n',
          'ui/sample/item.json': JSON.stringify({
            name: 'sample',
            type: 'registry:ui',
            title: 'Sample',
            description: 'Shows a sample\nacross two lines.',
            files: ['Sample.vue', 'index.ts'],
            meta: { version: '0.1.0', tier: 1 },
          }),
        }),
      )
      const built = run('registry-build.ts', ['--registry', registry, '--out', join(dir, 'out')])
      expect(built.status, built.output).toBe(0)
      expect(readFileSync(join(dir, 'out/docs/sample.md'), 'utf8')).toBe(
        '# Sample\n\nShows a sample.\n',
      )
      const llms = readFileSync(join(dir, 'out/llms.txt'), 'utf8')
      expect(llms).toContain(
        `- [sample](${host}/docs/sample.md): registry:ui. Shows a sample across two lines.\n`,
      )
      expect(llms).toContain(`- [utils](${host}/r/utils.json): registry:lib.`)
    },
    timeout,
  )

  it(
    'AC-005 listed in the marker, replaced on a rebuild, and published',
    () => {
      const marker = JSON.parse(read('.heart-ui-registry-build.json')) as { files: string[] }
      for (const file of ['llms.txt', 'docs/layout-rules.md', 'docs/tokens.md', 'docs/button.md'])
        expect(marker.files).toContain(file)
      const again = run('registry-build.ts', ['--out', join(out, 'registry')])
      expect(again.status, again.output).toBe(0)
      expect(read('docs/tokens.md')).toBe(readFileSync(join(root, 'docs/tokens.md'), 'utf8'))
      const publish = run('registry-publish.ts', ['--dry-run'])
      expect(publish.status, publish.output).toBe(0)
      for (const key of ['llms.txt', 'docs/layout-rules.md', 'docs/tokens.md', 'docs/button.md'])
        expect(publish.output).toMatch(
          new RegExp(`^put ${key.replace('.', '\\.')} \\d+ bytes`, 'm'),
        )
    },
    timeout,
  )
})
