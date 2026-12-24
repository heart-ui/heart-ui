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
import { budgetUsd, limitReached, model, runAgent, type AgentRun } from './agent.ts'
import { run, stopAll } from './process.ts'
import { buildTools, createProject, serve, shimFolder } from './project.ts'
import { redact, redactAll, resultsFile } from './results.ts'
import { conditions, passed, scoreProject, type Score } from './score.ts'
import { selfTest } from './self-test.ts'
import { readSpec } from './spec.ts'

type Outcome = { file: string; pass: boolean; costUsd: number; error?: string }

/**
 * Why a run must stop after its last result, if it must: the agent hit the usage limit, or two
 * sessions in a row ended in an error at no cost, which a limit worded in a way `limitReached`
 * doesn't know looks like. Either way the specs left would fail for the maintainer's quota.
 */
export function stopReason(results: Outcome[]): string | undefined {
  const [before, last] = results.slice(-2)
  if (!last) return undefined
  if (limitReached(last))
    return `${last.file}: the agent hit the usage limit, so this is not a full run`
  if (results.length >= 2 && silent(before) && silent(last)) {
    return `${last.file}: two sessions in a row ended in an error at no cost, likely the usage limit, so this is not a full run`
  }
  return undefined
}

// A session that ended in an error at no cost, unless the error is the runner's own.
const silent = (result?: Outcome) =>
  !!result?.error && result.costUsd === 0 && !result.error.startsWith('The run failed:')

/** The share of specs that passed, leaving out any the usage limit cut off before it scored them. */
export function scoredRate(results: Outcome[]): number {
  // The two silent sessions that stop a run are the fallback's limit: left out like a known one.
  const fallback = !results.some(limitReached) && stopReason(results) !== undefined ? 2 : 0
  const scored = results
    .slice(0, results.length - fallback)
    .filter((result) => !limitReached(result))
  return scored.length ? scored.filter((result) => result.pass).length / scored.length : 0
}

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
 * run goes on; `save` gets the results so far after every file. The run ends early after a
 * result `stop` holds true for.
 */
export async function runSpecs<R>(
  files: string[],
  step: (file: string) => Promise<R>,
  failed: (file: string, reason: string) => R,
  save: (results: R[]) => void,
  stop: (result: R) => boolean = () => false,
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
    if (stop(result)) break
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
  try {
    return await recordRun(
      files,
      async (file) => {
        const spec = readSpec(join(specsFolder, file))
        const root = await createProject(tools, registry.base, file.replace(/\.md$/, ''))
        const agent = await runAgent(root, spec, tools, bin)
        const score = await scoreProject(root, spec, tools.cli, browser)
        return { spec: number(file), file, pass: passed(score), score, ...agent }
      },
      resultsFile(resultsFolder, date, only),
      { date, commit, dirty },
      tools.work,
    )
  } finally {
    await browser.close()
    registry.server.close()
  }
}

const number = (file: string) => Number(file.slice(0, 2))

/**
 * Runs each spec through `step`, writing the results so far to `out` after every one, and returns
 * the exit code: 1 when a usage limit stopped the run. `work` is the projects' folder.
 */
export async function recordRun(
  files: string[],
  step: (file: string) => Promise<SpecResult>,
  out: string,
  header: { date: string; commit: string; dirty: boolean },
  work: string,
) {
  const paths = [work, homedir()]
  // Written after every spec, to a temp file renamed over the last, so an interrupted run keeps
  // what it scored.
  // What save last wrote, which the stop check reads: save runs before it after each spec.
  let done: SpecResult[] = []
  const save = (results: SpecResult[]) => {
    done = results
    const reason = stopReason(results)
    const record = {
      ...header,
      model,
      budgetUsd,
      passRate: scoredRate(results),
      ...(reason ? { stopped: reason } : {}),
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
  const results = await runSpecs(
    files,
    step,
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
    () => stopReason(done) !== undefined,
  )
  const reason = stopReason(results)
  if (reason) {
    process.stdout.write(
      `Stopped at ${reason}. Run it again once the limit resets. Results so far: ${out}\n`,
    )
    return 1
  }
  const passRate = scoredRate(results)
  const count = results.filter((result) => result.pass).length
  process.stdout.write(
    `Pass rate ${(passRate * 100).toFixed(0)}% (${count}/${results.length}). Results: ${out}\nThe projects are in ${work}.\n`,
  )
  return 0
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
  return benchmark(args.mode === 'spec' ? args.spec : undefined)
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
