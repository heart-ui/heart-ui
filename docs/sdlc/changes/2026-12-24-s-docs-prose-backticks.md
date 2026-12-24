# Docs site: read backtick runs as Markdown does

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

The todo from the labels fix: the docs site's `prose()` (`apps/docs/scripts/pages.ts`) splits code spans on `` /(`+[^`]*?`+)/ ``, which pairs backtick runs of any lengths, so after an unmatched run (``` A ``<img>` tag ```) the `<` isn't escaped and raw HTML reaches the page, which VitePress compiles as a template.

**Proof:** `tests/docs-pages.test.ts` › "escapes HTML in a note after a backtick run that no run of the same length closes" fails on the old code: `<img>` comes out unescaped.

**Root cause:** the same split the labels page had; Markdown pairs a run only with a later run of the same length.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Export the labels page's length-matching scanner as `escapeOutsideCode` from `scripts/labels-doc.ts` and use it in both places | A second copy of the scanner in `pages.ts`; a new shared module | One scanner, one behaviour; `pages.ts` already imports from `scripts/` |

## Acceptance criteria

- **AC-001** A JSDoc note with a backtick run no later run of the same length closes has its HTML escaped after the run on the item page; a matched span stays as written.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/docs-pages.test.ts › escapes HTML in a note after a backtick run that no run of the same length closes | `pnpm exec vitest run tests/docs-pages.test.ts -t "no run of the same length"` |

## Must never break

- Every generated docs page and `docs/labels.md` are unchanged: no description today has an unmatched run.

## Out of scope

- Nothing else in the docs generator.

## Review

No review ran: no trigger fired.
