import { readFile } from 'node:fs/promises'
import { lstatSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, parse, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fromJsonSchema, type JsonSchemaType, McpServer } from '@modelcontextprotocol/server'
import { auditFiles } from '../../cli/src/commands/audit.ts'
import type { Source } from './registry.ts'
import { type IndexItem, search } from './search.ts'
import { tokenTable } from './tokens.ts'

const NAME_PATTERN = '^[a-z0-9]+(?:-[a-z0-9]+)*$'
const itemName = new RegExp(NAME_PATTERN)

type Text = { content: { type: 'text'; text: string }[]; isError?: boolean }
type RegistryFile = { path: string; content?: string }
type RegistryItem = IndexItem & { files?: RegistryFile[] } & Record<string, unknown>

const optional = (value: unknown, check: (value: unknown) => boolean) =>
  value === undefined || check(value)
const isString = (value: unknown) => typeof value === 'string'
const isStringRecord = (value: unknown) =>
  typeof value === 'object' && value !== null && Object.values(value).every(isString)

// Search reads these fields as text, so a malformed index fails the load instead of a search.
function isIndexItem(value: unknown): value is IndexItem {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  const meta = entry.meta as Record<string, unknown> | undefined
  return (
    typeof entry.name === 'string' &&
    itemName.test(entry.name) &&
    typeof entry.type === 'string' &&
    optional(entry.title, isString) &&
    optional(entry.description, isString) &&
    optional(entry.categories, (list) => Array.isArray(list) && list.every(isString)) &&
    optional(meta, (m) => typeof m === 'object' && m !== null) &&
    optional(meta?.useWhen, isString) &&
    optional(meta?.avoidWhen, isString) &&
    optional(meta?.regions, isStringRecord)
  )
}

function exists(path: string): boolean {
  try {
    lstatSync(path)
    return true
  } catch {
    return false
  }
}

// The home folder may not exist (HOME=/nonexistent); then its spelling stands for it.
function realHome(): string {
  try {
    return realpathSync(homedir())
  } catch {
    return resolve(homedir())
  }
}

const text = (...parts: string[]): Text => ({
  content: parts.map((part) => ({ type: 'text', text: part })),
})

// A failure reaches the agent as an `isError` result in plain words, and the server keeps running.
async function answer(work: () => Promise<Text> | Text): Promise<Text> {
  try {
    return await work()
  } catch (error) {
    return { ...text(error instanceof Error ? error.message : 'Unexpected error.'), isError: true }
  }
}

const object = (properties: Record<string, JsonSchemaType>, required: string[] = []) =>
  fromJsonSchema({ type: 'object', properties, required, additionalProperties: false })
const nameProperty: JsonSchemaType = {
  type: 'string',
  pattern: NAME_PATTERN,
  description: 'An item name.',
}

