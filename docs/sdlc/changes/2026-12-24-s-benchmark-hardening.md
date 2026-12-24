# Benchmark runner: a safer work folder and a fairer fallback stop

## Why

**Request (verbatim):** "The small ones" (the open tickets).

Two todos from P2-53's review:
- r2 S6 (low): `workFolderIn` refuses only glob characters, but `(`, `)`, `,` and spaces in `TMPDIR` can also break the `Read(//<root>/**)` rule text the agent's file rules hold.
- r2 CR-015 (low): when a run stops on two sessions in a row that errored at no cost (the fallback for a usage limit `limitReached` doesn't know), those two specs still count as failures in `passRate`; and an error that is the runner's own (`The run failed: …`) is blamed on the usage limit.

**Proof:** three tests in `tests/benchmark-stop.test.ts` fail: a folder with `(`, `,` or a space is accepted; the fallback's two specs lower the pass rate; two runner failures in a row stop the run as a usage limit.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `workFolderIn` accepts only `[\w./-]` in the base path | Escaping other characters | The rule text is a pattern; an allowlist fails closed |
| The fallback stop counts only errors that aren't the runner's own, and leaves the two specs that triggered it out of `scoredRate`, as a recognised limit's spec already is | Leaving the fallback's specs in | They weren't scored; the limit cut them off |

## Acceptance criteria

- **AC-001** `workFolderIn` refuses a base path with any character outside letters, digits, `_`, `.`, `/` and `-`.
- **AC-002** A run stopped by two silent zero-cost errors leaves those two specs out of the pass rate; two runner failures (`The run failed: …`) don't stop the run and count as failures.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/benchmark-stop.test.ts › accepts only letters, digits, _, ., / and - in the temp folder, which the rule text holds | `pnpm exec vitest run tests/benchmark-stop.test.ts -t "accepts only letters"` |
| AC-002 | tests/benchmark-stop.test.ts › benchmark: fallback stop | `pnpm exec vitest run tests/benchmark-stop.test.ts -t "fallback stop"` |

## Must never break

- A recognised usage limit still stops the run and is left out of the pass rate.

## Out of scope

- An end-to-end test of `benchmark()` with the agent mocked (r2 CR-014): it needs `benchmark()` to take its agent as a parameter, a refactor of its own.

## Review

No review ran: no trigger fired.
