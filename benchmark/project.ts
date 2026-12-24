import {
  chmodSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, normalize, relative, sep } from 'node:path'
import { run } from './process.ts'

const repo = join(import.meta.dirname, '..')
const template = join(repo, 'tests/cli-e2e/templates/vite')

/** The built pieces a run uses: the CLI, the MCP server and the registry build. */
export type Tools = { cli: string; mcp: string; registry: string; work: string }

/**
 * A new folder for a run's projects, named by its real path: macOS's temp folder is behind a
 * symlink, and the agent's file tools resolve it, so the allowlist's `//<root>/src/**` must too.
 */
export function workFolder(): string {
  return workFolderIn(realpathSync(tmpdir()))
}

/**
 * A new folder for a run's projects under `base`. The agent's file rules hold the path in their
 * text as a pattern, so only plain characters are accepted (letters, digits, `_`, `.`, `/`, `-`):
 * a glob character would widen them, and `(`, `)`, `,` or a space would break the rule text.
 */
export function workFolderIn(base: string): string {
  if (!/^[\w./-]+$/.test(base)) {
    const glob = /[*?[\]{}!\\]/.test(base) ? 'glob characters' : 'characters'
    throw new Error(
      `The temp folder ${base} holds ${glob} the agent's file rules can't hold. Set TMPDIR to a plain path.`,
    )
  }
  return mkdtempSync(join(base, 'heart-ui-benchmark-'))
}

/** Builds the registry, the CLI and the MCP server from this checkout. */
export async function buildTools(): Promise<Tools> {
  await run('pnpm', ['registry:build'], repo)
  await run('pnpm', ['--dir', 'packages/cli', 'run', 'build'], repo)
  await run('pnpm', ['--dir', 'packages/mcp', 'run', 'build'], repo)
  const work = workFolder()
  return {
    cli: join(repo, 'packages/cli/dist/index.mjs'),
    mcp: join(repo, 'packages/mcp/dist/index.mjs'),
    registry: join(repo, 'dist/registry'),
    work,
  }
}

const types: Record<string, string> = { '.json': 'application/json', '.md': 'text/markdown' }

/** Serves a folder over plain http on loopback, which the CLI accepts as a registry. */
export function serve(folder: string): Promise<{ server: Server; base: string }> {
  const server = createServer((request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://x').pathname)
      const path = normalize(join(folder, pathname))
      if (!path.startsWith(folder + sep)) return response.writeHead(403).end()
      const body = readFileSync(path)
      response.writeHead(200, {
        'content-type': types[extname(path)] ?? 'application/octet-stream',
      })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      resolve({ server, base: `http://127.0.0.1:${port}` })
    })
  })
}

// The agent's `pnpm build` runs code it wrote under src/ (a Tailwind plugin, a Vite import), so
// the build gets an empty environment: PATH (with node_modules/.bin) and a HOME of its own.
const buildScript = (home: string) => `env -i PATH="$PATH" HOME=${quoted(home)} CI=1 vite build`

// A path as one shell word: single-quoted, with any single quote closed, escaped and reopened.
const quoted = (path: string) => `'${path.replaceAll("'", "'\\''")}'`

/** A `heart-ui` command on PATH for the agent: the built CLI behind shim.ts's refusals. */
export function shimFolder(tools: Tools): string {
  const bin = join(tools.work, 'bin')
  mkdirSync(bin, { recursive: true })
  const shim = join(bin, 'heart-ui')
  const guard = join(import.meta.dirname, 'shim.ts')
  writeFileSync(
    shim,
    `#!/bin/sh\nexec ${quoted(process.execPath)} ${quoted(guard)} ${quoted(tools.cli)} "$@"\n`,
  )
  chmodSync(shim, 0o755)
  return bin
}

/**
 * A fresh project from the committed Vite template, installed and set up with `heart-ui init`
 * against the served registry. Its `src/App.vue` is an empty page for the agent to replace.
 */
export async function createProject(tools: Tools, registryBase: string, name: string) {
  const root = join(tools.work, name)
  cpSync(template, root, {
    recursive: true,
    filter: (path) => !relative(template, path).split(sep).includes('node_modules'),
  })
  writeFileSync(join(root, 'src/App.vue'), '<template>\n  <main></main>\n</template>\n')
  // The template is built by the e2e test directly; the agent is told `pnpm build` must pass.
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as Record<
    string,
    unknown
  >
  writeFileSync(
    join(root, 'package.json'),
    `${JSON.stringify({ ...manifest, scripts: { build: buildScript(`${root}-agent-home`) } }, null, 2)}\n`,
  )
  await run('pnpm', ['install', '--frozen-lockfile', '--prefer-offline'], root, {
    timeout: 300_000,
  })
  await run(
    process.execPath,
    [tools.cli, 'init', '--yes', '--registry', `${registryBase}/r/{name}.json`],
    root,
    { env: { XDG_CACHE_HOME: join(tools.work, 'cache') } },
  )
  return root
}
