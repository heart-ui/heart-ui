import { join } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { describe, expect, it } from 'vitest'
import { siteLinks } from '../.vitepress/links.ts'
import { allDocsItems, sitePages } from '../scripts/items.ts'

// Its own file: VitePress keeps the first renderer a process creates, with the pages it was given.
const pages = sitePages(allDocsItems())
const md = await createMarkdownRenderer(join(import.meta.dirname, '..'), {
  config: (instance) => instance.use(siteLinks, { pages }),
})
const render = (source: string, relativePath: string) => md.render(source, { relativePath })

describe('links between every kind of item', () => {
  it('P2-54 AC-004 turns a link to a block or layout spec into its page', () => {
    expect(pages).toContainEqual({
      source: 'registry/blocks/page-header/page-header.md',
      file: 'blocks/page-header.md',
      url: '/blocks/page-header',
    })
    expect(pages).toContainEqual({
      source: 'registry/layouts/dashboard/dashboard.md',
      file: 'layouts/dashboard.md',
      url: '/layouts/dashboard',
    })
    expect(
      render('[header](../../blocks/page-header/page-header.md)', 'layouts/dashboard.md'),
    ).toContain('<a href="/blocks/page-header.html">header</a>')
    expect(render('[stats](../stats-row/stats-row.md#data)', 'blocks/page-header.md')).toContain(
      '<a href="/blocks/stats-row.html#data">stats</a>',
    )
    expect(render('[button](../../ui/button/button.md)', 'blocks/page-header.md')).toContain(
      '<a href="/components/button.html">button</a>',
    )
    expect(
      render('[shell](../registry/layouts/app-shell/app-shell.md)', 'guide/layout-rules.md'),
    ).toContain('<a href="/layouts/app-shell.html">shell</a>')
  })
})