/** The Heart UI MCP server: registry reads from `source`, audits inside `root`. */
export function createServer(source: Source, root: string): McpServer {
  const server = new McpServer({ name: 'heart-ui', version: '0.1.0-alpha.0' })

  let index: Promise<IndexItem[]> | undefined
  // Loaded once; a failed load isn't kept, so the next call tries again.
  function items(): Promise<IndexItem[]> {
    index ??= (async () => {
      const raw = await source.read('registry.json')
      if (raw === undefined) throw new Error(`${source.label} has no registry.json.`)
      const parsed = parseJson(raw, 'registry.json')
      const list = (parsed as { items?: unknown } | null)?.items
      if (!Array.isArray(list) || !list.every(isIndexItem)) {
        throw new Error(`registry.json in ${source.label} is not a registry index.`)
      }
      return list
    })().catch((error: unknown) => {
      index = undefined
      throw error
    })
    return index
  }

  async function read(path: string): Promise<string> {
    const found = await source.read(path)
    if (found === undefined) throw new Error(`${source.label} has no ${path}.`)
    return found
  }

  function parseJson(raw: string, path: string): unknown {
    try {
      return JSON.parse(raw)
    } catch {
      throw new Error(`${path} in ${source.label} is not valid JSON.`)
    }
  }

  async function item(name: string): Promise<RegistryItem> {
    if (!itemName.test(name)) throw new Error(`"${name}" is not an item name.`)
    if (!(await items()).some((entry) => entry.name === name)) {
      throw new Error(`No item named "${name}". Find one with search_items.`)
    }
    const found = parseJson(await read(`r/${name}.json`), `r/${name}.json`)
    if (
      typeof found !== 'object' ||
      found === null ||
      !Array.isArray((found as RegistryItem).files)
    ) {
      throw new Error(`r/${name}.json in ${source.label} is not a registry item.`)
    }
    return found as RegistryItem
  }

  server.registerTool(
    'search_items',
    {
      title: 'Search Heart UI items',
      description:
        'Find components, blocks and layouts by what they do. Returns up to ten, best first, with when to use each. Search before writing new UI.',
      inputSchema: object(
        {
          query: { type: 'string', minLength: 1, description: 'What the UI should do.' },
          type: { type: 'string', description: 'Only this type, such as registry:block.' },
          category: { type: 'string', description: 'Only this category, such as layout.' },
        },
        ['query'],
      ),
      annotations: { readOnlyHint: true },
    },
    (args) =>
      answer(async () => {
        const { query, type, category } = args as {
          query: string
          type?: string
          category?: string
        }
        return text(JSON.stringify(search(await items(), query, { type, category }), null, 2))
      }),
  )

  server.registerTool(
    'get_item',
    {
      title: 'Read a Heart UI item',
      description:
        "An item's doc (its props, slots, rules and examples), its metadata and its file paths.",
      inputSchema: object({ name: nameProperty }, ['name']),
      annotations: { readOnlyHint: true },
    },
    (args) =>
      answer(async () => {
        const { name } = args as { name: string }
        const found = await item(name)
        const doc =
          (await source.read(`docs/${name}.md`)) ??
          `${name} has no doc: it is shared code the items import.`
        const metadata = { ...found, files: (found.files ?? []).map((file) => file.path) }
        return text(doc, JSON.stringify(metadata, null, 2))
      }),
  )

  server.registerTool(
    'get_item_source',
    {
      title: "Read a Heart UI item's source",
      description: 'Every file of an item, with its path, as `heart-ui add` would write it.',
      inputSchema: object({ name: nameProperty }, ['name']),
      annotations: { readOnlyHint: true },
    },
    (args) =>
      answer(async () => {
        const found = await item((args as { name: string }).name)
        const files = (found.files ?? []).map(({ path, content }) => ({ path, content }))
        return text(JSON.stringify(files, null, 2))
      }),
  )

  server.registerTool(
    'get_install_command',
    {
      title: 'Install Heart UI items',
      description: 'The `heart-ui add` command that copies these items into the project.',
      inputSchema: object(
        { names: { type: 'array', items: nameProperty, minItems: 1, maxItems: 100 } },
        ['names'],
      ),
      annotations: { readOnlyHint: true },
    },
    (args) =>
      answer(async () => {
        const names = [...new Set((args as { names: string[] }).names)]
        const known = new Set((await items()).map((entry) => entry.name))
        const unknown = names.filter((name) => !known.has(name))
        if (unknown.length) {
          const list = unknown.map((name) => `"${name}"`).join(', ')
          throw new Error(`No item named ${list}. Find them with search_items.`)
        }
        return text(`npx heart-ui add ${names.join(' ')}`)
      }),
  )

  server.registerTool(
    'get_layout_rules',
    {
      title: 'Heart UI layout rules',
      description: 'The rules every screen follows: page structure, regions, states and spacing.',
      annotations: { readOnlyHint: true },
    },
    () => answer(async () => text(await read('docs/layout-rules.md'))),
  )

  let tokens: Promise<string> | undefined
  server.registerTool(
    'get_tokens',
    {
      title: 'Heart UI tokens',
      description: 'The semantic tokens and the Tailwind utilities that read them.',
      annotations: { readOnlyHint: true },
    },
    () =>
      answer(async () => {
        tokens ??= readFile(fileURLToPath(import.meta.resolve('@heart-ui/theme/theme.css')), 'utf8')
          .then(tokenTable)
          .catch((error: unknown) => {
            tokens = undefined
            throw error
          })
        return text(await tokens)
      }),
  )

  const lexicalRoot = resolve(root)
  const realRoot = realpathSync(root)
  const within = (base: string, path: string) =>
    path === base || path.startsWith(base.endsWith(sep) ? base : base + sep)
  // An agent names these files, so one can be talked into naming any file: only the project's.
  // The spelling is checked first, so an outside path is never touched; then the real location of
  // the deepest part that exists, so a link can't lead out, even to a file that isn't there.
  function inside(path: string): boolean {
    const target = resolve(lexicalRoot, path)
    if (!within(lexicalRoot, target)) return false
    let existing = target
    let rest = ''
    for (;;) {
      try {
        return within(realRoot, join(realpathSync(existing), rest))
      } catch (error) {
        const code = (error as { code?: unknown }).code
        if (code !== 'ENOENT' && code !== 'ENOTDIR') return false
        // There but unresolvable: a dangling link, whose target could be anywhere.
        if (code === 'ENOENT' && exists(existing)) return false
        const parent = dirname(existing)
        if (parent === existing) return false
        rest = join(basename(existing), rest)
        existing = parent
      }
    }
  }
  // Started in /, the home folder or above it (some clients do), the "project" would be every file.
  const unbounded = parse(realRoot).root === realRoot || within(realRoot, realHome())

  server.registerTool(
    'audit_screen',
    {
      title: 'Audit Heart UI screens',
      description:
        'Check screen files against the Heart UI checklist (A1 to A8), as `heart-ui audit --json` does. Paths are relative to the project folder.',
      inputSchema: object(
        {
          paths: {
            type: 'array',
            items: { type: 'string', minLength: 1 },
            minItems: 1,
            maxItems: 50,
          },
        },
        ['paths'],
      ),
      annotations: { readOnlyHint: true },
    },
    (args) =>
      answer(() => {
        if (unbounded) {
          throw new Error(
            `audit_screen audits a project's files, but the server was started in ${realRoot}: start it in the project folder.`,
          )
        }
        const { paths } = args as { paths: string[] }
        const outside = paths.filter((path) => !inside(path))
        if (outside.length) {
          throw new Error(
            `${outside.join(', ')}: outside the project folder; audit only the project's files.`,
          )
        }
        return text(JSON.stringify(auditFiles(root, paths)))
      }),
  )

  return server
}
