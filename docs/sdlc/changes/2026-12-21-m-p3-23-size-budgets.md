# P3-23 Size budgets

## Why

**Request (verbatim):** "Rerun, merge if green" (merge PR #92, then take the next task).

Task [P3-23](../../../tasks/phase-3.md#p3-23-size-budgets): "Deliver: `size-limit` config with a budget per component, measured on its demo bundle minus Vue and Reka UI; added to `pnpm check`. Accept: budgets are set at measured size plus 10%, listed in the pull request for approval. Check: `pnpm check`." Size budgets are in the toolchain table ([conventions](../../conventions.md#toolchain)). They catch a change that makes a component cost users more, and they come before the release candidate (P3-26 to P3-28).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A component is each folder under `registry/ui/` with a `.demo.vue`, other than `_` support folders: 46 today. Blocks and layouts get no budget | Budgets for blocks and layouts too | The task says "per component" |
| Each bundle is its demo built by Vite in library mode, as an ES module, minified, with `@vitejs/plugin-vue` and the playground's aliases. `vue` and `reka-ui` (and its subpaths) are external. Written to `dist/size/<name>.js` (git-ignored). No Tailwind plugin, so the bundle is JavaScript only | Bundling the item's own files without its demo; `@size-limit/esbuild` | The task names the demo bundle. esbuild can't compile `.vue` without a plugin the conventions don't name, and the playground already builds the demos with Vite and plugin-vue. A component's classes are strings in its JavaScript; the stylesheet is built once for the whole app |
| Measured by size-limit's own API with `@size-limit/file`: Brotli, the default, where 1 kB is 1000 B | The CLI on the whole config; gzip | `@size-limit/file` is the plugin size-limit needs to measure a built file. The API checks one component at a time, which `check:item` needs |
| `.size-limit.json` at the root holds one check per component (`name`, `path`, `limit`), so `pnpm exec size-limit` reads it too after a build. A budget is the measured size plus 10%, rounded up to 0.1 kB. `pnpm size:budgets` writes the missing budgets and keeps the rest (`--item <name>` sets one again); `pnpm size` builds, measures and fails on any component over its budget, or on one with no budget | Hand-written budgets | The task sets each budget from the measured size, so a script makes them reproducible. Raising a budget stays a reviewed change to the file |
| `size` runs in `pnpm check` after `test:ssr`, as its own CI job in the check matrix. `check:item <name>` checks that one component, and skips the step for an item that isn't one | A step only in CI | Conventions: every check step is a standalone script, and CI runs each as a job |

**Proposals not asked for:** none.

## Acceptance criteria

- **AC-001** Task: `.size-limit.json` has exactly one check per component (every `registry/ui/<name>` with a demo), named after it, measuring `dist/size/<name>.js`, each with a limit in kB.
- **AC-002** Task: a component's bundle is its demo, minified, with `vue` and `reka-ui` imported rather than bundled.
- **AC-003** Task, Accept: a budget is the measured Brotli size plus 10%, rounded up to 0.1 kB, and `pnpm size:budgets` measures and writes one for each component without one, drops those of removed components and keeps the rest; `--item <name>` sets that one again.
- **AC-004** `pnpm size` fails and names the component when its bundle is over its budget, or when a component has no budget; it passes when every bundle is within its budget.
- **AC-005** Task: `pnpm check` runs `size` after `test:ssr`; the CI check matrix has a `size` job; `check:item <component>` checks only that component; `check:item` on a block or `lib` item skips the step and says why.
- **AC-006** Every component is within its budget today: `pnpm size` passes.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/size.test.ts › P3-23 config | `pnpm exec vitest run tests/size.test.ts -t "P3-23 config"` |
| AC-002 | tests/size.test.ts › P3-23 bundle | `pnpm exec vitest run tests/size.test.ts -t "P3-23 bundle"` |
| AC-003 | tests/size.test.ts › P3-23 budgets | `pnpm exec vitest run tests/size.test.ts -t "P3-23 budgets"` |
| AC-004 | tests/size.test.ts › P3-23 over budget | `pnpm exec vitest run tests/size.test.ts -t "P3-23 over budget"` |
| AC-005 | tests/check.test.ts › P3-23 | `pnpm exec vitest run tests/check.test.ts -t "P3-23"` |
| AC-006 | tests/size.test.ts › P3-23 within budget | `pnpm exec vitest run tests/size.test.ts -t "P3-23 within budget"` |

## Must never break

- Every existing `pnpm check` step runs as before, in its order; `size` is added, nothing removed.
- No registry item, token or baseline changes.

## Out of scope

- Budgets for blocks, layouts and `lib` items; CSS size; a size report comment on pull requests.

## Review

**What fired:** Code, because `## Public Surface` adds the `size` and `size:budgets` commands, the `size-limit` and `@size-limit/file` dev dependencies, and the script's exports. Security didn't fire (no sensitive area, low risk, no untrusted input). UI didn't fire. The code review ran without asking (low-risk M).

**Round 1.** Code (built-in `code-review high --max-findings all`): **FAIL — CR1-1**.
- CR1-1 (rated medium, a bug): `pnpm size:budgets` rewrote every budget, and the missing-budget message told authors to run it, so adding one component raised all the others. Fixed with tests that failed first: `budgets(current, sizes, names)` gives a fresh budget only to the components measured and keeps the rest. `--budgets` measures only the components without one and drops those of removed components. `--budgets --item <name>` sets one again, and the over-budget message names that command. One of the new tests also caught `budgetFor` rounding a whole step up through floating point (3000 × 1.1); it now uses integer math. Regenerating changed no budget.

**Round 2.** Code (`sdlc:code-reviewer`, closing check): **PASS**. CR1-1 is gone in every instance, and no fix added a high finding.
- CR2-1 (medium, test-only): the selection that fixes CR1-1 had no test. Fixed: a test runs `pnpm size:budgets` with every component budgeted and expects `.size-limit.json` unchanged.
- CR2-3 (fixed in passing): AC-003, a Decisions row and the script's header still described the full rewrite.

**Tickets:**
- CR2-2 (low, unconfirmed): a hand-edited limit that doesn't parse (`18.9kB`) is reported as "no budget; run pnpm size:budgets", but that command keeps the entry, so the hint doesn't fix it. AC-001's test catches a malformed limit in CI. Probe: set one limit to `18.9kB`, then run `pnpm size` and `pnpm size:budgets`.

**Drift:** recorded in `## Deviations` in the state file: AC-006's test row, and each change to the locked `tests/size.test.ts`. The script's exports were added to `## Public Surface`.

**Manual checks:** none; every AC has a test. `pnpm exec size-limit` reads `.size-limit.json` and agrees with `pnpm size` (46 checks, all passing), and two runs of `pnpm size:budgets` write the same file.

**Lessons filed:** [knowledge/gotchas/toolchain.md](../../../knowledge/gotchas/toolchain.md) (Vite 8 keeps whitespace in an ES library build; size-limit's units).
