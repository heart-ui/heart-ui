// What the landing page states about the library, read from the repo at build time so it matches what ships:
// the number of published components, the theme presets, the CLI's version and the audit checklist.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineLoader } from 'vitepress'
import { agentsBlock } from '../../../../packages/cli/src/agents.ts'
import { docsItems } from '../../scripts/items.ts'

const repo = join(import.meta.dirname, '../../../..')
const read = (...path: string[]) => readFileSync(join(repo, ...path), 'utf8')

export interface LandingData {
  version: string
  components: number
  themes: { name: string; primary: string; radius: number; density: string; shadow: string }[]
  checks: { id: string; text: string }[]
  /** The hero panel's files: what `init` writes into AGENTS.md, and the top of a component's source. */
  agents: string
  button: string
}

declare const data: LandingData
export { data }

/** AGENTS.md as `init` writes it for a Vite app with the default aliases, from the title to the rules. */
function agents() {
  const block = agentsBlock(
    {
      framework: 'vite',
      css: 'src/style.css',
      aliases: {
        ui: '@/components/ui',
        blocks: '@/components/blocks',
        layouts: '@/components/layouts',
        lib: '@/lib',
      },
      iconSet: 'fluent',
      registries: {},
    },
    (alias) => alias.replace(/^@\//, 'src/'),
    // The panel stops before the rules, so the API index after them doesn't matter here.
    '',
  )
  const start = block.indexOf('# Heart UI')
  const end = block.indexOf('## Rules')
  if (start < 0 || end < 0) throw new Error('landing: AGENTS.md block has no title or rules')
  return block.slice(start, end).trim()
}

/** Button.vue from its first line to the end of its props. */
function button() {
  const source = read('registry/ui/button/Button.vue')
  const end = source.indexOf('}\n', source.indexOf('interface ButtonProps'))
  if (end < 0) throw new Error('landing: Button.vue has no ButtonProps')
  return source.slice(0, end + 1)
}

/** The rows of the audit checklist table in docs/agent-support.md, with code spans kept as text. */
function checks() {
  const doc = read('docs/agent-support.md')
  const rows = [...doc.matchAll(/^\| `(A\d+)` \| (.+?) \|$/gm)].map(([, id, text]) => ({
    id: id as string,
    text: (text as string).replaceAll('`', ''),
  }))
  if (rows.length === 0) throw new Error('landing: no audit checks in docs/agent-support.md')
  return rows
}

export default defineLoader({
  watch: [
    '../../../../registry/ui/*/item.json',
    '../../../../registry/themes/*.json',
    '../../../../packages/cli/package.json',
    '../../../../docs/agent-support.md',
    '../../../../packages/cli/src/agents.ts',
    '../../../../registry/ui/button/Button.vue',
  ],
  load(): LandingData {
    const themesDir = join(repo, 'registry/themes')
    const themes = readdirSync(themesDir)
      .filter((file) => file.endsWith('.json'))
      .map(
        (file) =>
          JSON.parse(readFileSync(join(themesDir, file), 'utf8')) as LandingData['themes'][number],
      )
      // The default preset first, the rest by name.
      .sort(
        (a, b) =>
          Number(b.name === 'default') - Number(a.name === 'default') ||
          a.name.localeCompare(b.name),
      )
      .map(({ name, primary, radius, density, shadow }) => ({
        name,
        primary,
        radius,
        density,
        shadow,
      }))
    return {
      version: (JSON.parse(read('packages/cli/package.json')) as { version: string }).version,
      components: docsItems().length,
      themes,
      checks: checks(),
      agents: agents(),
      button: button(),
    }
  },
})
