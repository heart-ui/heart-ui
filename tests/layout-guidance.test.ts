import { readFileSync } from 'node:fs'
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
  it('AC-002 settings says a row of three cards goes side by side from 1280 px and stacks below', () => {
    const settings = read('registry/layouts/settings/settings.md')
    expect(settings).toMatch(/three cards side by side from 1280 px/)
    expect(settings).toMatch(/stack/)
    expect(settings).toMatch(/billing/)
    expect(settings).not.toMatch(/from 768 px/)
    // What get_item and search_items give an agent along with the page.
    expect(meta('settings').regions.default).toMatch(/three cards side by side from 1280 px/)
  })

  it('AC-002 dashboard sends settings topics such as billing to settings', () => {
    const avoid = section(read('registry/layouts/dashboard/dashboard.md'), '## Avoid when')
    expect(avoid).toMatch(/billing/)
    expect(avoid).toContain('`settings`')
    expect(meta('dashboard').avoidWhen).toMatch(/billing[^.]*use settings/)
  })

  it('AC-002 both layouts move to a new patch version, since their published metadata changed', () => {
    expect(meta('settings').version).toBe('0.2.1')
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
