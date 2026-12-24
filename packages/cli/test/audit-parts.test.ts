import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { run } from '../src/cli.ts'
import { capture } from './helpers/project.ts'

type Report = { files: { file: string; checks: { id: string; pass: boolean }[] }[] }

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

// A1 and A5 of each named file, after one audit of all of them.
async function screenChecks(files: Record<string, string>): Promise<Record<string, string>> {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'heart-ui-parts-')))
  roots.push(root)
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  const { io, out } = capture(root)
  await run(['audit', '--json', ...Object.keys(files)], io)
  const report = JSON.parse(out()) as Report
  return Object.fromEntries(
    report.files.map((file) => {
      const pass = (id: string) => file.checks.find((check) => check.id === id)!.pass
      return [file.file, pass('A1') && pass('A5') ? 'skipped' : 'checked']
    }),
  )
}

// A file whose root is no layout and whose list has no states: A1 and A5 fail when they run.
const vue = (imports = '') => `<script setup lang="ts">
${imports}
const rows = useRows()
</script>
<template>
  <ul><li v-for="row in rows" :key="row.id">{{ row.label }}</li></ul>
</template>
`

describe('audit: parts of a screen', () => {
  it('a part another named screen imports, and a part of that part, skip A1 and A5', async () => {
    expect(
      await screenChecks({
        'src/App.vue': vue(`import Chart from '@/components/Chart.vue'`),
        'src/components/Chart.vue': vue(`import Legend from './Legend.vue'`),
        'src/components/Legend.vue': vue(),
      }),
    ).toEqual({
      'src/App.vue': 'checked',
      'src/components/Chart.vue': 'skipped',
      'src/components/Legend.vue': 'skipped',
    })
  })

  it('App.vue, app.vue and pages are screens even when a named file imports them', async () => {
    // A decoy shell that nothing imports must not turn the real screen into its part.
    expect(
      await screenChecks({
        'src/Shell.vue': vue(`import App from './App.vue'`),
        'src/App.vue': vue(`import Chart from './Chart.vue'`),
        'src/Chart.vue': vue(),
      }),
    ).toEqual({ 'src/Shell.vue': 'checked', 'src/App.vue': 'checked', 'src/Chart.vue': 'skipped' })
    expect(
      await screenChecks({
        'Wrapper.vue': vue(`import App from './app.vue'\nimport Orders from './pages/orders.vue'`),
        'app.vue': vue(),
        'pages/orders.vue': vue(),
      }),
    ).toEqual({ 'Wrapper.vue': 'checked', 'app.vue': 'checked', 'pages/orders.vue': 'checked' })
  })

  it('a script that imports a screen (main.ts, a router) leaves its A1 and A5 on', async () => {
    expect(
      await screenChecks({
        'src/main.ts': `import App from './App.vue'\ncreateApp(App).mount('#app')\n`,
        'src/router.ts': `export const routes = [{ path: '/', component: () => import('./views/Home.vue') }]\n`,
        'src/App.vue': vue(),
        'src/views/Home.vue': vue(),
      }),
    ).toMatchObject({ 'src/App.vue': 'checked', 'src/views/Home.vue': 'checked' })
  })

  it('a type-only import makes no part', async () => {
    expect(
      await screenChecks({
        'src/App.vue': vue(`import type { Row } from './Table.vue'`),
        'src/Table.vue': vue(),
      }),
    ).toEqual({ 'src/App.vue': 'checked', 'src/Table.vue': 'checked' })
  })

  it('files that only import each other are all checked: no screen answers for them', async () => {
    expect(
      await screenChecks({
        'src/Panel.vue': vue(`import Chart from './Chart.vue'`),
        'src/Chart.vue': vue(`import Panel from '@/Panel.vue'`),
      }),
    ).toEqual({ 'src/Panel.vue': 'checked', 'src/Chart.vue': 'checked' })
  })

  it('an @/ import names one file under src/, not every file with the same ending', async () => {
    expect(
      await screenChecks({
        'src/App.vue': vue(`import Chart from '@/components/Chart.vue'`),
        'src/components/Chart.vue': vue(),
        'src/admin/components/Chart.vue': vue(),
      }),
    ).toEqual({
      'src/App.vue': 'checked',
      'src/components/Chart.vue': 'skipped',
      'src/admin/components/Chart.vue': 'checked',
    })
  })
})
