// pnpm benchmark [--spec <n> | --self-test]: see docs/agent-support.md#benchmark.
import {
  closeSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readdirSync,
  realpathSync,
  renameSync,
  writeSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { budgetUsd, model, runAgent, type AgentRun } from './agent.ts'
import { run, stopAll } from './process.ts'
import { buildTools, createProject, serve, shimFolder } from './project.ts'
import { redact, redactAll, resultsFile } from './results.ts'
import { conditions, passed, scoreProject, type Score } from './score.ts'
import { selfTest } from './self-test.ts'
import { readSpec } from './spec.ts'

const usage = 'Usage: pnpm benchmark [--spec <1-20> | --self-test]'

export type Args = { mode: 'all' } | { mode: 'spec'; spec: number } | { mode: 'self-test' }

/** Reads the command's arguments; throws with the usage line on anything else. */
export function parseArgs(argv: string[]): Args {
  if (argv.length === 0) return { mode: 'all' }
  if (argv.length === 1 && argv[0] === '--self-test') return { mode: 'self-test' }
  if (argv.length === 2 && argv[0] === '--spec' && /^\d+$/.test(argv[1]!)) {
    const spec = Number(argv[1])
    if (spec >= 1 && spec <= 20) return { mode: 'spec', spec }
  }
  throw new Error(usage)
}

const repo = join(import.meta.dirname, '..')
const specsFolder = join(import.meta.dirname, 'specs')
const resultsFolder = join(import.meta.dirname, 'results')

type SpecResult = AgentRun & { spec: number; file: string; pass: boolean; score: Score }

const failedAll = (reason: string): Score =>
  Object.fromEntries(conditions.map((name) => [name, { pass: false, reason }])) as Score

/**
 * Runs `step` for each file in turn. A step that throws becomes `failed(file, reason)`, and the
 * run goes on; `save` gets the results so far after every file.
 */
export async function runSpecs<R>(
  files: string[],
  step: (file: string) => Promise<R>,
  failed: (file: string, reason: string) => R,
  save: (results: R[]) => void,
): Promise<R[]> {
  const results: R[] = []
  for (const file of files) {
    let result: R
    try {
      result = await step(file)
    } catch (error) {
      result = failed(file, (error as Error).message.slice(0, 2000))
    }
    results.push(result)
    save(results)
  }
  return results
}

// Local date: a run is named for the maintainer's day, not UTC's.
function today() {
  const now = new Date()
  const two = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

async function benchmark(only?: number) {
  const files = readdirSync(specsFolder)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .filter((file) => only === undefined || Number(file.slice(0, 2)) === only)
  const tools = await buildTools()
  const bin = shimFolder(tools)
  const registry = await serve(tools.registry)
  const browser = await chromium.launch()
  const date = today()
  const commit = (await run('git', ['rev-parse', '--short', 'HEAD'], repo)).stdout.trim()
  const dirty = (await run('git', ['status', '--porcelain'], repo)).stdout.trim() !== ''
  mkdirSync(resultsFolder, { recursive: true })
  const out = resultsFile(resultsFolder, date, only)
  const paths = [tools.work, homedir()]
  const rate = (results: SpecResult[]) =>
    results.length ? results.filter((r) => r.pass).length / results.length : 0
  // Written after every spec, to a temp file renamed over the last, so an interrupted run keeps
  // what it scored.
  const save = (results: SpecResult[]) => {
    const record = {
      date,
      commit,
      dirty,
      model,
      budgetUsd,
      passRate: rate(results),
      specs: results,
    }
    const temp = join(dirname(out), `.${basename(out)}.tmp`)
    const fd = openSync(temp, 'w')
    try {
      writeSync(fd, `${JSON.stringify(redactAll(record, paths), null, 2)}\n`)
      fsyncSync(fd)
    } finally {
      closeSync(fd)
    }
    renameSync(temp, out)
    const last = results.at(-1)!
    const failing = conditions.filter((name) => !last.score[name].pass)
    const error = last.error ? `, ${redact(last.error, paths).slice(0, 200)}` : ''
    process.stdout.write(
      `${last.file}: ${last.pass ? 'pass' : `fail (${failing.join(', ')})`}, $${last.costUsd.toFixed(2)}${error}\n`,
    )
  }
  const number = (file: string) => Number(file.slice(0, 2))
  let results: SpecResult[]
  try {
    results = await runSpecs(
      files,
      async (file) => {
        const spec = readSpec(join(specsFolder, file))
        const root = await createProject(tools, registry.base, file.replace(/\.md$/, ''))
        const agent = await runAgent(root, spec, tools, bin)
        const score = await scoreProject(root, spec, tools.cli, browser)
        return { spec: number(file), file, pass: passed(score), score, ...agent }
      },
      (file, message) => {
        const reason = `The run failed: ${message}`
        return {
          spec: number(file),
          file,
          pass: false,
          score: failedAll(reason),
          costUsd: 0,
          durationMs: 0,
          summary: '',
          denied: [],
          error: reason,
        }
      },
      save,
    )
  } finally {
    await browser.close()
    registry.server.close()
  }
  const passRate = rate(results)
  const count = results.filter((result) => result.pass).length
  process.stdout.write(
    `Pass rate ${(passRate * 100).toFixed(0)}% (${count}/${results.length}). Results: ${out}\nThe projects are in ${tools.work}.\n`,
  )
}

async function main() {
  let args: Args
  try {
    args = parseArgs(process.argv.slice(2))
  } catch (error) {
    process.stderr.write(`${(error as Error).message}\n`)
    return 2
  }
  if (args.mode === 'self-test') return (await selfTest()) ? 0 : 1
  await benchmark(args.mode === 'spec' ? args.spec : undefined)
  return 0
}

// Compared by real path: run through a symlink, argv[1] and the module's URL differ.
const entry = process.argv[1]
if (entry && realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url))) {
  // Children lead their own process groups, so no signal reaches them by itself: every way out
  // ends them, a closed terminal and a crash included.
  for (const [signal, code] of [
    ['SIGINT', 130],
    ['SIGTERM', 143],
    ['SIGHUP', 129],
  ] as const) {
    process.once(signal, () => {
      stopAll()
      process.exit(code)
    })
  }
  process.on('exit', stopAll)
  main().then(
    (code) => {
      stopAll()
      process.exit(code)
    },
    (error: unknown) => {
      stopAll()
      process.stderr.write(
        `${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
      )
      process.exit(1)
    },
  )
}
