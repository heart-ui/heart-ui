# Agent docs: a screen first renders populated

## Why

**Request (verbatim):** "The small ones" (the open tickets).

A todo from P2-53: benchmark run 5's spec 13 rendered "no card on file" at load, so it had no "Update card" button, and run 8's spec 15 rendered its empty state on first visit, so it had no search or table. Both failed `mustInclude`. The agent docs (`layout-rules.md`, the `AGENTS.md` block `heart-ui init` writes, the skill) say to build the empty, loading and error states but never which one a screen shows first.

**Proof:** `tests/layout-guidance.test.ts` › "first render" and `packages/cli/test/init.test.ts` › "writes AGENTS.md with the rules" fail: none of the three says it.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| One line in each of the three, worded the same: a screen's first render is its populated state, with every element its task needs; the empty, loading and error states are reached from it (real data, or a demo switch), never shown by default | A benchmark-only hint | Agents read these three in real projects too; a screen that opens empty hides its own UI |

## Acceptance criteria

- **AC-001** `layout-rules.md` § States, the `AGENTS.md` block `init` writes, and `scripts/skill-template.md` say a screen's first render is its populated state, the other states reached from it and never shown by default.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/layout-guidance.test.ts › first render | `pnpm exec vitest run tests/layout-guidance.test.ts -t "first render"` |

## Must never break

- The `AGENTS.md` rules stay under 40 lines (its existing test).

## Out of scope

- A benchmark rerun.

## Review

Security fired (`.changeset/**`) and ran without asking (low risk): **PASS**. Code didn't fire (no public surface).
