# The harness sandbox links every workspace package's node_modules

## Why

**Request (verbatim):** "kiểm tra ci xem có chỗ nào fail không, nếu có thì giải quyết luôn" (check CI for anything failing, and fix it).

**Proof:** every `check` run on `main` since `2f5ef86` (P3-16, 2026-12-20) failed in one job, "Every check still fails on a seeded regression", which runs only on pushes to `main`, so no pull request showed it. `tests/harness.test.ts` › "test:browser fails on an axe violation" fails locally too: `Could not resolve '@vitest/browser-playwright' in ../../packages/chart-echarts/vitest.config.ts`.

**Root cause:** P3-16 made `packages/chart-echarts` a project of the playground's `test:browser`. The harness runs `test:browser` in a sandbox copy of the repo with `node_modules` linked, but only for the root and the two playgrounds, so the package's own dependencies don't resolve and every browser project fails to start.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The sandbox links the `node_modules` of every workspace folder that has one (`pnpm-workspace.yaml`'s `apps/*`, `packages/*` and `benchmark`), found by listing them | Adding `packages/chart-echarts` to the hand-kept list | The next package with tests would break it again the same way |

## Acceptance criteria

- **AC-001** The harness's seeded axe violation makes `test:browser` fail on that violation, as it did before P3-16.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/harness.test.ts › test:browser fails on an axe violation | `pnpm test:harness -t "axe violation"` |

## Must never break

- A seed never touches the working tree: the sandbox links `node_modules`, it doesn't copy into them.

## Out of scope

- Running the harness on pull requests.

## Review

No review ran: no trigger fired.
