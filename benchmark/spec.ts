import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

/** One element a screen must show: an ARIA role and the start of its accessible name. */
export type Element = { role: string; name: string }

/** A benchmark spec: what the scorer checks (frontmatter) and what the agent reads (body). */
export type Spec = { file: string; acceptedLayouts: string[]; mustInclude: Element[]; body: string }

/**
 * Reads a spec file. The frontmatter is YAML whose values are JSON: `acceptedLayouts: [...]` on
 * one line, and `mustInclude:` followed by one `  - {...}` line per element.
 */
export function readSpec(path: string): Spec {
  const file = basename(path)
  const text = readFileSync(path, 'utf8')
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text)
  if (!match) throw new Error(`${file}: no frontmatter`)
  const spec: Spec = { file, acceptedLayouts: [], mustInclude: [], body: match[2]! }
  let inList = false
  for (const line of match[1]!.split('\n')) {
    const entry = /^ {2}- (.+)$/.exec(line)
    if (entry && inList) {
      spec.mustInclude.push(JSON.parse(entry[1]!) as Element)
      continue
    }
    const pair = /^([A-Za-z]+):(?: (.+))?$/.exec(line)
    if (!pair) throw new Error(`${file}: unreadable frontmatter line ${line}`)
    inList = false
    if (pair[1] === 'acceptedLayouts' && pair[2] !== undefined) {
      spec.acceptedLayouts = JSON.parse(pair[2]) as string[]
    } else if (pair[1] === 'mustInclude' && pair[2] === undefined) inList = true
    else throw new Error(`${file}: unknown frontmatter key ${pair[1]}`)
  }
  return spec
}
