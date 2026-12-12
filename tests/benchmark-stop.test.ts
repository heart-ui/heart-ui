import { describe, expect, it } from 'vitest'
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

describe('benchmark: work folder', () => {
  it('refuses a temp folder whose path holds glob characters, which the file rules would read', () => {
    const workFolder = (project as unknown as { workFolderIn?: (base: string) => string })
      .workFolderIn
    expect(typeof workFolder).toBe('function')
    expect(() => workFolder!('/tmp/a*b')).toThrow(/glob/)
  })
})
