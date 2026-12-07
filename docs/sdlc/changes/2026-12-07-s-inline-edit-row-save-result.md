# inline-edit-row: only a string from @save is a message

## Why

**Request (verbatim):** 1-3 (item 3: the follow-ups from P2-39, starting with "`inline-edit-row`'s save treats any non-empty result as a message, so a result like `{ ok: true }` shows "[object Object]".")

P2-39's code review (CR-001) found that `confirm-dialog` showed any truthy `@confirm` result as a message, and `inline-edit-row` has the same check. An inline handler such as `@save="api.update(id, $event)"` hands back what the request resolved to, so `{ ok: true }` keeps the row open, marks the field invalid and shows "[object Object]".

**Proof:** `InlineEditRow.test.ts` › "closes when onSave resolves to a value that is not a string" fails at `main` (7f00a47): the row stays open.

**Root cause:** `save()` in `InlineEditRow.vue` treats any truthy result of `onSave` as a message (`if (message)`).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Only a non-empty string from `@save` is a message; any other result saves and closes, as `confirm-dialog` does. | Narrowing the prop type alone | The type doesn't reach an inline template handler, whose result is whatever the request resolved to. |
| `meta.version` stays 0.1.0. | 0.1.1 | `inline-edit-row` isn't released yet: its changeset is still pending. |

## Acceptance criteria

- **AC-001** `@save` resolving to something that isn't a string (such as `{ ok: true }`) saves the value and closes the row, with no message.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › saving › closes when onSave resolves to a value that is not a string | `pnpm test:browser registry/blocks/inline-edit-row/ -t "not a string"` |

## Must never break

- A string `@save` returns still shows under the field and keeps the row open; a rejection still shows `saveErrorLabel`.

## Out of scope

- Any other change to `inline-edit-row`.

## Review

- **Fired and ran:** security, because the diff touches `.changeset/**` (`areas.sensitive`); UI, because it touches a `.vue` file (`areas.ui`). No code review: `## Public Surface` is none.
- **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS, no findings.
- **UI** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: PASS, no findings.
- **Fixed:** nothing beyond AC-001.
