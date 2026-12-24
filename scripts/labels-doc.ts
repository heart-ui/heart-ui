// Writes docs/labels.md: every `*Label` prop in the items' API snapshots, with its default.
// `pnpm registry:api` writes it with the snapshots, and its check fails while the page is stale;
// `pnpm docs:labels` writes the page alone.
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..')
const kinds = ['ui', 'blocks', 'layouts'] as const

type Prop = { name: string; default?: string; description?: string }
type Api = { name: string; components: { name: string; props: Prop[] }[] }

// A table cell: one line, its pipes escaped.
const cell = (text: string) => text.replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim()
// Prose in a cell: tags escaped outside code spans, since VitePress compiles the page as a template.
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const prose = (text: string) => escapeOutsideCode(cell(text))

/** `line` with `& < >` escaped outside its code spans, read as Markdown reads them. */
// A backtick run opens a span only when a later run of the same length closes it; an unmatched
// run is plain text, so what follows it is escaped too.
export function escapeOutsideCode(line: string) {
  let out = ''
  let plain = 0
  let at = 0
  while (at < line.length) {
    if (line[at] !== '`') {
      at++
      continue
    }
    let end = at
    while (line[end] === '`') end++
    const run = end - at
    let close = line.indexOf('`', end)
    while (close !== -1) {
      let stop = close
      while (line[stop] === '`') stop++
      if (stop - close === run) break
      close = line.indexOf('`', stop)
    }
    if (close === -1) {
      at = end
      continue
    }
    out += escape(line.slice(plain, at)) + line.slice(at, close + run)
    at = plain = close + run
  }
  return out + escape(line.slice(plain))
}
// Code in a cell: a default such as `'Close'`, in backticks that its own backticks can't end.
const code = (text: string) =>
  text.includes('`') ? `\`\` ${cell(text)} \`\`` : `\`${cell(text)}\``

/** The labels page, from every API snapshot under `registry/`. */
export function labelsDoc(registry = join(repo, 'registry')) {
  const rows: string[] = []
  for (const kind of kinds) {
    const dir = join(registry, kind)
    if (!existsSync(dir)) continue
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name, `${name}.api.json`)
      if (name.startsWith('_') || !existsSync(path)) continue
      const api = JSON.parse(readFileSync(path, 'utf8')) as Api
      for (const component of api.components)
        for (const prop of component.props)
          if (/[a-z0-9]Label$/.test(prop.name))
            rows.push(
              `| [\`${api.name}\`](../registry/${kind}/${name}/${name}.md) | \`${component.name}\` | \`${prop.name}\` | ${prop.default === undefined ? '' : code(prop.default)} | ${prose(prop.description ?? '')} |`,
            )
    }
  }
  return [
    '# Label props',
    '',
    'Every word Heart UI writes on its own comes from a prop named `*Label`, with an English',
    'default. Pass your own text to translate an item or change its words; nothing else in an',
    'item is fixed text. This list is generated from the API snapshots by `pnpm registry:api`.',
    '',
    '| Item | Component | Prop | Default | What it names |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n')
}

// Real paths on both sides, so the script also runs when started through a symlink.
const entry = process.argv[1] && existsSync(process.argv[1]) ? realpathSync(process.argv[1]) : ''
if (entry === realpathSync(fileURLToPath(import.meta.url))) {
  writeFileSync(join(repo, 'docs/labels.md'), labelsDoc())
  process.stdout.write('docs:labels: wrote docs/labels.md\n')
}
