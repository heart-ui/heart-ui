import { execFileSync } from 'node:child_process'
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { run } from '../../cli/src/cli.ts'

const repo = fileURLToPath(new URL('../../..', import.meta.url))
const entry = join(repo, 'packages/mcp/src/index.ts')
const timeout = 120_000

type Result = { content: { type: string; text?: string }[]; isError?: boolean }

let scratch: string
let registry: string
let project: string
let client: Client

const screen = `<template>
  <ListFilters>
    <template #header><PageHeader title="Orders" /></template>
    <div style="color: red">Orders</div>
  </ListFilters>
</template>
`

beforeAll(async () => {
  scratch = realpathSync(mkdtempSync(join(tmpdir(), 'heart-ui-mcp-')))
  registry = join(scratch, 'registry')
  execFileSync(process.execPath, ['scripts/registry-build.ts', '--out', registry], { cwd: repo })
  project = join(scratch, 'project')
  const files: Record<string, string> = {
    'pages/orders.vue': screen,
    'pages/plain.vue': '<template>\n  <main><h1>Plain</h1></main>\n</template>\n',
    'notes.md': '# Notes\n',
    '..draft.vue': '<template>\n  <main><h1>Draft</h1></main>\n</template>\n',
  }
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(project, path)), { recursive: true })
    writeFileSync(join(project, path), text)
  }
  // Outside the project, and unreadable: reading it would fail differently from refusing it.
  writeFileSync(join(scratch, 'secret.vue'), '<template><p>secret</p></template>\n')
  chmodSync(join(scratch, 'secret.vue'), 0o000)
  symlinkSync(join(scratch, 'secret.vue'), join(project, 'pages/link.vue'))
  // A folder link out of the project: a missing file through it must not read as "No such file".
  symlinkSync(scratch, join(project, 'out'))
  symlinkSync(join(scratch, 'nothing.vue'), join(project, 'pages/dangling.vue'))

  client = new Client({ name: 'heart-ui-mcp-test', version: '0.0.0' })
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [entry, '--registry', registry],
      cwd: project,
      stderr: 'pipe',
    }),
  )
}, timeout)

afterAll(async () => {
  await client?.close()
  if (scratch) {
    chmodSync(join(scratch, 'secret.vue'), 0o600)
    rmSync(scratch, { recursive: true, force: true })
  }
})

async function call(name: string, args: Record<string, unknown> = {}): Promise<Result> {
  return (await client.callTool({ name, arguments: args })) as Result
}

const text = (result: Result, at = 0) => result.content[at]?.text ?? ''
const built = (path: string) => readFileSync(join(registry, path), 'utf8')
const item = (name: string) =>
  JSON.parse(built(`r/${name}.json`)) as {
    files: { path: string; content: string }[]
    meta?: { useWhen?: string }
  }

