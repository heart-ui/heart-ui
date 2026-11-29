# Seeded-regression check on main only

## Why

**Request (verbatim):** "Go with seeded regression on main only"

CI's `check` job takes about 17 min. Its last step, `pnpm test:harness`, proves that every check still fails on a planted regression, and it adds about 4–5 min. That proves the gate itself works, and the gate changes rarely, so running it on each push to main is enough. Pull requests skip it.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The step runs only when `github.event_name == 'push'`; the workflow's push trigger is `main` only | A nightly schedule; removing it | A push to main still proves the gate after every merge, so a broken gate shows up one merge later at most. |

## Acceptance criteria

- **AC-001** The `check` workflow runs `pnpm test:harness` only on pushes to main, and still runs `pnpm check` on pull requests.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/check.test.ts › CI workflow › runs the seeded-regression harness only on pushes to main | `pnpm exec vitest run tests/check.test.ts -t "seeded-regression harness"` |

## Must never break

- `pnpm check` on every pull request.

## Review

- **What fired:** none (no public surface, no sensitive area; low risk).
- **Checks:** verify passed; `tests/check.test.ts` pins the `if:` on the step and the push trigger's `main` branch.
- **Trade-off, by the user's choice:** a change that breaks the harness itself now fails on the push to main after it merges, not on its PR.
