# Size: name a budget that isn't a size

## Why

**Request (verbatim):** "tiếp tục" (continue: the open tickets).

P3-23's ticket CR2-2: a hand-edited budget that doesn't parse (`18.9kB`, `1 KB`) is reported as "no budget in .size-limit.json; run pnpm size:budgets", but that command keeps every existing entry, so following the hint doesn't fix it.

**Proof:** `tests/size.test.ts` › "names a budget that is not a size, and the command that sets it again" fails: the message is the missing-budget one.

**Root cause:** `problems()` in `scripts/size.ts` treats an entry whose limit doesn't parse the same as no entry.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A budget that isn't a size gets its own message, quoting it and naming `pnpm size:budgets --item <name>`, which sets that one again | Making `--budgets` also rewrite unparseable entries | `--item` already re-budgets one entry; the fix is the hint |

## Acceptance criteria

- **AC-001** A component whose budget isn't a size (`18.9kB`, `1 KB`, empty, `2.2 kb`) is named with that budget and the `--item` command; a valid budget such as `0.1 kB` still passes.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/size.test.ts › names a budget that is not a size, and the command that sets it again | `pnpm exec vitest run tests/size.test.ts -t "not a size"` |

## Must never break

- A missing budget and an over-budget component keep their messages.

## Out of scope

- Accepting other spellings of kB.

## Review

No review ran: no trigger fired.
