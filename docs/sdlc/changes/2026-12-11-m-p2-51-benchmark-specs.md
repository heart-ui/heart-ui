# P2-51 Benchmark specs

## Why

**Request (verbatim):** Merge PR #71 into main; then go on to P2-51 benchmark specs. (The working loop's next ready task, tasks/phase-2.md.)

The task is [tasks/phase-2.md, P2-51](../../../tasks/phase-2.md#p2-51-benchmark-specs): "20 files in `benchmark/specs/` with frontmatter `acceptedLayouts` and `mustInclude`." Accept: "no spec names a Heart UI component, block, or layout in its body." The owner line is "agent drafts, human reviews": the specs are drafts for the maintainer to review in the pull request.

[agent-support.md, Benchmark](../../agent-support.md#benchmark) lists the 20 screens and their accepted layouts. Each spec "states the user, the primary task, the data shape, the required elements, and the states to show. It never names a component." Pass condition 5 checks each `mustInclude` element "by role and accessible name". P2-52's runner reads these files.

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| **Files and frontmatter.** The files are `benchmark/specs/NN-<slug>.md`, `01` to `20` in the doc's order. Every frontmatter line is valid YAML whose value is JSON:<ul><li>`acceptedLayouts: ["list-filters"]` on one line.</li><li>`mustInclude:`, then one `- {"role": "button", "name": "Delete selected"}` per element.</li></ul>A reader parses each value with `JSON.parse`. | A YAML dependency | No YAML parser is in the workspace, and the task names none. The subset is still YAML for anyone else reading it. |
| **Body.** Five sections in this order: `## User`, `## Primary task`, `## Data`, `## Required elements`, `## States`. States always covers empty, loading, error and long content, the four every data region handles. Each `mustInclude` element appears in Required elements with its accessible name in double quotes, so the agent knows the name the check looks for. | Names left to the agent | The check is by role and name, so the spec must say the name. |
| **mustInclude.** Roles are ARIA roles Playwright's `getByRole` accepts (`heading`, `button`, `link`, `textbox`, `searchbox`, `combobox`, `checkbox`, `switch`, `tab`, `table`, `dialog`, `status`, `navigation`, `region`, `list`). Each spec lists 4 to 8 elements: the page heading, the primary action, and what makes that screen that screen. | Listing every control | A short list scores what the spec is about and leaves room for the agent's own choices. |
| **"Names a component".** The body counts as naming a Heart UI item when it holds any of:<ul><li>a hyphenated item name (`list-filters`, `filter-bar`)</li><li>an item name in backticks</li><li>a component tag (`<Button`)</li><li>a multi-word PascalCase identifier (`PageHeader`)</li><li>the words "Heart UI"</li></ul>Plain words for what users see ("a table of invoices", "a dialog to invite someone") are allowed: the doc's own screen list uses them, and a product spec can't avoid them. | Banning every item name as a word | Fourteen item names are everyday words (`table`, `dialog`, `tabs`, `card`, `settings`, `dashboard`); banning them would ban the screen list itself. See `docs/questions.md`. |
| **The test.** `tests/benchmark-specs.test.ts` checks:<ul><li>exactly 20 specs, numbered `01` to `20`</li><li>each file's `acceptedLayouts` equals its row in agent-support.md, and each name is a layout in the registry</li><li>`mustInclude` holds 4 to 8 `{role, name}` entries with allowed roles, each name quoted in the body</li><li>the five sections are present, in order, and States names all four states</li><li>no body names an item, by the rule above</li></ul> | — | The task's acceptance, plus the shape P2-52 relies on. |

| **Scoring (after review round 1).** Every `mustInclude` element is on screen at load: none that appears only after a selection, a hover, or on another person's view. agent-support.md now states:<ul><li>Matching: at 1280 px, at least one visible match, the name equal to the given one or starting with it at a word boundary, ignoring case.</li><li>The agent gets the body only, never the frontmatter.</li></ul> | Exact names; the whole file to the agent | Tabs carry counts, per-row buttons repeat, and the frontmatter lists the accepted layouts. See `docs/questions.md`. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** `benchmark/specs/` holds 20 specs, `01` to `20`. Each spec's `acceptedLayouts` matches its row in agent-support.md's spec list, and each name in it is a layout in the registry.
- **AC-002** Each spec's frontmatter `mustInclude` lists 4 to 8 elements as `{role, name}`, with allowed ARIA roles. Every name appears in double quotes in Required elements, with its kind of control said beside it on the same line ("the button", "a search field", "drop-down", "the heading").
- **AC-003** Each body has User, Primary task, Data, Required elements and States, none empty, in that order, and States covers empty, loading, error and long content.
- **AC-004** No spec body names a Heart UI component, block or layout: no hyphenated item name (also written with spaces or underscores, as in "detail page"), no item name in backticks, no component tag, no multi-word PascalCase identifier, and no "Heart UI".

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/benchmark-specs.test.ts › AC-001 | `pnpm exec vitest run tests/benchmark-specs.test.ts -t "AC-001"` |
| AC-002 | tests/benchmark-specs.test.ts › AC-002 | `pnpm exec vitest run tests/benchmark-specs.test.ts -t "AC-002"` |
| AC-003 | tests/benchmark-specs.test.ts › AC-003 | `pnpm exec vitest run tests/benchmark-specs.test.ts -t "AC-003"` |
| AC-004 | tests/benchmark-specs.test.ts › AC-004 | `pnpm exec vitest run tests/benchmark-specs.test.ts -t "AC-004"` |

## Definition of Done

Not configured. The project's definition of done applies through `pnpm check`'s unit tests and lint. The maintainer reviews the drafts ("human reviews").

## Must never break

- No registry item, package or build output changes.

## Failure modes

- **A spec that leaks the answer** (names the layout to use): AC-004 fails it.
- **A spec whose required names the runner can't find** (the name isn't in the body): AC-002 fails it.
- Concurrency, persisted data, migration and deploy: none apply.

## Out of scope

- The runner and the scorer (P2-52).
- Fixing items after benchmark runs (P2-53).

## Review

- **Recommended and chosen:** code review, by the trigger list (low risk, not asked). It fired on the Public Surface (the `benchmark/specs` frontmatter that P2-52 reads). Security didn't fire: no auth, input or dependency path. The UI review didn't fire, since no `.vue` file changed.
- **Verdicts:**
  - Round 1: code (`sdlc:code-reviewer` on opus) → `.sdlc/.work/findings/2026-12-11-m-p2-51-benchmark-specs/code-reviewer-r1.md` → FAIL on CR-001, CR-002 and CR-004.
  - Round 2: → `code-reviewer-r2.md` → PASS, with lows CR-010, CR-013 and CR-014.
- **Fixed:**
  - **CR-001, CR-005:** required elements shown only after a selection, on someone else's view, or per row behind a menu were taken out of `mustInclude`, and specs 12 and 19 got replacements.
  - **CR-002, CR-003, CR-008, CR-013:** agent-support.md says how names match (1280 px, at load, a visible match, equal or starting at a word boundary, ignoring case) and that the agent gets the body only.
  - **CR-004:** each required line names its kind of control, and the test checks it.
  - **CR-006:** specs 06 and 13 say their sections share one page.
  - **CR-007, CR-009, CR-010 (in part):** stricter leak and section checks; only folders with `item.json` count as items.
  - **CR-012:** spec 20 gains a date range.
- **Not fixed (low):**
  - **CR-010:** the PascalCase rule would flag brand names (GitHub). No spec uses one.
  - **CR-011:** P2-52 should share the frontmatter reader rather than write a second one.
  - **CR-014:** the role-word check could pass on a neighbouring element's word, or on a longer word. Every current line is correct.
- **Trust anchor:** the user accepted the tightened AC-002, AC-003 and AC-004 after round 1.
- **Drift and manual checks:**
  - **Deviations:** the test changes in round 1; agent-support.md's scoring words.
  - **Manual ACs:** none. The owner reviews the drafts in the PR ("human reviews").
- **Security:** no dependency changed.

