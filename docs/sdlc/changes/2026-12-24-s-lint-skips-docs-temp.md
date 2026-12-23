# Lint skips the docs build's transient files

## Why

**Request (verbatim):** "continue" (after the A9 tickets; the toolchain flake that hit CI on #90, #92 and #97 was the open item).

**Proof:** `tests/toolchain.test.ts` › "lint exits 0" failed in CI three times with `ENOENT: no such file or directory, open '…/apps/docs/.vitepress/.temp/demo_blocks_*.md.js'` (and locally with `config.ts.timestamp-*.mjs`). The new test shows `prettier --file-info` and ESLint's `isPathIgnored` treat both paths as lintable.

**Root cause:** a VitePress build, which `tests/docs-build.test.ts` runs beside the toolchain suite, writes `.vitepress/.temp/` and `config.ts.timestamp-*.mjs` and deletes them when it ends. Neither is in `.gitignore` (Prettier reads it) or ESLint's ignores, so `pnpm lint` lists them and then fails to read one that the build already removed. The knowledge note called it "a known ticket".

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Ignore `**/.vitepress/.temp/` and `**/*.timestamp-*.mjs` in `.gitignore` and ESLint's global ignores | Running the two suites one after the other; retrying lint | They are build output, like `.vitepress/cache/` and `dist/`, which are already ignored; never source to lint or commit |

## Acceptance criteria

- **AC-001** Prettier and ESLint both ignore a file under `apps/docs/.vitepress/.temp/` and a `config.ts.timestamp-*.mjs`.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/toolchain.test.ts › lint and format skip the docs build's transient file | `pnpm exec vitest run tests/toolchain.test.ts -t "transient file"` |

## Must never break

- Lint still checks every source file it checked before.

## Out of scope

- Other parallel-test interference.

## Review

No review ran: no trigger fired.
