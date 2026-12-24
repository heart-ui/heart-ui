# registry:api keeps the labels page current

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

P3-22's ticket M-6: `docs/labels.md` is generated from the API snapshots by `pnpm docs:labels`, and only the full unit run notices when it is stale. `pnpm check:item` doesn't run that test, so a label prop changed in one item passes the item's gate, and `pnpm registry:api`, which a changed API already sends people to, leaves the page behind.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `registry:api` writes the labels page after the snapshots, and `registry:api --check` (which `registry:build`, and so `check:item`, runs) reports it stale | Adding the labels test to every `check:item` plan | The page is derived from the snapshots, so the command that writes them writes it too, and the check already in every gate covers it |
| The page is `docs/labels.md` beside the registry folder, kept only where that `docs` folder exists | A `--labels` flag | The repo's layout fixes the path; a test fixture registry has no `docs` folder, so it is left alone |
| `pnpm docs:labels` stays, and the page's intro names `pnpm registry:api` | Removing `docs:labels` | It still writes the page alone, without the type checker |

## Acceptance criteria

- **AC-001** `registry:api` writes the labels page from the snapshots, and `registry:api --check` fails, naming the page and the command, while the page is stale.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/labels-doc.test.ts › writes the labels page beside the registry, and its check fails while the page is stale | `pnpm exec vitest run tests/labels-doc.test.ts -t "beside the registry"` |

## Must never break

- A registry with no `docs` folder beside it (the snapshot test fixtures) checks and writes as before.
- `docs/labels.md` lists the same rows.

## Out of scope

- What the labels page lists.

## Review

No review ran: no trigger fired.
