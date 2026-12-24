import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import * as agent from '../benchmark/agent.ts'
import * as project from '../benchmark/project.ts'
import * as runner from '../benchmark/run.ts'

type Result = { file: string; pass: boolean; costUsd: number; error?: string }
const ok: Result = { file: '01.md', pass: true, costUsd: 0.3 }
const failed: Result = { file: '02.md', pass: false, costUsd: 0.3 }
const limit = (error: string): Result => ({ file: '03.md', pass: false, costUsd: 0, error })

describe('benchmark: usage limit', () => {
  it('recognises the usage-limit wordings Claude Code prints', () => {
    const limitReached = agent.limitReached as (run: { error?: string }) => boolean
    for (const error of [
      "success: You've hit your 5-hour limit · resets 5am (Asia/Saigon)",
      "success: You've hit your weekly limit · resets Mon 9am",
      'Claude AI usage limit reached|1765497600',
      'success: 5-hour limit reached ∙ resets 3pm',
    ]) {
      expect(limitReached({ error }), error).toBe(true)
    }
    for (const error of ['error_max_budget_usd: spent $2', 'error_during_execution: tool failed']) {
      expect(limitReached({ error }), error).toBe(false)
    }
  })

  it('stops on a limit, or on two sessions in a row that errored at no cost', () => {
    const stopReason = (runner as Record<string, unknown>).stopReason as
      ((results: Result[]) => string | undefined) | undefined
    expect(typeof stopReason).toBe('function')
    expect(stopReason!([ok, failed])).toBeUndefined()
    expect(stopReason!([ok, limit("success: You've hit your 5-hour limit")])).toMatch(/03\.md/)
    const silent = { ...failed, costUsd: 0, error: 'success: something new' }
    expect(stopReason!([ok, silent])).toBeUndefined()
    expect(stopReason!([ok, silent, { ...silent, file: '04.md' }])).toMatch(/04\.md/)
  })

  it('leaves a spec the limit cut off out of the pass rate', () => {
    const scoredRate = (runner as Record<string, unknown>).scoredRate as
      ((results: Result[]) => number) | undefined
    expect(typeof scoredRate).toBe('function')
    expect(scoredRate!([ok, failed])).toBe(0.5)
    expect(scoredRate!([ok, ok, limit("success: You've hit your 5-hour limit")])).toBe(1)
  })
})

describe('benchmark: fallback stop', () => {
  const silent = (file: string): Result => ({
    file,
    pass: false,
    costUsd: 0,
    error: 'success: something new',
  })
  const runnerFailed = (file: string): Result => ({
    file,
    pass: false,
    costUsd: 0,
    error: 'The run failed: spawn claude ENOENT',
  })

  it('leaves the two sessions that stopped the run out of the pass rate', () => {
    expect(runner.scoredRate([ok, failed, silent('03.md'), silent('04.md')])).toBe(0.5)
    // One silent error alone doesn't stop the run, so it counts as a failure.
    expect(runner.scoredRate([ok, silent('02.md')])).toBe(0.5)
  })

  it("doesn't blame the usage limit for the runner's own failures", () => {
    expect(runner.stopReason([ok, runnerFailed('02.md'), runnerFailed('03.md')])).toBeUndefined()
    expect(runner.scoredRate([ok, runnerFailed('02.md'), runnerFailed('03.md')])).toBeCloseTo(1 / 3)
  })
})

describe('benchmark: work folder', () => {
  it('refuses a temp folder whose path holds glob characters, which the file rules would read', () => {
    const workFolder = (project as unknown as { workFolderIn?: (base: string) => string })
      .workFolderIn
    expect(typeof workFolder).toBe('function')
    expect(() => workFolder!('/tmp/a*b')).toThrow(/glob/)
  })

  it('accepts only letters, digits, _, ., / and - in the temp folder, which the rule text holds', () => {
    for (const base of ['/tmp/a(b)', '/tmp/a,b', '/tmp/a b', '/tmp/a;b', "/tmp/a'b"])
      expect(() => project.workFolderIn(base), base).toThrow(/Set TMPDIR to a plain path/)
  })
})

describe('benchmark: stop path end to end', () => {
  it('ends on the usage limit: writes stopped, runs no later spec and returns 1', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'bench-stop-'))
    onTestFinished(() => rmSync(folder, { recursive: true, force: true }))
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    onTestFinished(() => {
      vi.restoreAllMocks()
    })
    const condition = { pass: true }
    const score = {
      render: condition,
      audit: condition,
      axe: condition,
      layout: condition,
      mustInclude: condition,
    }
    const ran: string[] = []
    // The agent session, mocked: the first spec passes, the second hits the usage limit.
    const step = async (file: string) => {
      ran.push(file)
      const limited = file === '02.md'
      return {
        spec: Number(file.slice(0, 2)),
        file,
        pass: !limited,
        score,
        costUsd: limited ? 0 : 0.3,
        durationMs: 1,
        summary: '',
        denied: [],
        ...(limited ? { error: "success: You've hit your 5-hour limit · resets 5am" } : {}),
      }
    }
    const out = join(folder, 'results.json')
    const recordRun = (runner as Record<string, unknown>).recordRun as
      ((...args: unknown[]) => Promise<number>) | undefined
    expect(typeof recordRun).toBe('function')
    const code = await recordRun!(
      ['01.md', '02.md', '03.md'],
      step,
      out,
      { date: '2026-12-24', commit: 'abc1234', dirty: false },
      folder,
    )
    expect(code).toBe(1)
    expect(ran).toEqual(['01.md', '02.md'])
    const record = JSON.parse(readFileSync(out, 'utf8')) as {
      stopped?: string
      passRate: number
      specs: unknown[]
    }
    expect(record.stopped).toMatch(/02\.md/)
    expect(record.specs).toHaveLength(2)
    expect(record.passRate).toBe(1)
  })
})
