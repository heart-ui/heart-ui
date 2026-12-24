# Labels page: read backtick runs as Markdown does

## Why

**Request (verbatim):** "The small ones" (the open tickets).

P3-22's tickets: round 2 L-1 (unconfirmed), `prose()` in `scripts/labels-doc.ts` treats any backtick run as opening a code span, so after an unmatched run (``` A ``<img>` tag ```) the `<` isn't escaped and raw HTML reaches the docs page; and round 1 L-2, the labels test reports a label prop with no default as missing the word "undefined".

**Proof:** `tests/labels-doc.test.ts` › "escapes HTML after a backtick run that no run of the same length closes" fails on the old code: `<img>` comes out unescaped.

**Root cause:** `prose()` split on `` /(`+[^`]*?`+)/ ``, which pairs runs of any lengths; Markdown pairs a run only with a later run of the same length.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A small scanner pairs each backtick run with the next run of the same length; an unmatched run is plain text and what follows it is escaped | A cleverer regex | Pairing runs by length is what Markdown does and a regex can't express it simply |

## Acceptance criteria

- **AC-001** A description with a backtick run no later run of the same length closes has its HTML escaped after the run; a matched span stays as written.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/labels-doc.test.ts › escapes HTML after a backtick run that no run of the same length closes | `pnpm exec vitest run tests/labels-doc.test.ts -t "no run of the same length"` |

## Must never break

- `docs/labels.md` is unchanged: no description today has an unmatched run.

## Out of scope

- The docs site's `prose()` in `apps/docs/scripts/pages.ts`, which splits the same way (a todo).

## Review

No review ran: no trigger fired.
