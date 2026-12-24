// Size budgets (docs/conventions.md, Checks): each component's demo bundle, without Vue and Reka UI,
// measured by size-limit against its budget in .size-limit.json.
// Usage: node scripts/size.ts [--item <name>] [--budgets]
// --budgets writes a budget for each component without one and drops those of removed ones,
// keeping the rest; with --item, it sets that one component's budget again.
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import fileSize from '@size-limit/file'
import sizeLimit from 'size-limit'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(repo, 'dist/size')
const configFile = join(repo, '.size-limit.json')

export type SizeCheck = { name: string; path: string; limit: string }

class SizeError extends Error {}

/** Every component: a `registry/ui` folder with a demo, other than `_` support folders. */
export function components(registry = join(repo, 'registry')) {
  const ui = join(registry, 'ui')
  return readdirSync(ui, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter(
      (name) =>
        !name.startsWith('_') &&
        readdirSync(join(ui, name)).some((file) => file.endsWith('.demo.vue')),
    )
    .sort()
}

// Vite and its Vue plugin are the playground's dependencies, not the root's: typed by the calls used.
type Vite = { build(config: object): Promise<unknown> }
async function playgroundVite() {
  const app = join(repo, 'apps/playground-vite')
  const appRequire = createRequire(join(app, 'package.json'))
  const load = async (name: string) =>
    (await import(pathToFileURL(appRequire.resolve(name)).href)) as Record<string, unknown>
  const vite = (await load('vite')) as unknown as Vite
  const vue = (await load('@vitejs/plugin-vue')).default as () => object
  return { vite, vue }
}

const external = (id: string) => id === 'vue' || id === 'reka-ui' || id.startsWith('reka-ui/')

/** Builds each component's demo, minified, with `vue` and `reka-ui` left as imports, to `<out>/<name>.js`. */
export async function bundle(names: string[], out = outDir) {
  // Vite and the Vue plugin compile for production only under NODE_ENV=production, read as they
  // load and build; unset or under Vitest (NODE_ENV=test) they keep development code.
  const callerEnv = process.env.NODE_ENV
  process.env.NODE_ENV = 'production'
  try {
    const { vite, vue } = await playgroundVite()
    await bundleEach(names, out, vite, vue, join(repo, 'registry'))
  } finally {
    if (callerEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = callerEnv
  }
}

async function bundleEach(
  names: string[],
  out: string,
  vite: Vite,
  vue: () => object,
  registry: string,
) {
  for (const name of names) {
    const folder = join(registry, 'ui', name)
    const demo = readdirSync(folder).find((file) => file.endsWith('.demo.vue'))
    if (!demo) throw new SizeError(`${name}: no demo in registry/ui/${name}`)
    await vite.build({
      configFile: false,
      root: repo,
      logLevel: 'warn',
      plugins: [vue()],
      // The aliases the registry imports with, as in the playground.
      resolve: {
        alias: {
          '@registry': registry,
          '@/lib': join(registry, 'lib'),
          '@/components/ui': join(registry, 'ui'),
        },
        dedupe: ['vue'],
      },
      build: {
        outDir: out,
        emptyOutDir: false,
        lib: { entry: join(folder, demo), formats: ['es'], fileName: () => `${name}.js` },
        // Vite keeps whitespace and annotations in an ES library for the app's bundler to use;
        // measure it minified as that app would ship it.
        rolldownOptions: { external, output: { minify: true, comments: false } },
      },
    })
  }
}

/** The file's size as size-limit measures it: Brotli, in bytes. */
export async function measure(file: string) {
  // Typed as `object`; it returns one result per check, here `[{ size }]`.
  const [result] = (await sizeLimit([fileSize], [file])) as { size: number }[]
  return result!.size
}

/** The measured size plus 10%, rounded up to 0.1 kB (size-limit's kB is 1000 B). */
export function budgetFor(bytes: number) {
  // In whole hundreds of bytes, so floating point (3000 * 1.1 = 3300.0000000000005) can't add a step.
  return `${(Math.ceil((bytes * 11) / 1000) / 10).toFixed(1)} kB`
}

/**
 * One check per component, in name order: a fresh budget for each one measured, the current
 * budget for the rest, so writing one never raises another.
 */
export function budgets(
  current: SizeCheck[],
  sizes: Record<string, number>,
  names: string[],
): SizeCheck[] {
  return [...names].sort().flatMap((name) => {
    if (sizes[name] !== undefined)
      return [{ name, path: `dist/size/${name}.js`, limit: budgetFor(sizes[name]) }]
    const kept = current.find((check) => check.name === name)
    return kept ? [kept] : []
  })
}

const limitBytes = (limit: string) => {
  const match = /^(\d+(?:\.\d+)?) kB$/.exec(limit)
  return match ? Math.round(Number(match[1]) * 1000) : undefined
}

/** What fails: a component over its budget, or with none. */
export function problems(checks: SizeCheck[], sizes: Record<string, number>) {
  const found: string[] = []
  for (const name of Object.keys(sizes).sort()) {
    const check = checks.find((each) => each.name === name)
    const limit = check && limitBytes(check.limit)
    if (!check) found.push(`${name}: no budget in .size-limit.json; run pnpm size:budgets`)
    // `size:budgets` keeps every existing entry, so a malformed one needs --item to be set again.
    else if (limit === undefined)
      found.push(
        `${name}: its budget ${JSON.stringify(check.limit)} isn't a size like "2.2 kB"; run pnpm size:budgets --item ${name}`,
      )
    else if (sizes[name]! > limit)
      found.push(
        `${name}: ${sizes[name]} B, over its ${check!.limit} budget; to raise it on purpose, run pnpm size:budgets --item ${name}`,
      )
  }
  return found
}

function readChecks(): SizeCheck[] {
  if (!existsSync(configFile)) return []
  const parsed = JSON.parse(readFileSync(configFile, 'utf8')) as unknown
  if (!Array.isArray(parsed)) throw new SizeError('.size-limit.json must be an array of checks')
  return parsed as SizeCheck[]
}

function parse(args: string[]) {
  let item: string | undefined
  let write = false
  for (let at = 0; at < args.length; at++) {
    if (args[at] === '--budgets') write = true
    else if (args[at] === '--item') {
      item = args[++at]
      if (!item || item.startsWith('--')) throw new SizeError('--item needs a component name')
    } else throw new SizeError(`unknown argument ${args[at]}; use [--item <name>] [--budgets]`)
  }
  return { item, write }
}

async function main(args: string[]) {
  const { item, write } = parse(args)
  const all = components()
  if (item && !all.includes(item))
    throw new SizeError(`no component named "${item}" in registry/ui`)
  const checks = readChecks()
  // Writing measures only what gets a fresh budget: the named component, else those without one.
  const names = !write
    ? item
      ? [item]
      : all
    : item
      ? [item]
      : all.filter((name) => !checks.some((check) => check.name === name))
  await bundle(names)
  const sizes: Record<string, number> = {}
  for (const name of names) sizes[name] = await measure(join(outDir, `${name}.js`))
  if (write) {
    writeFileSync(configFile, `${JSON.stringify(budgets(checks, sizes, all), null, 2)}\n`)
    process.stdout.write(
      names.length > 0
        ? `size: wrote budgets for ${names.join(', ')} to .size-limit.json\n`
        : 'size: every component has a budget; to raise one, pass --item <name>\n',
    )
    return
  }
  for (const name of names) {
    const limit = checks.find((check) => check.name === name)?.limit ?? 'no budget'
    process.stdout.write(`size: ${name} ${(sizes[name]! / 1000).toFixed(2)} kB / ${limit}\n`)
  }
  const found = problems(checks, sizes)
  if (found.length > 0) throw new SizeError(found.join('\n'))
}

// Real paths on both sides, so the script also runs when started through a symlink.
const entry = process.argv[1] && existsSync(process.argv[1]) ? realpathSync(process.argv[1]) : ''
if (entry === realpathSync(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    const message = error instanceof SizeError ? error.message : `failed: ${String(error)}`
    process.stderr.write(`size: ${message.split('\n').join('\nsize: ')}\n`)
    process.exit(1)
  })
}
