// The agent's `heart-ui` command: the built CLI, minus what would reach outside the project.
// Run as `node shim.ts <cli> <args...>`.
import { spawnSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Inside `cwd` by real path when it exists, so a link out of the project doesn't count as inside.
function insideProject(cwd: string, arg: string): boolean {
  const path = resolve(cwd, arg)
  const real = existsSync(path) ? realpathSync(path) : path
  const base = existsSync(cwd) ? realpathSync(cwd) : cwd
  const rel = relative(base, real)
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

/** Why the shim refuses `args` run in `cwd`, or undefined when the CLI may run them. */
export function shimRefusal(args: string[], cwd = process.cwd()): string | undefined {
  if (args.some((arg) => arg === '--cwd' || arg.startsWith('--cwd='))) {
    return 'heart-ui --cwd is not available here: run it in the project.'
  }
  if (args.some((arg) => arg === '--registry' || arg.startsWith('--registry='))) {
    return 'heart-ui --registry is not available here: the project is set up with its registry.'
  }
  const [command, ...rest] = args.filter((arg) => !arg.startsWith('-'))
  if (command === 'init') {
    return 'heart-ui init is not available here: the project is already set up.'
  }
  const outside = command === 'audit' ? rest.find((arg) => !insideProject(cwd, arg)) : undefined
  if (outside !== undefined) {
    return `heart-ui audit reads only the project's files, and ${outside} is outside the project.`
  }
  return undefined
}

const entry = process.argv[1]
if (entry && realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cli, ...args] = process.argv.slice(2)
  const refusal = shimRefusal(args)
  if (refusal) {
    process.stderr.write(`${refusal}\n`)
    process.exit(2)
  }
  const ran = spawnSync(process.execPath, [cli!, ...args], { stdio: 'inherit' })
  process.exit(ran.status ?? 1)
}
