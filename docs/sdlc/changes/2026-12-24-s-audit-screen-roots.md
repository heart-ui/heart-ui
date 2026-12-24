# Audit: App.vue, app.vue and pages are always screens

## Why

**Request (verbatim):** "tiếp tục" (continue: the open tickets).

A todo from P2-53's review (r2 S5, medium): a named `src/Shell.vue` that nothing imports and that wraps `<AppShell><App/></AppShell>` makes `App.vue` a part, so the real screen skips A1 (layout root) and A5 (data states). An agent could pass audit with a decoy.

**Proof:** `packages/cli/test/audit-parts.test.ts` › "App.vue, app.vue and pages are screens even when a named file imports them" fails: `src/App.vue` is reported as skipped.

**Root cause:** `partsOf` (`packages/cli/src/commands/audit.ts`) takes as screens only the named `.vue` files no named `.vue` file imports, so any file can claim a screen as its part by importing it.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `App.vue` and `app.vue` (in any folder) and any file under a `pages/` folder are screens whatever imports them, and so never parts | Having the benchmark scorer name the screen | It closes the hole for every caller of `audit`, agents included; Vite's and Nuxt's own roots are those files |

## Acceptance criteria

- **AC-001** A named file that imports `App.vue`, `app.vue` or a file under `pages/` doesn't make it a part: A1 and A5 still run on it, while a component it imports is still a part.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | packages/cli/test/audit-parts.test.ts › App.vue, app.vue and pages are screens even when a named file imports them | `pnpm --dir packages/cli exec vitest run test/audit-parts.test.ts -t "are screens even"` |

## Must never break

- Every existing parts rule: a component a screen imports is a part; scripts make no part.

## Out of scope

- Other roots a router names (a Vue Router view under `views/`).

## Review

Security fired (`.changeset/**`) and ran without asking (low risk): **PASS**, no findings at any severity. Code didn't fire (no public surface).
