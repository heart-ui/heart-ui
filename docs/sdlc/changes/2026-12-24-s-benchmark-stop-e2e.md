# Benchmark: test the stop path end to end

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

The todo from P2-53's review (r2 CR-014, low): the stop on a usage limit was tested only through `stopReason`, `scoredRate` and `runSpecs` one at a time, never as `benchmark()` wires them: that the results file gets `stopped`, no later spec runs and the run exits 1. `benchmark()` builds the tools, serves the registry and launches a browser before it runs a spec, so it can't be called in a unit test.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Move what follows the setup (save after each spec, the stop, the closing message and exit code) into an exported `recordRun(files, step, out, header, work)`; `benchmark()` passes the real step, the test a mocked agent step | Mocking `agent.ts`, `project.ts`, `playwright` and git with `vi.mock` around `benchmark()` | The mocks would stand in for most of what `benchmark()` does, and break with any change to its setup; the step is the seam the agent sits behind |

## Acceptance criteria

- **AC-001** A run whose second spec hits the usage limit, out of three, runs two specs, writes a results file with `stopped` naming the second and both specs scored, the pass rate leaving the cut-off spec out, and returns 1.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/benchmark-stop.test.ts › ends on the usage limit: writes stopped, runs no later spec and returns 1 | `pnpm exec vitest run tests/benchmark-stop.test.ts -t "end to end"` |

## Must never break

- `pnpm benchmark` behaves as before: same results file, same lines printed, same exit codes.

## Out of scope

- Any change to when the run stops.

## Review

No review ran: no trigger fired.