describe('MCP server', () => {
  it('AC-001 lists exactly the seven tools over stdio, each with an input schema', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'audit_screen',
      'get_install_command',
      'get_item',
      'get_item_source',
      'get_layout_rules',
      'get_tokens',
      'search_items',
    ])
    for (const tool of tools) {
      expect(tool.inputSchema.type, tool.name).toBe('object')
      expect(tool.description, tool.name).toBeTruthy()
    }
  })

  describe('AC-002 search_items', () => {
    type Hit = { name: string; type: string; description: string; useWhen?: string }
    const search = async (args: Record<string, unknown>) => {
      const result = await call('search_items', args)
      expect(result.isError, text(result)).toBeFalsy()
      return JSON.parse(text(result)) as Hit[]
    }

    it('AC-002 ranks list-filters first for "table with filters"', async () => {
      const hits = await search({ query: 'table with filters' })
      expect(hits[0]?.name).toBe('list-filters')
      expect(hits.length).toBeLessThanOrEqual(10)
      expect(hits[0]).toEqual({
        name: 'list-filters',
        type: 'registry:block',
        description: expect.any(String),
        useWhen: item('list-filters').meta?.useWhen,
      })
      for (const hit of hits) {
        expect(Object.keys(hit).sort()).toEqual(
          hit.useWhen === undefined
            ? ['description', 'name', 'type']
            : ['description', 'name', 'type', 'useWhen'],
        )
      }
    })

    it('AC-002 narrows by type and category', async () => {
      const components = await search({ query: 'table with filters', type: 'registry:ui' })
      expect(components.length).toBeGreaterThan(0)
      expect(components.every((hit) => hit.type === 'registry:ui')).toBe(true)
      const layouts = await search({ query: 'records', category: 'layout' })
      const index = JSON.parse(built('registry.json')) as {
        items: { name: string; categories?: string[] }[]
      }
      const layoutNames = index.items
        .filter((entry) => entry.categories?.includes('layout'))
        .map((entry) => entry.name)
      expect(layouts.length).toBeGreaterThan(0)
      expect(layouts.every((hit) => layoutNames.includes(hit.name))).toBe(true)
    })

    it('AC-002 returns an empty list when nothing matches', async () => {
      expect(await search({ query: 'zzqx quuxw' })).toEqual([])
    })
  })

  describe('AC-003 get_item and get_item_source', () => {
    it('AC-003 get_item returns the doc, the metadata without contents and the file paths', async () => {
      const result = await call('get_item', { name: 'button' })
      expect(result.isError, text(result)).toBeFalsy()
      expect(text(result, 0)).toBe(built('docs/button.md'))
      const meta = JSON.parse(text(result, 1)) as { name: string; files: unknown[] }
      expect(meta.name).toBe('button')
      expect(meta.files).toEqual(item('button').files.map((file) => file.path))
      expect(text(result, 1)).not.toContain(item('button').files[0]!.content.slice(0, 80))
    })

    it('AC-003 get_item_source returns every file as built', async () => {
      const result = await call('get_item_source', { name: 'dialog' })
      expect(result.isError, text(result)).toBeFalsy()
      expect(JSON.parse(text(result))).toEqual(
        item('dialog').files.map(({ path, content }) => ({ path, content })),
      )
    })

    it.each(['get_item', 'get_item_source'])('AC-003 %s names an unknown item', async (tool) => {
      const result = await call(tool, { name: 'no-such-item' })
      expect(result.isError).toBe(true)
      expect(text(result)).toContain('no-such-item')
    })

    it.each(['../registry', 'r/button', 'Button', 'a?b'])(
      'AC-003 refuses %s as a name before reading anything',
      async (name) => {
        const result = await call('get_item', { name })
        expect(result.isError).toBe(true)
        expect(text(result)).not.toMatch(/ENOENT|no such file/i)
      },
    )
  })

  describe('AC-004 get_install_command', () => {
    it('AC-004 returns the add command, in order, without repeats', async () => {
      const result = await call('get_install_command', { names: ['button', 'dialog', 'button'] })
      expect(result.isError, text(result)).toBeFalsy()
      expect(text(result)).toBe('npx heart-ui add button dialog')
    })

    it('AC-004 names every unknown item', async () => {
      const result = await call('get_install_command', { names: ['button', 'nope', 'nada'] })
      expect(result.isError).toBe(true)
      expect(text(result)).toContain('nope')
      expect(text(result)).toContain('nada')
      expect(text(result)).not.toContain('button')
    })
  })

  describe('AC-005 get_layout_rules and get_tokens', () => {
    it('AC-005 get_layout_rules returns the published layout rules', async () => {
      const result = await call('get_layout_rules')
      expect(result.isError, text(result)).toBeFalsy()
      expect(text(result)).toBe(built('docs/layout-rules.md'))
    })

    it('AC-005 get_tokens lists every token theme.css maps, with its utilities', async () => {
      const result = await call('get_tokens')
      expect(result.isError, text(result)).toBeFalsy()
      const rows = new Map(
        text(result)
          .split('\n')
          .map((line) => /^\| `(--h-[a-z0-9-]+)` \| (.+) \|$/.exec(line))
          .filter((match) => match !== null)
          .map((match) => [match[1]!, match[2]!]),
      )
      const css = readFileSync(join(repo, 'packages/theme/css/theme.css'), 'utf8')
      const mapped = new Set(
        css
          .split('\n')
          .filter((line) => !line.trim().startsWith('--default-'))
          .flatMap((line) => [...line.matchAll(/var\((--h-[a-z0-9-]+)/g)].map((m) => m[1]!)),
      )
      expect([...mapped].filter((token) => !rows.has(token))).toEqual([])
      expect(rows.get('--h-primary')).toContain('`bg-primary`')
      expect(rows.get('--h-control-md')).toContain('`h-control-md`')
      expect(rows.get('--h-radius-md')).toContain('`rounded-md`')
      expect(rows.get('--h-content-max')).toContain('`max-w-content-max`')
      expect(rows.get('--h-z-modal')).toContain('`z-modal`')
    })
  })

  describe('AC-006 audit_screen', () => {
    async function cli(paths: string[]) {
      const out: string[] = []
      const err: string[] = []
      await run(['audit', '--json', ...paths], {
        cwd: project,
        stdout: (line) => out.push(line),
        stderr: (line) => err.push(line),
      })
      return { out: out.join(''), err: err.join('') }
    }

    it('AC-006 returns what heart-ui audit --json prints', async () => {
      const paths = ['pages/orders.vue', 'pages/plain.vue']
      const result = await call('audit_screen', { paths })
      expect(result.isError, text(result)).toBeFalsy()
      expect(JSON.parse(text(result))).toEqual(JSON.parse((await cli(paths)).out))
    })

    it.each([
      ['a parent path', '../secret.vue'],
      ['an absolute path', 'ABSOLUTE'],
      ['a link that points out', 'pages/link.vue'],
    ])('AC-006 refuses %s outside the working folder without reading it', async (_kind, path) => {
      const shown = path === 'ABSOLUTE' ? join(scratch, 'secret.vue') : path
      const result = await call('audit_screen', { paths: ['pages/plain.vue', shown] })
      expect(result.isError).toBe(true)
      expect(text(result)).toContain('outside the project folder')
      expect(text(result)).not.toMatch(/Can't read|EACCES/)
    })

    it('AC-006 audits a project file whose name starts with two dots', async () => {
      const result = await call('audit_screen', { paths: ['..draft.vue'] })
      expect(result.isError, text(result)).toBeFalsy()
      expect(JSON.parse(text(result))).toEqual(JSON.parse((await cli(['..draft.vue'])).out))
    })

    it.each(['out/missing.vue', 'pages/dangling.vue'])(
      'AC-006 refuses %s, a missing file behind a link that points out',
      async (path) => {
        const result = await call('audit_screen', { paths: [path] })
        expect(result.isError).toBe(true)
        expect(text(result)).toContain('outside the project folder')
      },
    )

    it.each(['pages/missing.vue', 'notes.md'])(
      'AC-006 gives the CLI message for %s',
      async (path) => {
        const result = await call('audit_screen', { paths: [path] })
        expect(result.isError).toBe(true)
        const { err } = await cli([path])
        expect(err).toContain(text(result))
      },
    )
  })
})

