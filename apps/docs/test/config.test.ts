import type { DefaultTheme } from 'vitepress'
import { describe, expect, it } from 'vitest'
import config from '../.vitepress/config.ts'
import { docsItems } from '../scripts/items.ts'
import { indexPage } from '../scripts/pages.ts'

const theme = config.themeConfig as DefaultTheme.Config
const sidebar = (theme.sidebar as Record<string, DefaultTheme.SidebarItem[]>)['/blocks/'] ?? []
const group = (text: string) => sidebar.find((entry) => entry.text === text)
const editLink = (filePath: string) => {
  const pattern = theme.editLink?.pattern
  if (typeof pattern !== 'function') throw new Error('editLink.pattern is not a function')
  return pattern({ filePath } as Parameters<typeof pattern>[0])
}
const edit = 'https://github.com/heart-ui/heart-ui/edit/main/'

describe('the site config', () => {
  it('P2-54 AC-003 lists blocks and layouts: index pages, sidebar groups and edit links', () => {
    for (const [kind, title, sample] of [
      ['blocks', 'Blocks', 'page-header'],
      ['layouts', 'Layouts', 'dashboard'],
    ] as const) {
      const items = docsItems(undefined, kind)
      const index = indexPage(items, title)
      expect(index).toMatch(
        new RegExp(`^---\\ntitle: ${title}\\neditLink: false\\n---\\n\\n# ${title}\\n`),
      )
      for (const item of items) expect(index, item.name).toContain(`](./${item.name}): `)

      const entry = group(title)
      expect(entry?.link).toBe(`/${kind}/`)
      expect(entry?.items?.map((link) => link.link)).toEqual(
        items.map((item) => `/${kind}/${item.name}`),
      )
      for (const path of ['/components/', '/start/', '/guide/', `/${kind}/`]) {
        expect(Object.keys(theme.sidebar ?? {}), path).toContain(path)
      }
      expect(editLink(`${kind}/${sample}.md`)).toBe(
        `${edit}registry/${kind}/${sample}/${sample}.md`,
      )
    }
    expect(editLink('components/button.md')).toBe(`${edit}registry/ui/button/button.md`)
    expect(editLink('guide/tokens.md')).toBe(`${edit}docs/tokens.md`)
    expect(editLink('start/mcp-server.md')).toBe(`${edit}apps/docs/start/mcp-server.md`)
  })
})
