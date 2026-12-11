import { existsSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Where a run's results go: `<date>.json` for a full run (`-2`, `-3`… when that day already has
 * one), `<date>-spec-<n>.json` for one spec, which a later run of that spec replaces.
 */
export function resultsFile(folder: string, date: string, spec: number | undefined): string {
  if (spec !== undefined) return join(folder, `${date}-spec-${spec}.json`)
  let path = join(folder, `${date}.json`)
  for (let n = 2; existsSync(path); n++) path = join(folder, `${date}-${n}.json`)
  return path
}

/** `text` with the work folder shown as `<work>` and the home folder as `~`. */
export function redact(text: string, [work, home]: string[]): string {
  let out = text
  if (work) out = out.split(work).join('<work>')
  if (home) out = out.split(home).join('~')
  return out
}

/** Every string in `value` redacted, for the results file. */
export function redactAll<T>(value: T, paths: string[]): T {
  return JSON.parse(
    JSON.stringify(value, (_, item: unknown) =>
      typeof item === 'string' ? redact(item, paths) : item,
    ),
  ) as T
}
