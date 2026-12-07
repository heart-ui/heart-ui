# CI: run the check steps in parallel

## Why

**Request (verbatim):** the verify on ci taking long, can you optimize it?

The P2-38 pull request (#55) waited 15.5 min for CI. The `check` job runs the eight steps of `pnpm check` one after another:

| Step | Time |
|---|---|
| lint | 15 s |
| typecheck | 32 s |
| unit | 3 m 8 s |
| browser | 1 m 30 s |
| visual | 5 m 55 s on two workers |
| SSR | 2 m 55 s |
| registry build | 7 s |
| CLI e2e | 24 s |

Beside it, `sdlc verify` spent 5.5 min running `pnpm lint`, `pnpm typecheck` and `pnpm test`, which `check` already runs. Its only check of its own is the sdlc invariants step (20 s).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `check.yml` runs each `pnpm check` step as its own job in one matrix, with `fail-fast: false`, and `test:visual` split into two Playwright shards (`--shard=1/2`, `--shard=2/2`). | A bigger runner; caching test results | The repo is public, so parallel jobs cost nothing. The longest job falls from the sum of all steps to about the longest step, SSR or half of visual, near 3 min, plus about 40 s of setup each. |
| The seeded-regression harness becomes its own job, only on pushes to `main` | Keeping it after `pnpm check` in one job | It needs no other step's output, so it gets the same parallel treatment. It still runs only on push. |
| `check` cancels a superseded run on the same pull request (`concurrency`, `cancel-in-progress` on pull requests only) | Cancelling on `main` too | A newer push replaces the older run's result. On `main` every merge keeps its run and its harness. |
| `sdlc-verify.yml` is replaced by the plugin's invariants-only workflow `sdlc-invariants.yml` (`scaffold.py render builtin:invariants`, the old file forgotten and deleted) | Editing the generated file to skip its commands | The plugin ships that workflow "for a repo without" `sdlc-verify.yml`, and it keeps the record checks. Lint, typecheck and the unit tests already block in `check`. An edited generated file would stop the plugin from updating it. |

## Acceptance criteria

- **AC-001** The `check` workflow runs every step that `pnpm check` runs, each as its own job on pull requests and on pushes to `main`. It runs each step with `pnpm run <step>`, no step is left out, and none is added. The visual step runs as two shards that together cover it.
- **AC-002** The seeded-regression harness runs only on pushes to `main`, in its own job, and every action stays pinned to a commit with no token kept in the checkout.
- **AC-003** A newer push to a pull request cancels that pull request's older `check` run; runs on `main` are never cancelled.
- **AC-004** The repo has no `sdlc-verify.yml`. An `sdlc-invariants.yml` runs the sdlc invariants check on pull requests, and the scaffold lock tracks it and no longer tracks `sdlc-verify.yml`.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/check.test.ts › CI workflow › runs each pnpm check step as its own job | `pnpm exec vitest run tests/check.test.ts -t "own job"` |
| AC-002 | tests/check.test.ts › CI workflow › runs the seeded-regression harness only on pushes to main; pins every action | `pnpm exec vitest run tests/check.test.ts -t "harness only on pushes|pins every action"` |
| AC-003 | tests/check.test.ts › CI workflow › cancels a superseded pull request run | `pnpm exec vitest run tests/check.test.ts -t "superseded"` |
| AC-004 | tests/check.test.ts › CI workflow › leaves the sdlc record checks to the invariants workflow | `pnpm exec vitest run tests/check.test.ts -t "invariants workflow"` |

## Must never break

- Every step of `pnpm check` still blocks a pull request in CI, and the harness still runs on every push to `main`.
- `pnpm check` and `pnpm check:item` behave as before locally.
- The README badge keeps pointing at `check.yml`.

## Out of scope

- Making individual steps faster, such as the unit tests' slow files (playgrounds 69 s, toolchain 59 s, the API snapshots) or SSR's single file.
- `release.yml`.

## Review

No review ran: low risk, no trigger fired; every AC red then green (verify.py). The user approved the CI change before commit (.claude/rules/sdlc-ci.md). A first verify run failed only on the known tests/toolchain.test.ts docs-build flake (knowledge/gotchas/test-harness.md); the rerun passed.