describe('MCP server outside a project', () => {
  it.each([
    ['the filesystem root', '/'],
    ['the home folder', homedir()],
    ['a folder holding the home folder', dirname(homedir())],
  ])(
    'AC-006 refuses to audit when started in %s',
    async (_kind, cwd) => {
      const other = new Client({ name: 'heart-ui-mcp-test', version: '0.0.0' })
      await other.connect(
        new StdioClientTransport({
          command: process.execPath,
          args: [entry, '--registry', registry],
          cwd,
          stderr: 'pipe',
        }),
      )
      try {
        const result = (await other.callTool({
          name: 'audit_screen',
          arguments: { paths: [join(project, 'pages/plain.vue')] },
        })) as Result
        expect(result.isError).toBe(true)
        expect(text(result)).toContain('start it in the project folder')
      } finally {
        await other.close()
      }
    },
    timeout,
  )

  it(
    'AC-003 retries a registry index that failed to load',
    async () => {
      const broken = join(scratch, 'broken')
      mkdirSync(broken)
      writeFileSync(join(broken, 'registry.json'), '<html>Not found</html>')
      const other = new Client({ name: 'heart-ui-mcp-test', version: '0.0.0' })
      await other.connect(
        new StdioClientTransport({
          command: process.execPath,
          args: [entry, '--registry', broken],
          cwd: project,
          stderr: 'pipe',
        }),
      )
      try {
        const first = (await other.callTool({
          name: 'search_items',
          arguments: { query: 'button' },
        })) as Result
        expect(first.isError).toBe(true)
        expect(text(first)).toContain('registry.json')
        writeFileSync(join(broken, 'registry.json'), '{"items":{"name":"button"}}')
        const shape = (await other.callTool({
          name: 'search_items',
          arguments: { query: 'button' },
        })) as Result
        expect(shape.isError).toBe(true)
        expect(text(shape)).toContain('registry.json')
        writeFileSync(join(broken, 'registry.json'), built('registry.json'))
        const second = (await other.callTool({
          name: 'search_items',
          arguments: { query: 'button' },
        })) as Result
        expect(second.isError, text(second)).toBeFalsy()
        expect((JSON.parse(text(second)) as { name: string }[])[0]?.name).toBe('button')
      } finally {
        await other.close()
      }
    },
    timeout,
  )
})

it(
  'AC-006 audits when the home folder does not exist',
  async () => {
    const other = new Client({ name: 'heart-ui-mcp-test', version: '0.0.0' })
    await other.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [entry, '--registry', registry],
        cwd: project,
        env: { ...process.env, HOME: join(scratch, 'no-home') } as Record<string, string>,
        stderr: 'pipe',
      }),
    )
    try {
      const result = (await other.callTool({
        name: 'audit_screen',
        arguments: { paths: ['pages/plain.vue'] },
      })) as Result
      expect(result.isError, text(result)).toBeFalsy()
    } finally {
      await other.close()
    }
  },
  timeout,
)
