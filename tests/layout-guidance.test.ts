import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8').replace(/\s+/g, ' ')
const section = (text: string, heading: string) => {
  const start = text.indexOf(heading)
  expect(start, heading).toBeGreaterThan(-1)
  const next = text.indexOf(' #', start + heading.length)
  return text.slice(start, next === -1 ? undefined : next)
}

describe('P3-25 heading order', () => {
  it('AC-001 layout-rules says headings go down one level at a time from the page-header h1', () => {
    const structure = section(read('docs/layout-rules.md'), '### Page structure')
    expect(structure).toMatch(/one level at a time/)
    expect(structure).toMatch(/`page-header`[^.]*`h1`/)
    expect(structure).toContain("`CardTitle`'s `as`")
    expect(structure).toContain("`form-section`'s `headingLevel`")
  })
})

type LayoutMeta = { version: string; avoidWhen: string; regions: Record<string, string> }
const meta = (name: string) =>
  (
    JSON.parse(readFileSync(join(root, `registry/layouts/${name}/item.json`), 'utf8')) as {
      meta: LayoutMeta
    }
  ).meta

describe('P3-25 settings width', () => {
  it('AC-002 settings keeps billing in settings and drops the 768 px claim', () => {
    const settings = read('registry/layouts/settings/settings.md')
    expect(settings).toMatch(/billing/)
    expect(settings).not.toMatch(/from 768 px/)
  })

  it('AC-002 dashboard sends settings topics such as billing to settings', () => {
    const avoid = section(read('registry/layouts/dashboard/dashboard.md'), '## Avoid when')
    expect(avoid).toMatch(/billing/)
    expect(avoid).toContain('`settings`')
    expect(meta('dashboard').avoidWhen).toMatch(/billing[^.]*use settings/)
  })

  it('AC-002 both layouts move to a new patch version, since their published metadata changed', () => {
    expect(meta('dashboard').version).toBe('0.2.1')
  })
})

describe('P3-25 accessible names', () => {
  it('AC-004 layout-rules says a button or link that shows text is named by it, and a status region takes a label', () => {
    const actions = section(read('docs/layout-rules.md'), '### Actions')
    expect(actions).toContain('A button or link that shows text is named by it')
    expect(actions).toMatch(/`aria-label`, and so does a region such as `role="status"`/)
    expect(actions).toMatch(/no `aria-label`/)
    expect(actions).toContain('`Date range: Any date`')
    expect(actions).toMatch(/icon-only/i)
  })
})

describe('settings wide', () => {
  it('AC-004 settings.md lists wide and tells a topic with a row of cards to set it', () => {
    const settings = read('registry/layouts/settings/settings.md')
    expect(settings).toMatch(/\/\*\*[^*]*\*\/ wide\?: boolean/)
    expect(settings).toMatch(/row of cards, such as billing's plans, sets `wide`/)
    expect(settings).not.toMatch(/stacks below|from 1280 px/)
  })

  it('AC-004 its wide example goes three across from 1024 px, never at 768', () => {
    const raw = readFileSync(join(root, 'registry/layouts/settings/settings.md'), 'utf8')
    const example = raw.slice(
      raw.indexOf('<Settings wide>'),
      raw.indexOf('</Settings>', raw.indexOf('<Settings wide>')),
    )
    expect(example).toContain('lg:grid-cols-3')
    expect(example).not.toMatch(/\bmd:grid-cols-3/)
    // Its nav is a row: no vertical list, no full-width buttons.
    expect(example).not.toMatch(/lg:flex-col|w-full/)
  })

  it('AC-004 says a wide topic writes its nav as a row, and that the nav moves above', () => {
    const settings = read('registry/layouts/settings/settings.md')
    expect(settings).toMatch(/a wide topic[^.]*nav[^.]*row[^.]*without `lg:flex-col`/i)
    expect(settings).toMatch(/moves above/)
  })

  it('AC-004 the metadata agents read says the same', () => {
    const regionText = meta('settings').regions.default
    expect(regionText).toMatch(/row of cards, such as billing's plans, sets wide/)
    expect(regionText).not.toMatch(/1280 px|stacks below/)
  })
})

describe('settings version', () => {
  it('AC-005 settings is at 0.3.0, its snapshot lists wide, and a changeset bumps heart-ui by a minor', () => {
    expect(meta('settings').version).toBe('0.3.0')
    const api = JSON.parse(
      readFileSync(join(root, 'registry/layouts/settings/settings.api.json'), 'utf8'),
    ) as {
      version: string
      components: { props: { name: string }[] }[]
    }
    expect(api.version).toBe('0.3.0')
    expect(api.components.flatMap((c) => c.props.map((p) => p.name))).toContain('wide')
    const changesets = readdirSync(join(root, '.changeset')).filter((f) => f.endsWith('.md'))
    expect(
      changesets.some((f) => {
        const text = readFileSync(join(root, '.changeset', f), 'utf8')
        return /'heart-ui': minor/.test(text) && /`settings`[^\n]*`wide`/.test(text)
      }),
    ).toBe(true)
  })
})

describe('first render', () => {
  const rule = /first render is (?:its|the) populated state/
  it('layout-rules says a screen first renders populated, with the other states reached from it', () => {
    const states = section(read('docs/layout-rules.md'), '### States')
    expect(states).toMatch(rule)
    expect(states).toMatch(/never shown by default/)
  })

  it('the skill template says the same', () => {
    expect(read('scripts/skill-template.md')).toMatch(rule)
  })
})
