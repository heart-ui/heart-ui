import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { fluent } from '../registry/lib/icon/sets/fluent'

const registry = join(import.meta.dirname, '../registry')

// Each sidebar destination in the demos, and the icon that shows what it is.
const fitting: Record<string, string> = {
  Overview: 'home',
  Customers: 'people',
  Orders: 'receipt',
  Invoices: 'receipt',
  Expenses: 'money',
  Quotes: 'document',
  Projects: 'folder',
  Settings: 'settings',
  'New quote': 'add',
}

function demoNavItems() {
  const items: { file: string; label: string; icon: string }[] = []
  const unread: string[] = []
  for (const kind of ['ui', 'blocks', 'layouts'])
    for (const name of readdirSync(join(registry, kind)).filter((entry) =>
      statSync(join(registry, kind, entry)).isDirectory(),
    ))
      for (const file of readdirSync(join(registry, kind, name)).filter((f) =>
        f.endsWith('.vue'),
      )) {
        const at = `${kind}/${name}/${file}`
        const text = readFileSync(join(registry, kind, name, file), 'utf8')
        // The entries of each list a sidebar item is drawn from, each a label with its icon.
        for (const loop of text.matchAll(
          /<SidebarItem\s+v-for="(\w+) in (\w+)"[^>]*>\s*<template #leading><Icon :name="\1\.icon"/g,
        )) {
          const list = new RegExp(`const ${loop[2]} = \\[([^\\]]*)\\]`).exec(text)
          if (!list) {
            unread.push(`${at}: no list named ${loop[2]}`)
            continue
          }
          for (const entry of list[1]!.matchAll(/\{[^}]*\}/g)) {
            const match = /^\{ label: '([^']+)', icon: '([^']+)'/.exec(entry[0])
            if (match) items.push({ file: at, label: match[1]!, icon: match[2]! })
            else unread.push(`${at}: ${entry[0]}`)
          }
        }
        // Every item is drawn from such a list, or written out: its text, or for a list of
        // them (`{{ project }}`) its link, `#projects` for Projects.
        for (const opening of text.matchAll(/<SidebarItem[\s>]/g)) {
          const rest = text.slice(opening.index)
          const listed =
            /^<SidebarItem\s+v-for="(\w+) in \w+"[^>]*>\s*<template #leading><Icon :name="(\w+)\.icon"/.exec(
              rest,
            )
          if (listed && listed[1] === listed[2]) continue
          const written =
            /^<SidebarItem[^>]*?\shref="#([\w-]+)"[^>]*>\s*<template #leading><Icon name="([^"]+)"[^>]*\/><\/template>\s*([^<]*?)\s*<\/SidebarItem>/.exec(
              rest,
            )
          if (!written) {
            unread.push(`${at}: ${rest.slice(0, rest.indexOf('</SidebarItem>') + 14)}`)
            continue
          }
          const [, link, icon, label] = written
          items.push({
            file: at,
            label: label!.startsWith('{{') ? link![0]!.toUpperCase() + link!.slice(1) : label!,
            icon: icon!,
          })
        }
      }
  return { items, unread }
}

it('gives each sidebar destination in the demos an icon that fits it', () => {
  const { items, unread } = demoNavItems()
  expect(unread, 'sidebar items this test cannot read').toEqual([])
  expect(items.length).toBeGreaterThan(50)
  const wrong = items
    .filter((item) => fitting[item.label] !== item.icon)
    .map(
      (item) =>
        `${item.file}: ${item.label} → ${item.icon}, wants ${fitting[item.label] ?? '(no entry)'}`,
    )
  expect(wrong).toEqual([])
})

it('has every fitting icon in the set', () => {
  for (const icon of new Set(Object.values(fitting)))
    expect(Object.keys(fluent), icon).toContain(icon)
})
