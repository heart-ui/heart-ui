import { readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, extname, relative, resolve, sep } from 'node:path'
import { auditSource, type CheckResult, hasHtmlTemplate, vueImports } from '../audit/checks.ts'
import { MAX_DEPTH, MAX_EXPRESSIONS, TooDeepError } from '../audit/scan.ts'
import type { Command, Io } from '../cli.ts'
import { CliError, escapeControls, printable } from '../errors.ts'

const extensions = new Set(['.vue', '.ts', '.tsx', '.mts', '.js', '.jsx', '.mjs'])
// Screens are small; the cap keeps a hostile file from holding the audit (or the MCP server) up.
const MAX_BYTES = 512 * 1024

/** The `audit` command: the screen checklist A1 to A9 (docs/agent-support.md). */
export function createAudit(): Command {
  return {
    summary: 'Check screen files against the Heart UI checklist (A1 to A9).',
    usage: 'heart-ui audit <file...> [--json]',
    options: {
      json: { type: 'boolean', description: 'Print the results as JSON.' },
    },
    run: (ctx) => audit(ctx.cwd, ctx.args, ctx.options.json === true, ctx.io),
  }
}

function read(path: string, shown: string): string {
  try {
    const stat = statSync(path)
    if (stat.isDirectory()) throw new CliError(`${shown} is a folder: name the files to audit.`, 2)
    // A device or pipe (a committed link to /dev/zero) would read forever or block.
    if (!stat.isFile()) throw new CliError(`Can't audit ${shown}: it is not a regular file.`, 2)
    if (stat.size > MAX_BYTES) {
      throw new CliError(`Can't audit ${shown}: it is larger than 512 KB.`, 2)
    }
    return readFileSync(path, 'utf8')
  } catch (error) {
    if (error instanceof CliError) throw error
    const code = (error as { code?: unknown }).code
    if (code === 'ENOENT') throw new CliError(`No such file: ${shown}.`, 2)
    if (code === 'EISDIR') throw new CliError(`${shown} is a folder: name the files to audit.`, 2)
    throw new CliError(`Can't read ${shown}.`)
  }
}

// A parent route or layout the user didn't name: read only a regular file, under the size cap,
// whose real path stays inside the project, so a committed symlink can't reach out or block.
function readInside(root: string): (path: string) => string | undefined {
  const realRoot = realpathSync(root)
  return (path) => {
    try {
      const real = realpathSync(path)
      if (real !== realRoot && !real.startsWith(realRoot + sep)) return undefined
      const stat = statSync(real)
      if (!stat.isFile() || stat.size > MAX_BYTES) return undefined
      return readFileSync(real, 'utf8')
    } catch {
      return undefined
    }
  }
}

type Input = { path: string; source: string; vue: boolean }

/**
 * The named `.vue` files that are parts of a named screen: reachable, through the value imports of
 * named `.vue` files, from a named `.vue` file no named `.vue` file imports. Scripts (an entry, a
 * router) never make a part, files that only import each other have no screen to answer for
 * them, and `App.vue`, `app.vue` and files under `pages/` are always screens. A relative path resolves from the importer; `@/` and `~/` resolve under `src/`, `app/` or
 * the project root, the folders those aliases name in Vite and Nuxt.
 */
