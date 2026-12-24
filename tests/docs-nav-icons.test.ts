import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const root = join(import.meta.dirname, '..')

// The icon the demos give each destination the docs' sidebars name.
const fitting: Record<string, string> = {
  Overview: 'home',
  Customers: 'people',
  Orders: 'receipt',
  Invoices: 'receipt',
}

// The committed Markdown people read: the items' docs, the docs site's own pages and the guides.
// The site's component and layout pages are generated from the items' docs and not committed.
const shipped = () =>
  execFileSync('git', ['ls-files', 'registry/**/*.md', 'apps/docs/**/*.md', 'docs/*.md'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\n')
    .filter(Boolean)

it('gives each sidebar item in the docs an icon that fits it', () => {
  const found = new Set<string>()
  const wrong: string[] = []
  for (const file of shipped()) {
    const text = readFileSync(join(root, file), 'utf8')
    for (const block of text.matchAll(/```vue\n([\s\S]*?)```/g)) {
      const code = block[1]!
      for (const opening of code.matchAll(/<SidebarItem[\s>]/g)) {
        const rest = code.slice(opening.index)
        // An as-child item's child renders it, link and content alike: it has no leading slot.
        if (/^<SidebarItem\s[^>]*\bas-child\b/.test(rest)) continue
        const item =
          /^<SidebarItem[^>]*>\s*<template #leading><Icon name="([^"]+)"[^>]*\/><\/template>\s*([^<]*?)\s*<\/SidebarItem>/.exec(
            rest,
          )
        if (!item) {
          wrong.push(`${file}: ${rest.slice(0, rest.indexOf('</SidebarItem>') + 14)}`)
          continue
        }
        found.add(file)
        const [, icon, label] = item
        if (fitting[label!] !== icon)
          wrong.push(`${file}: ${label} → ${icon}, wants ${fitting[label!] ?? '(no entry)'}`)
      }
    }
  }
  expect(wrong).toEqual([])
  expect(found).toEqual(
    new Set([
      'apps/docs/start/building-a-screen.md',
      'registry/layouts/app-shell/app-shell.md',
      'registry/ui/sidebar/sidebar.md',
    ]),
  )
})
