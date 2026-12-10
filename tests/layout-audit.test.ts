import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { demoFiles, registryDir } from '../apps/demo-files'
import { run } from '../packages/cli/src/cli.ts'
import { capture } from '../packages/cli/test/helpers/project.ts'

type Report = { ok: boolean; files: { checks: { id: string; pass: boolean }[] }[] }

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

// Recipe B: every layout and block demo is a screen that passes the audit (docs/agent-support.md).
async function audit(kind: 'layouts' | 'blocks', name: string) {
  const dir = join(registryDir, kind, name)
  const demo = readdirSync(dir).find((file) => file.endsWith('.demo.vue'))!
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'heart-ui-layout-audit-')))
  roots.push(root)
  writeFileSync(join(root, 'Screen.vue'), readFileSync(join(dir, demo), 'utf8'))
  const { io, out } = capture(root)
  const code = await run(['audit', '--json', 'Screen.vue'], io)
  const report = JSON.parse(out()) as Report
  const failed = report.files.flatMap((file) => file.checks.filter((check) => !check.pass))
  expect(failed.map((check) => check.id)).toEqual([])
  expect(code).toBe(0)
}

describe('layout demos', () => {
  const layouts = demoFiles().filter((entry) => entry.kind === 'layouts')

  it('include every layout built so far', () => {
    expect(layouts.map((entry) => entry.name).sort()).toEqual([
      'app-shell',
      'auth',
      'dashboard',
      'detail-page',
      'form-page',
      'list-detail',
      'list-filters',
      'settings',
    ])
  })

  it.each(layouts.map((entry) => entry.name))('pass heart-ui audit: %s', (name) =>
    audit('layouts', name),
  )
})

// A block's demo is a screen too: the block in the region of a layout it fits. Fixtures (no
// item.json, such as placeholder-block) are left out.
describe('block demos', () => {
  const blocks = demoFiles().filter(
    (entry) =>
      entry.kind === 'blocks' && existsSync(join(registryDir, 'blocks', entry.name, 'item.json')),
  )

  it('include every block built so far', () => {
    expect(blocks.map((entry) => entry.name).sort()).toEqual([
      'activity-feed',
      'breadcrumb-bar',
      'chart-card',
      'confirm-dialog',
      'error-state',
      'file-upload-panel',
      'filter-bar',
      'first-run-state',
      'form-section',
      'inline-edit-row',
      'no-results-state',
      'notification-list',
      'page-header',
      'profile-summary',
      'sign-in-card',
      'skeleton-page',
      'stats-row',
      'table-toolbar',
      'user-menu',
      'wizard-footer',
    ])
  })

  it.each(blocks.map((entry) => entry.name))('pass heart-ui audit: %s', (name) =>
    audit('blocks', name),
  )
})
