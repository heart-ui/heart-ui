// Writes the generated pages: an index and a page per item in components/, blocks/ and layouts/, each
// item's demo page in demo/, and guide/<name>.md (copied from docs/). Usage: node scripts/generate.ts
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { demoPath, docsItems, guides, siteFolders } from './items.ts'
import { guidePage, indexPage, renderPages } from './pages.ts'

const docs = join(import.meta.dirname, '..')
const repo = join(docs, '../..')
const kinds = [
  ['ui', 'Components'],
  ['blocks', 'Blocks'],
  ['layouts', 'Layouts'],
] as const
const rendered = kinds.map(([kind, title]) => ({
  kind,
  title,
  pages: renderPages(undefined, kind),
}))
for (const folder of [...Object.values(siteFolders), 'demo', 'guide']) {
  rmSync(join(docs, folder), { recursive: true, force: true })
  mkdirSync(join(docs, folder))
}
for (const { kind, title, pages } of rendered) {
  const folder = siteFolders[kind]
  writeFileSync(join(docs, folder, 'index.md'), indexPage(docsItems(undefined, kind), title))
  for (const page of pages) {
    writeFileSync(join(docs, folder, `${page.name}.md`), page.item)
    const demo = join(docs, `${demoPath({ kind, name: page.name }).slice(1)}.md`)
    mkdirSync(dirname(demo), { recursive: true })
    writeFileSync(demo, page.demoPage)
  }
}
for (const name of guides) {
  const source = readFileSync(join(repo, 'docs', `${name}.md`), 'utf8')
  writeFileSync(join(docs, 'guide', `${name}.md`), guidePage(source))
}
