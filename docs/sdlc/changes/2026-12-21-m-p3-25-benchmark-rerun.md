# P3-25 Benchmark rerun

## Why

**Request (verbatim):** "Run the full benchmark" (P3-25, after merging P3-23).

Task [P3-25](../../../tasks/phase-3.md#p3-25-benchmark-rerun): "Deliver: a full run with Tier 3 available, with fixes as in P2-53. Accept: pass rate has not dropped below the beta result. Check: `pnpm benchmark`." Owner: agent, human reviews each fix. The benchmark and its pass conditions are in [agent-support.md](../../agent-support.md#benchmark). As in [P2-53](2026-12-11-l-p2-53-benchmark-fix-loop.md), specs and pass conditions are not edited to raise the score.

**The beta result.** P2-53 ended on two consecutive full runs at commit 481430a: `2026-12-12-3.json` (95%) and `2026-12-12-4.json` (100%). The bar is the lower of the two, 95% (19 of 20): a single run varies by a spec, and that pair is what the beta was accepted on.

**Run 1** (`benchmark/results/2026-12-21.json`, commit 8eb8082, $5.95) passed 18 of 20 (90%):

| Spec | What failed | Cause | Kind |
|---|---|---|---|
| 09 product catalog | axe `heading-order` | The page's `page-header` title is the `h1`; the agent wrote each product card's name as an `h3`, skipping `h2`. `CardTitle`'s doc says to set `as` for the outline, but `layout-rules.md` never says headings go down one level at a time, so an agent writing its own heading has no rule to follow, and audit doesn't check levels | Unclear rule |
| 13 billing | layout: `dashboard` instead of `settings` | The agent chose `dashboard` because "Settings caps its content width, which would squeeze three plan cards". `settings.md` says the options are capped at `content-narrow` and stops there; it doesn't say that three cards fit, although its own "Use when" names billing. 13 also failed on its layout in P2-53's run 1 (no layout), so it recurs | Docs gap |

**Run 2** (`benchmark/results/2026-12-21-2.json`, not a full run, not kept towards AC-003): specs 01–10 and 12 passed; the maintainer's usage limit stopped it at 14. Two failures:

| Spec | What failed | Cause | Kind |
|---|---|---|---|
| 11 invoices | axe `label-content-name-mismatch` | The agent's own `aria-label` on a button doesn't contain its visible text. The same class failed 18 (P2-53 run 1) and 16 (P2-53 run 5); P2-53 left it as an agent choice because it didn't recur, which no longer holds. Run 2's projects are gone, so whether a library trigger is involved is unproven | Unclear rule (to confirm) |
| 13 billing | layout: `dashboard` again, "the Settings layout's content column is too narrow for three plan cards" | The docs fix above reached `settings.md`, but `get_item` and `search_items` also return the item's metadata, which still says "one column capped at `content-narrow`". A probe page (`settings` inside `app-shell`, with its nav, three plan cards of five features) measured the cards at 144 px at 768 (a "Choose Business" button spills past its card), 167 px at 1024, 231 px at 1280 and 245 px at 1440. So the run 1 sentence "fits three cards side by side from 768 px" is wrong, and the agents' worry is partly right: in `app-shell`, `settings` fits three cards across only from 1280. Even the passing beta run 4 put the cards in the header slot "because the layout's body column is too narrow" | Layout width (the owner's call) |

**Single-spec runs** (on a Claude login the owner chose): before the naming rule, 11 failed again and 13 went 1 of 2; axe on 11's built page named its Date range button (`aria-label="Date range: Any date"` over two spans Vue joined without a space). After it, 11 passed twice and 13 once.

**Run 3** (`benchmark/results/2026-12-23.json`, $5.79) passed 18 of 20 (90%), below the 95% bar. 09 and 11 passed. Two failures:

| Spec | What failed | Cause | Kind |
|---|---|---|---|
| 13 billing | layout: `detail-page` | "I picked it because it gives full width. The Settings layout caps its column at a narrow width, which is too tight for three plan cards." Since the docs fix 13 has failed 3 of 5 runs: the width is real below 1280 px, and docs alone don't settle it | Layout width |
| 17 edit article | mustInclude: status "Save status" | The page shows "Save status: All changes saved" in a `role="status"` region with no name: a status region isn't named from its content. 17 passed before the new rule; its wording ("a control that shows text is named by it: no `aria-label`") likely led the agent to leave the region unnamed | Regression from AC-004's wording (likely) |

**Run 4** (`benchmark/results/2026-12-23-2.json`, $5.82), after narrowing the naming rule to buttons and links (the owner's choice: no change to `settings`, one more run), passed 20 of 20 (100%): AC-003 is met. 13 passed on `settings` this time, but it failed 3 of 5 runs after the docs fix, so it stays the spec most likely to miss; a wider `settings` for card rows is a ticket for the owner.

**Kept results:** runs 1, 3 and 4. Run 2 (stopped by the usage limit) and the single-spec runs are not kept, as in P2-53.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `layout-rules.md` § Page structure gains the heading rule: headings go down one level at a time from the `page-header`'s `h1`, with `CardTitle`'s `as` and `form-section`'s `headingLevel` set to fit | An audit check for heading levels | `layout-rules.md` is what agents read first (served as agent docs). An audit check would have to know every block's own heading levels; it is a ticket, since the rule alone gives agents what they lacked |
| `settings.md` and its metadata say a row of three cards goes side by side from 1280 px (`xl`) and stacks below, and billing stays in `settings`; dashboard's page and `avoidWhen` send settings topics, billing included, to `settings`. Both layouts go to 0.2.1 with a `heart-ui` patch changeset, since their published JSON changes. Chosen by the owner after the run 2 probe | Widening `settings` for card rows; leaving 13 as an agent choice; editing spec 13 | The probe showed three cards fit inside `app-shell` from 1280 px only, so the docs say what is true rather than change the layout and its baselines. Agents read the metadata along with the page, so both carry it. Specs are never edited to raise the score |

## Acceptance criteria

- **AC-001** `layout-rules.md` § Page structure says headings go down one level at a time from the `page-header`'s `h1`, naming `CardTitle`'s `as` and `form-section`'s `headingLevel`.
- **AC-002** `settings.md` and its metadata (`regions.default`, what `get_item` and `search_items` return) say a row of three cards, such as billing's plans, goes side by side from 1280 px and stacks below; `dashboard.md` and dashboard's `avoidWhen` send settings topics such as billing to `settings`; both layouts move to 0.2.1 with a `heart-ui` patch changeset.
- **AC-004** `layout-rules.md` § Actions and the agent rules `heart-ui init` writes say a button or link that shows text is named by it: no `aria-label`, and the text written to read as the name in one text (`Date range: Any date`); an icon-only button and a region such as `role="status"`, which isn't named from its content, take an `aria-label`.
- **AC-003** A full `pnpm benchmark` run after the fixes passes at least 19 of 20 (the beta result's 95%), and its results file is committed.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/layout-guidance.test.ts › P3-25 heading order | `pnpm exec vitest run tests/layout-guidance.test.ts -t "P3-25 heading order"` |
| AC-002 | tests/layout-guidance.test.ts › P3-25 settings width | `pnpm exec vitest run tests/layout-guidance.test.ts -t "P3-25 settings width"` |
| AC-004 | tests/layout-guidance.test.ts › P3-25 accessible names (and packages/cli/test/init.test.ts › writes AGENTS.md, in the full suite) | `pnpm exec vitest run tests/layout-guidance.test.ts -t "P3-25 accessible names"` |
| AC-003 | manual | manual: `pnpm benchmark` runs 20 real Claude Code sessions (about $6 of the maintainer's usage), so it runs once by hand after the fixes; its results file is the evidence |

## Must never break

- No benchmark spec or pass condition changes.
- No registry code, token or baseline changes: only the two layouts' docs and metadata.

## Out of scope

- An audit check for heading levels (a ticket); widening the `settings` layout.

## Review

**What fired:** Security, because the diff touches `.changeset/**` (`areas.sensitive`). Code didn't fire: no public surface, a small diff, low risk. UI didn't fire. Security ran without asking (low-risk M).

**Round 1.** Security (`sdlc:code-reviewer`, security section): **PASS**. The changesets are prose; the agent-rules line is a fixed template with no interpolation; the layouts change only wording and version. The three results files hold no paths (redacted to `<work>`), tokens, keys or personal data, only the agents' placeholder fixtures. One low finding, S-1: the record named the employer account that paid for the runs, in a public repo. Fixed in passing: the wording now says the owner chose the login.

**Benchmark:** run 4 passed 20 of 20 (AC-003, checked by reading `benchmark/results/2026-12-23-2.json`). Cost of P3-25's runs: about $23.

**Tickets:**
- `settings` fits three cards across inside `app-shell` only from 1280 px, and spec 13 failed 3 of 5 runs after the docs fix: a layout change (a topic that can fill the row for card content) is the owner's call.
- An audit check for skipped heading levels, so `heart-ui audit` catches what axe caught in 09.

**Drift:** recorded in `## Deviations` in the state file: AC-004 and its files, the two layouts' metadata and snapshots with the changeset, the kept results files, and each test change.

**Manual checks:** AC-003, by the run's results file. The probe page (three plan cards in `settings` inside `app-shell`) was measured at 768, 1024, 1280 and 1440 px and then deleted.

**Lessons filed:** [knowledge/gotchas/cli.md](../../../knowledge/gotchas/cli.md) (agents read item metadata; a rule for agents can overreach), [knowledge/gotchas/registry-items.md](../../../knowledge/gotchas/registry-items.md) (Vue drops the space between elements on separate lines).
