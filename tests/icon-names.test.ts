import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { fluent } from '../registry/lib/icon/sets/fluent'

it('the Icon doc comment lists every name in the set', () => {
  const source = readFileSync(join(import.meta.dirname, '../registry/lib/icon/icon.ts'), 'utf8')
  const comment = /\/\*\*([\s\S]*?)\*\//.exec(source)![1]!
  const listed = /internal icon name: ([\s\S]*?)\. Decorative/
    .exec(comment)![1]!
    .replace(/\s*\*\s*/g, ' ')
    .split(/,\s*|\s+or\s+/)
    .map((name) => name.trim())
  expect(listed.sort()).toEqual(Object.keys(fluent).sort())
})
