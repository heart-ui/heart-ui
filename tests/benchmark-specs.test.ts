import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const repo = join(import.meta.dirname, '..')
const folder = join(repo, 'benchmark/specs')

type Element = { role: string; name: string }
type Spec = { file: string; acceptedLayouts: string[]; mustInclude: Element[]; body: string }

// The frontmatter is YAML whose values are JSON (docs/sdlc/changes, P2-51): one line per key, and
// one `- {...}` line per mustInclude entry.
function parse(file: string): Spec {
  const text = readFileSync(join(folder, file), 'utf8')
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text)
  if (!match) throw new Error(`${file}: no frontmatter`)
  const spec: Spec = { file, acceptedLayouts: [], mustInclude: [], body: match[2]! }
  let list: 'mustInclude' | undefined
  for (const line of match[1]!.split('\n')) {
    const entry = /^ {2}- (.+)$/.exec(line)
    if (entry && list) {
      spec.mustInclude.push(JSON.parse(entry[1]!) as Element)
      continue
    }
    const pair = /^([A-Za-z]+):(?: (.+))?$/.exec(line)
    if (!pair) throw new Error(`${file}: unreadable frontmatter line ${line}`)
    if (pair[1] === 'acceptedLayouts') spec.acceptedLayouts = JSON.parse(pair[2]!) as string[]
    else if (pair[1] === 'mustInclude' && pair[2] === undefined) list = 'mustInclude'
    else throw new Error(`${file}: unknown frontmatter key ${pair[1]}`)
  }
  return spec
}

const files = existsSync(folder)
  ? readdirSync(folder)
      .filter((file) => file.endsWith('.md'))
      .sort()
  : []
const specs = files.map(parse)

// From the registry folder, not a build: the unit tests run without one.
const itemNames = readdirSync(join(repo, 'registry'), { withFileTypes: true })
  .filter((kind) => kind.isDirectory() && ['ui', 'blocks', 'layouts', 'lib'].includes(kind.name))
  .flatMap((kind) =>
    readdirSync(join(repo, 'registry', kind.name), { withFileTypes: true })
      .filter((item) => existsSync(join(repo, 'registry', kind.name, item.name, 'item.json')))
      .map((item) => item.name),
  )
const layouts = readdirSync(join(repo, 'registry/layouts'), { withFileTypes: true })
  .filter((item) => item.isDirectory() && !item.name.startsWith('_'))
  .map((item) => item.name)

// The spec list in agent-support.md: `| <n> | <screen> | <layouts> |`.
const table = new Map(
  [
    ...readFileSync(join(repo, 'docs/agent-support.md'), 'utf8').matchAll(
      /^\| (\d+) \| [^|]+ \| ([^|]+) \|$/gm,
    ),
  ].map((row) => [Number(row[1]), [...row[2]!.matchAll(/`([a-z-]+)`/g)].map((name) => name[1]!)]),
)

// The words a Required elements line uses for each role, so the agent knows the kind of control
// the scorer looks for, not only its name.
const roleWords: Record<string, RegExp> = {
  heading: /heading/,
  button: /button/,
  link: /link/,
  textbox: /(?<!search )field/,
  searchbox: /search field/,
  combobox: /drop-down/,
  checkbox: /checkbox/,
  switch: /switch/,
  tab: /\btabs?\b/,
  table: /table/,
  dialog: /dialog/,
  status: /status message/,
  navigation: /navigation/,
  region: /section/,
  list: /\blist\b/,
}

const sectionNames = ['## User', '## Primary task', '## Data', '## Required elements', '## States']

// A section's text, from its heading to the next.
function section(body: string, heading: string): string {
  const start = body.search(new RegExp(`^${heading}$`, 'm'))
  if (start < 0) return ''
  const rest = body.slice(start + heading.length)
  const end = rest.search(/^## /m)
  return (end < 0 ? rest : rest.slice(0, end)).trim()
}

describe('benchmark specs', () => {
  it('AC-001 holds 20 specs, 01 to 20, each with the accepted layouts of its row', () => {
    expect(files.map((file) => file.slice(0, 3))).toEqual(
      Array.from({ length: 20 }, (_, at) => `${String(at + 1).padStart(2, '0')}-`),
    )
    expect(table.size).toBe(20)
    expect(layouts.length).toBeGreaterThan(0)
    for (const spec of specs) {
      const number = Number(spec.file.slice(0, 2))
      expect(spec.acceptedLayouts, spec.file).toEqual(table.get(number))
      for (const name of spec.acceptedLayouts) expect(layouts, spec.file).toContain(name)
    }
  })

  it('AC-002 lists 4 to 8 required elements by role and a name the body quotes', () => {
    expect(specs).toHaveLength(20)
    for (const spec of specs) {
      expect(spec.mustInclude.length, spec.file).toBeGreaterThanOrEqual(4)
      expect(spec.mustInclude.length, spec.file).toBeLessThanOrEqual(8)
      for (const element of spec.mustInclude) {
        expect(Object.keys(element).sort(), spec.file).toEqual(['name', 'role'])
        const word = roleWords[element.role]
        expect(word, `${spec.file}: role ${element.role}`).toBeDefined()
        expect(element.name.trim(), spec.file).not.toBe('')
        // The quoted name, with its kind of control said beside it on the same line.
        const required = section(spec.body, '## Required elements')
        const said = required.split('\n').some((line) => {
          const at = line.indexOf(`"${element.name}"`)
          if (at < 0) return false
          const near = line.slice(Math.max(0, at - 50), at + element.name.length + 32)
          return word!.test(near.toLowerCase())
        })
        expect(said, `${spec.file}: ${element.role} "${element.name}"`).toBe(true)
      }
    }
  })

  it('AC-003 states the user, task, data, required elements and the four states, in order', () => {
    expect(specs).toHaveLength(20)
    for (const spec of specs) {
      for (const heading of sectionNames) {
        expect(section(spec.body, heading), `${spec.file}: ${heading}`).not.toBe('')
      }
      const at = sectionNames.map((heading) => spec.body.search(new RegExp(`^${heading}$`, 'm')))
      expect(
        at.every((position) => position >= 0),
        spec.file,
      ).toBe(true)
      expect(
        [...at].sort((a, b) => a - b),
        spec.file,
      ).toEqual(at)
      const states = spec.body.slice(at[4]!)
      for (const state of ['Empty', 'Loading', 'Error', 'Long content']) {
        expect(states, `${spec.file}: ${state}`).toMatch(new RegExp(`^- ${state}:`, 'm'))
      }
    }
  })

  it('AC-004 never names a Heart UI component, block or layout in a body', () => {
    expect(specs).toHaveLength(20)
    expect(itemNames).toContain('list-filters')
    const leaks: string[] = []
    for (const spec of specs) {
      const body = spec.body
      for (const name of itemNames) {
        // `detail-page` also as "detail page" or `detail_page`; one-word names are plain words.
        const spaced = name.split('-').join('[\\s_-]?')
        if (name.includes('-') && new RegExp(`\\b${spaced}\\b`, 'i').test(body)) {
          leaks.push(`${spec.file}: ${name}`)
        }
        if (body.includes(`\`${name}\``)) leaks.push(`${spec.file}: \`${name}\``)
      }
      for (const found of body.match(/<[A-Z][A-Za-z]*/g) ?? []) leaks.push(`${spec.file}: ${found}`)
      for (const found of body.match(/\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b/g) ?? []) {
        leaks.push(`${spec.file}: ${found}`)
      }
      if (/heart[\s-]?ui/i.test(body)) leaks.push(`${spec.file}: Heart UI`)
    }
    expect(leaks).toEqual([])
  })
})
