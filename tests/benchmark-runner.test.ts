import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Browser } from 'playwright'
import { describe, expect, it, vi } from 'vitest'
import { allowedTools } from '../benchmark/agent.ts'
import { run, scrubbedEnv, startPreview } from '../benchmark/process.ts'
import { redact, resultsFile } from '../benchmark/results.ts'
import { parseArgs, runSpecs } from '../benchmark/run.ts'
import {
  layoutCondition,
  layoutsUsed,
  namePattern,
  scoreProject,
  withTimeout,
} from '../benchmark/score.ts'
import { shimRefusal } from '../benchmark/shim.ts'
import { readSpec } from '../benchmark/spec.ts'

// The scorer's processes are faked, so a test can see the environment each one is given.
vi.mock('../benchmark/process.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../benchmark/process.ts')>()),
  run: vi.fn(),
  startPreview: vi.fn(),
}))

const repo = join(import.meta.dirname, '..')

describe('benchmark runner', () => {
  it('P2-53 AC-001 makes its work folder at a real path, so file tools and the allowlist agree', async () => {
    const project = (await import('../benchmark/project.ts')) as Record<string, unknown>
    expect(typeof project.workFolder).toBe('function')
    const work = (project.workFolder as () => string)()
    try {
      expect(realpathSync(work)).toBe(work)
    } finally {
      rmSync(work, { recursive: true, force: true })
    }
  })

  it('AC-001 reads a spec file: accepted layouts, required elements and the body', () => {
    const spec = readSpec(join(repo, 'benchmark/specs/18-notifications.md'))
    expect(spec.file).toBe('18-notifications.md')
    expect(spec.acceptedLayouts).toEqual(['list-filters', 'list-detail'])
    expect(spec.mustInclude).toContainEqual({ role: 'tab', name: 'Unread' })
    expect(spec.body.startsWith('\n# Notification center\n')).toBe(true)
    expect(spec.body).not.toContain('acceptedLayouts')

    const dir = mkdtempSync(join(tmpdir(), 'heart-ui-spec-'))
    writeFileSync(join(dir, 'bad.md'), '# No frontmatter\n')
    expect(() => readSpec(join(dir, 'bad.md'))).toThrow(/bad\.md: no frontmatter/)
    writeFileSync(join(dir, 'odd.md'), '---\nacceptedLayouts: ["auth"]\ncolor: red\n---\nBody\n')
    expect(() => readSpec(join(dir, 'odd.md'))).toThrow(/odd\.md: unknown frontmatter key color/)
  })

  it('AC-002 matches a name equal to the given one or starting with it at a word boundary', () => {
    const unread = namePattern('Unread')
    expect(unread.test('Unread')).toBe(true)
    expect(unread.test('unread 35')).toBe(true)
    expect(unread.test('Unread (35)')).toBe(true)
    expect(unread.test('Unreadable')).toBe(false)
    expect(namePattern('Read').test('Unread')).toBe(false)
    expect(namePattern('Customers').test('Customers in this workspace')).toBe(true)
    expect(namePattern('Order #10482').test('Order #10482')).toBe(true)
    expect(namePattern('Forgot password?').test('Forgot password?')).toBe(true)
    expect(namePattern('Forgot password?').test('Forgot passwordX')).toBe(false)
    expect(namePattern('ada@example.com').test('ada@example.com')).toBe(true)
  })

  it('AC-003 finds the layouts a screen imports and passes exactly one accepted layout', () => {
    const root = mkdtempSync(join(tmpdir(), 'heart-ui-layouts-'))
    writeFileSync(
      join(root, 'heart-ui.json'),
      JSON.stringify({ aliases: { layouts: '@/layouts', ui: '@/components/ui' } }),
    )
    mkdirSync(join(root, 'src/parts'), { recursive: true })
    writeFileSync(
      join(root, 'src/App.vue'),
      `<script setup lang="ts">
import { ListFilters } from '@/layouts/list-filters'
import { Button } from '@/components/ui/button'
</script>`,
    )
    writeFileSync(
      join(root, 'src/parts/Side.vue'),
      `<script setup>import AppShell from "@/layouts/app-shell/AppShell.vue"</script>`,
    )
    writeFileSync(join(root, 'src/notes.md'), `import { Auth } from '@/layouts/auth'`)
    // Commented out, so not used; the installed items' own imports aren't the screen's.
    writeFileSync(
      join(root, 'src/parts/Old.vue'),
      `<script setup>\n// import { Dashboard } from '@/layouts/dashboard'\n/* import { Settings } from '@/layouts/settings' */\n</script>`,
    )
    mkdirSync(join(root, 'src/layouts/list-detail'), { recursive: true })
    writeFileSync(
      join(root, 'src/layouts/list-detail/ListDetail.vue'),
      `<script setup>import { FormPage } from '@/layouts/form-page'</script>`,
    )
    expect(layoutsUsed(root).sort()).toEqual(['app-shell', 'list-filters'])
    // A relative import into the layouts folder counts as that layout.
    writeFileSync(
      join(root, 'src/parts/Side.vue'),
      `<script setup>import { Auth } from "../layouts/auth"</script>`,
    )
    expect(layoutsUsed(root).sort()).toEqual(['auth', 'list-filters'])

    // app-shell frames every screen; it isn't the screen's layout choice.
    expect(layoutCondition(['app-shell', 'list-filters'], ['list-filters']).pass).toBe(true)
    expect(layoutCondition(['list-filters'], ['list-filters', 'list-detail']).pass).toBe(true)
    const wrong = layoutCondition(['detail-page'], ['list-filters'])
    expect(wrong.pass).toBe(false)
    expect(wrong.reason).toContain('detail-page')
    expect(layoutCondition([], ['list-filters']).reason).toMatch(/no layout/)
    expect(layoutCondition(['list-filters', 'list-detail'], ['list-filters']).reason).toMatch(
      /2 layouts/,
    )
  })

  it('AC-004 takes no flag, --spec <n> or --self-test, and refuses anything else', () => {
    expect(parseArgs([])).toEqual({ mode: 'all' })
    expect(parseArgs(['--spec', '8'])).toEqual({ mode: 'spec', spec: 8 })
    expect(parseArgs(['--self-test'])).toEqual({ mode: 'self-test' })
    for (const bad of [
      ['--spec'],
      ['--spec', '0'],
      ['--spec', '21'],
      ['--spec', 'x'],
      ['--all'],
      ['8'],
    ]) {
      expect(() => parseArgs(bad), bad.join(' ')).toThrow(/Usage: pnpm benchmark/)
    }
    expect(() => parseArgs(['--self-test', '--spec', '2'])).toThrow(/Usage/)
  })

  it('P2-53 AC-006 keeps the agent to the project: scoped file tools, a guarded shim, a scrubbed env', () => {
    const tools = allowedTools('/tmp/work/01-customers')
    for (const tool of ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash']) {
      expect(tools, tool).not.toContain(tool)
    }
    expect(tools).toEqual(
      expect.arrayContaining([
        'Read(//tmp/work/01-customers/**)',
        'Edit(//tmp/work/01-customers/src/**)',
        'Write(//tmp/work/01-customers/src/**)',
        'Bash(pnpm build)',
      ]),
    )
    expect(tools.filter((tool) => /^(Edit|Write)\(/.test(tool))).toEqual([
      'Edit(//tmp/work/01-customers/src/**)',
      'Write(//tmp/work/01-customers/src/**)',
    ])
    // A rule relative to the session's folder moves when the agent runs `cd src`.
    const files = tools.filter((tool) => /^(Read|Edit|Write)\(/.test(tool))
    expect(files.filter((tool) => !/^\w+\(\/\/[^/]/.test(tool))).toEqual([])

    expect(shimRefusal(['add', 'button'])).toBeUndefined()
    expect(shimRefusal(['audit', '--json', 'src/App.vue'])).toBeUndefined()
    expect(shimRefusal(['init', '--yes'])).toMatch(/init/)
    expect(shimRefusal(['add', 'button', '--cwd', '/tmp'])).toMatch(/--cwd/)
    expect(shimRefusal(['--cwd=/tmp', 'add', 'button'])).toMatch(/--cwd/)
    expect(shimRefusal(['add', '--registry', 'https://evil.example/{name}.json'])).toMatch(
      /--registry/,
    )
    expect(shimRefusal(['add', '--registry=https://evil.example/r.json'])).toMatch(/--registry/)
    // Audit reads only the project's files.
    expect(shimRefusal(['audit', 'src/App.vue'], '/work/p')).toBeUndefined()
    expect(shimRefusal(['audit', '--json', '/etc/hosts'], '/work/p')).toMatch(/outside the project/)
    expect(shimRefusal(['audit', '../other/App.vue'], '/work/p')).toMatch(/outside the project/)
    // By real path: a link inside the project that leads out of it is outside.
    const project = mkdtempSync(join(tmpdir(), 'heart-ui-shim-'))
    const elsewhere = mkdtempSync(join(tmpdir(), 'heart-ui-elsewhere-'))
    writeFileSync(join(elsewhere, 'Secret.vue'), '<template><p>x</p></template>')
    symlinkSync(elsewhere, join(project, 'link'))
    writeFileSync(join(project, 'App.vue'), '<template><p>x</p></template>')
    expect(shimRefusal(['audit', 'link/Secret.vue'], project)).toMatch(/outside the project/)
    expect(shimRefusal(['audit', 'App.vue'], project)).toBeUndefined()

    const env = scrubbedEnv('/work/home', {
      PATH: '/bin',
      HOME: '/Users/me',
      AWS_SECRET: 'x',
      TMPDIR: '/t',
    })
    expect(env.HOME).toBe('/work/home')
    expect(env.PATH).toBe('/bin')
    expect(env.AWS_SECRET).toBeUndefined()
    expect(Object.keys(env).sort()).toEqual([
      'CI',
      'HOME',
      'LANG',
      'PATH',
      'TMPDIR',
      'XDG_CACHE_HOME',
    ])
  })

  it('AC-008 keeps every run: a new results file per run, with paths redacted', () => {
    const dir = mkdtempSync(join(tmpdir(), 'heart-ui-results-'))
    const first = resultsFile(dir, '2026-12-11', undefined)
    expect(first).toBe(join(dir, '2026-12-11.json'))
    writeFileSync(first, '{}')
    expect(resultsFile(dir, '2026-12-11', undefined)).toBe(join(dir, '2026-12-11-2.json'))
    writeFileSync(join(dir, '2026-12-11-2.json'), '{}')
    expect(resultsFile(dir, '2026-12-11', undefined)).toBe(join(dir, '2026-12-11-3.json'))
    expect(resultsFile(dir, '2026-12-11', 8)).toBe(join(dir, '2026-12-11-spec-8.json'))

    expect(
      redact('failed in /var/tmp/w/08-sign-in/src/App.vue and /Users/me/.cache', [
        '/var/tmp/w',
        '/Users/me',
      ]),
    ).toBe('failed in <work>/08-sign-in/src/App.vue and ~/.cache')
  })

  it('AC-008 scores every spec when one throws, saving after each', async () => {
    const saved: number[] = []
    const results = await runSpecs(
      ['01-a.md', '02-b.md', '03-c.md'],
      async (file) => {
        if (file === '02-b.md') throw new Error('preview exited')
        return { file, pass: true }
      },
      (file, reason) => ({ file, pass: false, reason }),
      (so) => saved.push(so.length),
    )
    expect(results).toEqual([
      { file: '01-a.md', pass: true },
      { file: '02-b.md', pass: false, reason: 'preview exited' },
      { file: '03-c.md', pass: true },
    ])
    expect(saved).toEqual([1, 2, 3])
  })

  it('AC-008 gives up on a step that never ends, naming it', async () => {
    await expect(withTimeout(new Promise(() => {}), 'The role checks', 50)).rejects.toThrow(
      'The role checks took over 0.05 s.',
    )
    await expect(withTimeout(Promise.resolve(7), 'axe', 50)).resolves.toBe(7)
  })

  it('AC-007 runs the scorer audit, build and preview in the scrubbed environment', async () => {
    const root = mkdtempSync(join(tmpdir(), 'heart-ui-score-'))
    writeFileSync(
      join(root, 'heart-ui.json'),
      JSON.stringify({ aliases: { layouts: '@/layouts' } }),
    )
    mkdirSync(join(root, 'src'))
    writeFileSync(join(root, 'src/App.vue'), '<template><main></main></template>')
    vi.mocked(run).mockImplementation(async (_command, args) => ({
      code: 0,
      stdout: args.includes('audit') ? '{"files":[]}' : '',
      output: '',
    }))
    vi.mocked(startPreview).mockRejectedValue(new Error('No preview in this test.'))
    const spec = { file: 'x.md', acceptedLayouts: ['auth'], mustInclude: [], body: '' }

    const score = await scoreProject(root, spec, '/cli.mjs', {} as Browser)

    const expected = scrubbedEnv(`${root}-home`)
    expect(
      vi
        .mocked(run)
        .mock.calls.map(([, args, , options]) => [
          args.includes('audit') ? 'audit' : 'build',
          options?.baseEnv,
          options?.env,
        ]),
    ).toEqual([
      ['audit', expected, undefined],
      ['build', expected, undefined],
    ])
    expect(vi.mocked(startPreview).mock.calls).toEqual([[root, expected]])
    expect(score.render.reason).toContain('No preview in this test.')
  })
})
