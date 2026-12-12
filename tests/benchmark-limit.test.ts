import { describe, expect, it, vi } from 'vitest'
import * as agent from '../benchmark/agent.ts'
import { runSpecs } from '../benchmark/run.ts'

const limited = {
  costUsd: 0,
  durationMs: 1,
  summary: "You've hit your 5-hour limit · resets 5am (Asia/Saigon)",
  denied: [],
  error: "success: You've hit your 5-hour limit · resets 5am (Asia/Saigon)",
}

describe('benchmark usage limit', () => {
  it('AC-009 tells a session stopped by the usage limit from one that failed', () => {
    const limitReached = (agent as Record<string, unknown>).limitReached as
      ((run: agent.AgentRun) => boolean) | undefined
    expect(typeof limitReached).toBe('function')
    expect(limitReached!(limited)).toBe(true)
    expect(limitReached!({ ...limited, error: 'error_max_budget_usd: spent $2' })).toBe(false)
    expect(limitReached!({ ...limited, error: undefined })).toBe(false)
  })

  it('AC-009 stops the run after the spec where stop says so, keeping what it scored', async () => {
    const step = vi.fn(async (file: string) => file)
    const saved: string[][] = []
    const results = await (
      runSpecs as unknown as (
        files: string[],
        step: (file: string) => Promise<string>,
        failed: (file: string, reason: string) => string,
        save: (results: string[]) => void,
        stop: (result: string) => boolean,
      ) => Promise<string[]>
    )(
      ['01.md', '02.md', '03.md'],
      step,
      (file) => file,
      (so) => saved.push([...so]),
      (result) => result === '02.md',
    )
    expect(results).toEqual(['01.md', '02.md'])
    expect(step).toHaveBeenCalledTimes(2)
    expect(saved.at(-1)).toEqual(['01.md', '02.md'])
  })
})
