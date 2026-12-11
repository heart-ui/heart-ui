// pnpm benchmark --self-test: hand-built screens, one passing and one failing per condition,
// scored against self-test/spec.md. No agent runs and no results file is written.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { chromium } from 'playwright'
import { run } from './process.ts'
import { buildTools, createProject, serve } from './project.ts'
import { conditions, scoreProject, type Score } from './score.ts'
import { readSpec } from './spec.ts'

const folder = join(import.meta.dirname, 'self-test')

// Replaces `from` in the passing screen once, so each failing screen differs by one change.
function change(source: string, edits: [string, string][]): string {
  return edits.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) throw new Error(`Self-test edit not found once: ${from}`)
    return text.replace(from, to)
  }, source)
}

type Screen = {
  name: string
  fails?: (typeof conditions)[number]
  /** Text the failing condition's reason must hold, so the failure comes from the change. */
  because: string[]
  source: string
  /** More files of the screen, under the project. */
  files?: Record<string, string>
}

function screens(): Screen[] {
  const pass = readFileSync(join(folder, 'PassingScreen.vue'), 'utf8')
  return [
    { name: 'passing', because: [], source: pass },
    {
      name: 'console error at mount',
      fails: 'render',
      because: ['Self-test: an error at mount.'],
      source: change(pass, [
        ["import { computed, ref } from 'vue'", "import { computed, onMounted, ref } from 'vue'"],
        [
          'const loading = ref(false)',
          "onMounted(() => console.error('Self-test: an error at mount.'))\nconst loading = ref(false)",
        ],
      ]),
    },
    {
      name: 'raw value',
      fails: 'audit',
      because: ['A2'],
      source: change(pass, [['class="w-full md:max-w-sm"', 'class="mt-[3px] w-full md:max-w-sm"']]),
    },
    {
      name: 'image with no name',
      fails: 'axe',
      because: ['role-img-alt'],
      source: change(pass, [
        [
          '<h1 class="text-2xl font-semibold">Customers</h1>',
          '<h1 class="text-2xl font-semibold">Customers</h1>\n          <div role="img"></div>',
        ],
      ]),
    },
    {
      name: 'detail-page layout',
      fails: 'layout',
      because: ['detail-page is not one of list-filters'],
      source: change(pass, [
        [
          "import { ListFilters } from '@/layouts/list-filters'",
          "import { DetailPage } from '@/layouts/detail-page'",
        ],
        ['<ListFilters :loading="loading">', '<DetailPage>'],
        ['</ListFilters>', '</DetailPage>'],
        ['<template #filters>', '<template #summary>'],
        ['<template #data>', '<template #main>'],
      ]),
    },
    {
      name: 'missing required button',
      fails: 'mustInclude',
      because: ['button "Add customer"'],
      source: change(pass, [['>Add customer</Button>', '>New customer</Button>']]),
    },
    {
      name: 'error thrown at mount',
      fails: 'render',
      because: ['Self-test: an error thrown at mount.'],
      source: change(pass, [
        ["import { computed, ref } from 'vue'", "import { computed, onMounted, ref } from 'vue'"],
        [
          'const loading = ref(false)',
          "onMounted(() => {\n  throw new Error('Self-test: an error thrown at mount.')\n})\nconst loading = ref(false)",
        ],
      ]),
    },
    {
      name: 'nothing rendered',
      fails: 'render',
      because: ['#app is empty'],
      source: change(pass, [['<AppShell>', '<AppShell v-if="shown.length < 0">']]),
    },
    {
      name: 'required button hidden',
      fails: 'mustInclude',
      because: ['button "Add customer"'],
      source: change(pass, [
        ['<Button variant="primary">', '<Button v-show="loading" variant="primary">'],
      ]),
    },
    // Last: its extra file stays in the project.
    {
      name: 'raw value in another file of the screen',
      fails: 'audit',
      because: ['src/parts/SearchHint.vue:2 A2'],
      source: change(pass, [
        [
          "import { Skeleton } from '@/components/ui/skeleton'",
          "import { Skeleton } from '@/components/ui/skeleton'\nimport SearchHint from './parts/SearchHint.vue'",
        ],
        [
          'class="w-full md:max-w-sm"\n        />',
          'class="w-full md:max-w-sm"\n        />\n        <SearchHint />',
        ],
      ]),
      files: {
        'src/parts/SearchHint.vue':
          '<template>\n  <p class="mt-[3px] text-muted-foreground">Search by name.</p>\n</template>\n',
      },
    },
  ]
}

/** True when every screen scores as expected; prints one line per screen. */
export async function selfTest(): Promise<boolean> {
  const spec = readSpec(join(folder, 'spec.md'))
  const tools = await buildTools()
  const registry = await serve(tools.registry)
  const browser = await chromium.launch()
  let ok = true
  try {
    const root = await createProject(tools, registry.base, 'self-test')
    await run(
      process.execPath,
      [
        tools.cli,
        'add',
        'app-shell',
        'list-filters',
        'detail-page',
        'alert',
        'button',
        'empty-state',
        'input',
        'skeleton',
        'table',
      ],
      root,
      { env: { XDG_CACHE_HOME: join(tools.work, 'cache') }, timeout: 300_000 },
    )
    for (const screen of screens()) {
      writeFileSync(join(root, 'src/App.vue'), screen.source)
      for (const [path, text] of Object.entries(screen.files ?? {})) {
        mkdirSync(dirname(join(root, path)), { recursive: true })
        writeFileSync(join(root, path), text)
      }
      const score: Score = await scoreProject(root, spec, tools.cli, browser)
      const wrong = conditions.filter((name) => {
        if (name === screen.fails) {
          const reason = score[name].reason ?? ''
          return score[name].pass || !screen.because.every((text) => reason.includes(text))
        }
        // A screen that doesn't render can't be checked in the page: axe and the roles. Audit and
        // layout read its source, so they still have to pass.
        if (screen.fails === 'render' && (name === 'axe' || name === 'mustInclude')) return false
        return !score[name].pass
      })
      ok &&= wrong.length === 0
      process.stdout.write(
        `${wrong.length ? 'WRONG' : 'ok   '} ${screen.name}: ${conditions.map((name) => `${name} ${score[name].pass ? 'pass' : 'fail'}`).join(', ')}\n`,
      )
      for (const name of wrong) {
        process.stdout.write(`      ${name}: ${score[name].reason ?? 'passed, but should fail'}\n`)
      }
    }
  } finally {
    await browser.close()
    registry.server.close()
  }
  process.stdout.write(ok ? 'Self-test passed.\n' : 'Self-test failed.\n')
  return ok
}
