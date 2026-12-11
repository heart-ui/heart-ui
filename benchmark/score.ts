import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve, sep } from 'node:path'
import type { Browser, Page } from 'playwright'
import { run, scrubbedEnv, startPreview } from './process.ts'
import type { Spec } from './spec.ts'

/** One pass condition's result; `reason` says why it failed. */
export type Condition = { pass: boolean; reason?: string }

/** The five pass conditions of agent-support.md, in its order. */
export type Score = {
  render: Condition
  audit: Condition
  axe: Condition
  layout: Condition
  mustInclude: Condition
}

export const conditions = ['render', 'audit', 'axe', 'layout', 'mustInclude'] as const

const widths = [375, 768, 1280]
const require = createRequire(import.meta.url)

/**
 * An accessible name that equals `name` or starts with it at a word boundary, ignoring case:
 * "Unread 35" matches "Unread", and "Unread" doesn't match "Read".
 */
export function namePattern(name: string): RegExp {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${escaped}(?=$|[\\s\\p{P}])`, 'iu')
}

// heart-ui.json's aliases as folders under src/ (`@/layouts` is `src/layouts`). `layouts` is
// required, and every alias must be `@/` and a path, so a broken config can't hide the screen.
function itemFolders(root: string): Record<string, string> {
  const config = JSON.parse(readFileSync(join(root, 'heart-ui.json'), 'utf8')) as {
    aliases?: Record<string, unknown>
  }
  const folders: Record<string, string> = {}
  for (const kind of ['ui', 'blocks', 'layouts', 'lib']) {
    const alias = config.aliases?.[kind]
    if (alias === undefined && kind !== 'layouts') continue
    if (typeof alias !== 'string' || !/^@\/[\w-]+(?:\/[\w-]+)*$/.test(alias)) {
      throw new Error(`heart-ui.json has no usable aliases.${kind}.`)
    }
    folders[kind] = join(root, alias.replace(/^@\//, 'src/'))
  }
  return folders
}

const inside = (folder: string, path: string) => path === folder || path.startsWith(folder + sep)

// The screen's own files: everything under src/ with these extensions, outside the item folders.
function screenFiles(root: string, extensions: RegExp): string[] {
  const items = Object.values(itemFolders(root))
  return readdirSync(join(root, 'src'), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && extensions.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((file) => !items.some((folder) => inside(folder, file)))
}

const withoutComments = (source: string) =>
  source.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g, '$1')

/** The layouts the screen imports, by alias or by relative path into the layouts folder. */
export function layoutsUsed(root: string): string[] {
  const layouts = itemFolders(root).layouts!
  const used = new Set<string>()
  for (const file of screenFiles(root, /\.(vue|[cm]?[jt]sx?)$/)) {
    const source = withoutComments(readFileSync(file, 'utf8'))
    for (const match of source.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g)) {
      const specifier = match[1]!
      const target = specifier.startsWith('@/')
        ? join(root, 'src', specifier.slice(2))
        : specifier.startsWith('.')
          ? resolve(dirname(file), specifier)
          : undefined
      if (target && inside(layouts, target) && target !== layouts) {
        used.add(relative(layouts, target).split(sep)[0]!)
      }
    }
  }
  return [...used]
}

/** Passes when, leaving out the app shell that frames every screen, one accepted layout is used. */
export function layoutCondition(used: string[], accepted: string[]): Condition {
  const chosen = [...new Set(used)].filter((name) => name !== 'app-shell')
  if (chosen.length === 0) return { pass: false, reason: 'The screen uses no layout.' }
  if (chosen.length > 1) {
    return {
      pass: false,
      reason: `The screen uses ${chosen.length} layouts: ${chosen.join(', ')}.`,
    }
  }
  return accepted.includes(chosen[0]!)
    ? { pass: true }
    : { pass: false, reason: `${chosen[0]} is not one of ${accepted.join(', ')}.` }
}

async function audit(root: string, cli: string, env: Record<string, string>): Promise<Condition> {
  const files = screenFiles(root, /\.vue$/).map((file) => relative(root, file))
  if (!files.length) return { pass: false, reason: 'No .vue files in the screen.' }
  const result = await run(process.execPath, [cli, 'audit', '--json', ...files], root, {
    allowFailure: true,
    baseEnv: env,
    timeout: 120_000,
  })
  try {
    const report = JSON.parse(result.stdout) as {
      files: {
        file: string
        checks: { id: string; findings: { line: number; message: string }[] }[]
      }[]
    }
    const findings = report.files.flatMap(({ file, checks }) =>
      checks.flatMap(({ id, findings }) =>
        findings.map(({ line, message }) => `${file}:${line} ${id} ${message}`),
      ),
    )
    return findings.length ? { pass: false, reason: findings.join('\n') } : { pass: true }
  } catch {
    return { pass: false, reason: `heart-ui audit failed: ${result.output.slice(0, 2000)}` }
  }
}

/**
 * `step`, or a rejection naming `what` after `ms`: in-page steps share the event loop with the
 * screen's own scripts, and one that never yields must not hang the run.
 */
export function withTimeout<T>(step: Promise<T>, what: string, ms = 60_000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  return Promise.race([
    step,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${what} took over ${ms / 1000} s.`)), ms)
    }),
  ]).finally(() => clearTimeout(timer))
}

