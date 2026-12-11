import { spawn, type ChildProcess } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { freePort } from '../apps/test-utils.ts'

const children = new Set<ChildProcess>()

// Each child leads its own process group, so killing the group also ends what it started (the
// agent's MCP server, a build's workers).
function kill(child: ChildProcess) {
  try {
    if (child.pid) process.kill(-child.pid, 'SIGKILL')
  } catch {
    child.kill('SIGKILL')
  }
}

/** Ends every child still running, so a failed or interrupted run leaves no build or port behind. */
export function stopAll() {
  for (const child of children) kill(child)
}

/**
 * The environment for code the agent wrote (its builds and previews): no secrets or tokens from
 * the maintainer's, and a HOME and cache of its own.
 */
export function scrubbedEnv(
  home: string,
  from: NodeJS.ProcessEnv = process.env,
): Record<string, string> {
  return {
    PATH: from.PATH ?? '/usr/bin:/bin',
    LANG: from.LANG ?? 'en_US.UTF-8',
    TMPDIR: from.TMPDIR ?? tmpdir(),
    CI: '1',
    HOME: home,
    XDG_CACHE_HOME: join(home, '.cache'),
  }
}

export type Ran = { code: number | null; stdout: string; output: string }

/**
 * Runs a command to its end. Rejects on a non-zero exit unless `allowFailure`; a timeout kills
 * it and counts as a failure.
 */
export function run(
  command: string,
  args: string[],
  cwd: string,
  options: {
    allowFailure?: boolean
    timeout?: number
    env?: Record<string, string>
    /** Replaces the inherited environment: for code the agent wrote. */
    baseEnv?: Record<string, string>
    input?: string
  } = {},
): Promise<Ran> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env: { ...(options.baseEnv ?? { ...process.env, CI: '1' }), ...options.env },
      stdio: [options.input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
      detached: true,
    })
    children.add(child)
    let stdout = ''
    let output = ''
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      kill(child)
    }, options.timeout ?? 600_000)
    child.stdout!.on('data', (chunk: Buffer) => {
      stdout += chunk
      output += chunk
    })
    child.stderr!.on('data', (chunk: Buffer) => (output += chunk))
    if (options.input !== undefined) child.stdin!.end(options.input)
    child.once('error', (error) => {
      clearTimeout(timer)
      children.delete(child)
      reject(error)
    })
    child.once('close', (code) => {
      clearTimeout(timer)
      children.delete(child)
      if (timedOut) output += `\nTimed out after ${(options.timeout ?? 600_000) / 1000} s.`
      const ran = { code: timedOut ? null : code, stdout, output }
      if (ran.code === 0 || options.allowFailure) resolve(ran)
      else reject(new Error(`${command} ${args.join(' ')} exited ${ran.code}:\n${output}`))
    })
  })
}

/** `vite preview` of a built project on a free loopback port, in `env`; `stop()` ends it. */
export async function startPreview(root: string, env: Record<string, string>) {
  const port = await freePort()
  const base = `http://127.0.0.1:${port}`
  const child = spawn(
    process.execPath,
    [
      join(root, 'node_modules/vite/bin/vite.js'),
      'preview',
      '--port',
      String(port),
      '--strictPort',
      '--host',
      '127.0.0.1',
    ],
    { cwd: root, env, detached: true },
  )
  children.add(child)
  child.once('exit', () => children.delete(child))
  let log = ''
  child.stdout.on('data', (chunk: Buffer) => (log += chunk))
  child.stderr.on('data', (chunk: Buffer) => (log += chunk))
  const deadline = Date.now() + 60_000
  for (;;) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`vite preview exited (${child.exitCode ?? child.signalCode}): ${log}`)
    }
    if (Date.now() > deadline) {
      kill(child)
      throw new Error(`vite preview did not answer in 60 s: ${log}`)
    }
    try {
      const response = await fetch(base, { signal: AbortSignal.timeout(2_000) })
      await response.body?.cancel()
      if (response.ok) return { base, stop: () => kill(child) }
    } catch {
      // Not up yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
}