function partsOf(inputs: Input[], root: string): Set<string> {
  const vues = new Set(inputs.filter((input) => input.vue).map((input) => input.path))
  const edges = new Map<string, string[]>()
  for (const input of inputs) {
    if (!input.vue) continue
    let specifiers: string[]
    try {
      specifiers = vueImports(input.source)
    } catch (error) {
      // The file's own audit reports it as too deep to read.
      if (error instanceof TooDeepError) continue
      throw error
    }
    const targets = specifiers.flatMap((specifier) => {
      const candidates = /^\.\.?\//.test(specifier)
        ? [resolve(dirname(input.path), specifier)]
        : /^[@~]\//.test(specifier)
          ? ['src', 'app', ''].map((folder) => resolve(root, folder, specifier.slice(2)))
          : []
      const target = candidates.find((path) => vues.has(path))
      return target && target !== input.path ? [target] : []
    })
    edges.set(input.path, targets)
  }
  const imported = new Set([...edges.values()].flat())
  // App.vue, app.vue and pages are screens whatever imports them, so a decoy that wraps one can't
  // make it a part and skip its checks.
  const isRoot = (path: string) =>
    /^app\.vue$/i.test(basename(path)) || relative(root, path).split(sep).includes('pages')
  const screens = [...vues].filter((path) => !imported.has(path) || isRoot(path))
  const reached = new Set<string>()
  const queue = [...screens]
  while (queue.length) {
    for (const next of edges.get(queue.shift()!) ?? []) {
      if (reached.has(next) || screens.includes(next)) continue
      reached.add(next)
      queue.push(next)
    }
  }
  return reached
}

/** What `heart-ui audit --json` prints: every check of every file. */
export type AuditReport = { ok: boolean; files: { file: string; checks: CheckResult[] }[] }

/** Audits the files at `args`, resolved against `cwd`; throws `CliError` for a file it can't audit. */
export function auditFiles(cwd: string, args: string[]): AuditReport {
  if (!args.length) throw new CliError('Name the files to audit: heart-ui audit <file...>.', 2)
  const inputs = args.map((arg) => {
    const path = resolve(cwd, arg)
    const shown = relative(cwd, path) || arg
    const extension = extname(path).toLowerCase()
    if (!extensions.has(extension)) {
      throw new CliError(`Can't audit ${shown}: only .vue, .ts and .js files.`, 2)
    }
    const source = read(path, shown)
    const vue = extension === '.vue'
    return { path, shown, source, vue }
  })

  const readFile = readInside(cwd)
  const parts = partsOf(inputs, cwd)
  const files: { file: string; checks: CheckResult[] }[] = inputs.map((input) => {
    try {
      if (input.vue && !hasHtmlTemplate(input.source)) {
        throw new CliError(`Can't audit ${input.shown}: its template is not HTML.`, 2)
      }
      const options = { vue: input.vue, root: cwd, readFile, part: parts.has(input.path) }
      return { file: input.shown, checks: auditSource(input.path, input.source, options) }
    } catch (error) {
      if (!(error instanceof TooDeepError)) throw error
      const why =
        error.reason === 'code'
          ? 'its code is nested too deeply to parse'
          : error.reason === 'expressions'
            ? `it holds more than ${MAX_EXPRESSIONS} template expressions`
            : error.reason === 'comments'
              ? 'its block comments sit on lines too long to parse in time'
              : `it nests deeper than ${MAX_DEPTH} levels`
      throw new CliError(`Can't audit ${input.shown}: ${why}.`, 2)
    }
  })
  const ok = files.every(({ checks }) => checks.every((check) => check.findings.length === 0))
  return { ok, files }
}

function audit(cwd: string, args: string[], json: boolean, io: Io): number {
  const report = auditFiles(cwd, args)
  const { files } = report
  const failures = files.flatMap(({ checks }) => checks.flatMap((check) => check.findings))
  const failing = files.filter(({ checks }) => checks.some((check) => !check.pass)).length

  if (json) {
    io.stdout(`${escapeControls(JSON.stringify(report))}\n`)
    return failures.length ? 1 : 0
  }
  for (const { file, checks } of files) {
    const lines = checks
      .flatMap((check) => check.findings.map((finding) => ({ ...finding, id: check.id })))
      .sort((a, b) => a.line - b.line)
    for (const finding of lines) {
      io.stdout(
        `${printable(file)}:${finding.line}  ${finding.id}  ${printable(finding.message)}\n`,
      )
    }
  }
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
  io.stdout(
    failures.length
      ? `${plural(failures.length, 'failure')} in ${failing} of ${plural(files.length, 'file')}.\n`
      : `No failures in ${plural(files.length, 'file')}.\n`,
  )
  return failures.length ? 1 : 0
}