async function axe(page: Page): Promise<Condition> {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  const violations = await page.evaluate(async () => {
    const result = await (
      window as unknown as {
        axe: { run: () => Promise<{ violations: { id: string; nodes: unknown[] }[] }> }
      }
    ).axe.run()
    return result.violations.map(({ id, nodes }) => `${id} (${nodes.length})`)
  })
  return violations.length ? { pass: false, reason: violations.join(', ') } : { pass: true }
}

async function mustInclude(page: Page, spec: Spec): Promise<Condition> {
  const missing: string[] = []
  for (const { role, name } of spec.mustInclude) {
    const found = await page
      .getByRole(role as Parameters<Page['getByRole']>[0], { name: namePattern(name) })
      .filter({ visible: true })
      .count()
    if (found === 0) missing.push(`${role} "${name}"`)
  }
  return missing.length
    ? { pass: false, reason: `Missing: ${missing.join(', ')}.` }
    : { pass: true }
}

// A step that threw: its condition fails with the error.
async function attempt(step: () => Promise<Condition>): Promise<Condition> {
  try {
    return await step()
  } catch (error) {
    return { pass: false, reason: (error as Error).message.slice(0, 2000) }
  }
}

const notRendered: Condition = { pass: false, reason: 'The screen did not render.' }

/**
 * Scores the project at `root` against `spec`: builds it, previews it at each width, and runs
 * the five conditions. `cli` is the built heart-ui CLI. The build and preview run the agent's
 * code, so they get a scrubbed environment with a HOME of their own.
 */
export async function scoreProject(
  root: string,
  spec: Spec,
  cli: string,
  browser: Browser,
): Promise<Score> {
  const home = `${root}-home`
  mkdirSync(home, { recursive: true })
  const env = scrubbedEnv(home)
  const layout = await attempt(async () => layoutCondition(layoutsUsed(root), spec.acceptedLayouts))
  const audited = await attempt(() => audit(root, cli, env))
  const built = await run(
    process.execPath,
    [join(root, 'node_modules/vite/bin/vite.js'), 'build'],
    root,
    { allowFailure: true, timeout: 300_000, baseEnv: env },
  )
  if (built.code !== 0) {
    const reason = `vite build failed: ${built.output.slice(-2000)}`
    return {
      render: { pass: false, reason },
      audit: audited,
      axe: notRendered,
      layout,
      mustInclude: notRendered,
    }
  }
  let preview: Awaited<ReturnType<typeof startPreview>> | undefined
  const pages: Page[] = []
  try {
    preview = await startPreview(root, env)
    const problems: string[] = []
    let wide: Page | undefined
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 900 } })
      pages.push(page)
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`${width} px: ${message.text()}`)
      })
      page.on('pageerror', (error) => problems.push(`${width} px: ${error.message}`))
      await page.goto(preview.base, { waitUntil: 'networkidle', timeout: 60_000 })
      // A moment past networkidle, for errors a mount's first tick logs.
      await page.waitForTimeout(1_000)
      const empty = await withTimeout(
        page.evaluate(() => !document.querySelector('#app')?.children.length),
        'Reading #app',
      )
      if (empty) problems.push(`${width} px: #app is empty.`)
      if (width === 1280) wide = page
    }
    const render: Condition = problems.length
      ? { pass: false, reason: problems.join('\n').slice(0, 4000) }
      : { pass: true }
    return {
      render,
      audit: audited,
      axe: await attempt(() => withTimeout(axe(wide!), 'axe')),
      layout,
      mustInclude: await attempt(() => withTimeout(mustInclude(wide!, spec), 'The role checks')),
    }
  } catch (error) {
    const reason = (error as Error).message.slice(0, 2000)
    return {
      render: { pass: false, reason },
      audit: audited,
      axe: notRendered,
      layout,
      mustInclude: notRendered,
    }
  } finally {
    await Promise.all(pages.map((page) => page.close().catch(() => undefined)))
    preview?.stop()
  }
}

/** Passes when every condition passes. */
export const passed = (score: Score) => conditions.every((name) => score[name].pass)
