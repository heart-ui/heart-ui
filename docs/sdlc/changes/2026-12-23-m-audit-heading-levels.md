# Audit: heading levels (A9)

## Why

**Request (verbatim):** "add the heading-level audit check"

A ticket from [P3-25](2026-12-21-m-p3-25-benchmark-rerun.md#review): benchmark spec 09 failed axe's `heading-order` (a card name written as an `h3` right under the page's `h1`) while `heart-ui audit` passed it. `layout-rules.md` now says headings go down one level at a time; this check lets an agent's own audit catch a skip before axe does. Audit is the agent's last step ([agent-support.md](../../agent-support.md#audit-checklist)).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A new check `A9`: in template order, a heading more than one level below the heading before it fails; going back up any number of levels passes; the first heading in a file has nothing before it and passes | Folding it into A7; requiring the first heading to be an `h1` | axe's `heading-order` judges each heading against the one before it, and a part split out of a screen doesn't know the level above it |
| A heading is a native `h1`–`h6`; `PageHeader` (an `h1`); `CardTitle` (its `as`, `h3` by default; a literal `as` that isn't a heading, such as `p`, is no heading); `AccordionTrigger` (an `h3`, Reka's `AccordionHeader`); `role="heading"` with an `aria-level`; and the blocks with a `heading-level` prop, at their defaults: `SignInCard` 1; `ActivityFeed`, `ChartCard`, `FileUploadPanel`, `FormSection`, `NotificationList` and `ProfileSummary` 2. A literal level (`as="h2"`, `heading-level="3"`, `:heading-level="3"`) counts; a bound one is unknown | Reading the installed items' source for their defaults | The registry is the source of these defaults today; reading the project's copies would need the item files resolved and parsed |
| An unknown level passes and makes the next heading pass too | Guessing a level | A false failure costs an agent a needless fix; axe still runs in the benchmark |
| The branches of a `v-if` / `v-else-if` / `v-else` chain are each judged against the heading before the chain, and the heading after the chain against the deepest branch end (unknown if any is) | Treating branches as a sequence | Only one branch renders |
| Headings in content not rendered at load are left out: a modal (`dialog`, `*Dialog`, as A8 reads it), and the content of `Drawer`, `Sheet`, `Popover`, `DropdownMenu`, `ContextMenu`, `Tooltip`, `HoverCard`, `Select`, `Combobox`, `NavigationMenu`, `Accordion`, `Collapsible` and `Tabs` (only the selected panel renders, and which one is unknown statically) | Counting them | They aren't rendered at load, where axe reads the page, and a dialog's title is its own outline |
| A9 runs on screens and their parts alike; a `heart-ui` minor changeset (`@heart-ui/mcp` is private, so its description change takes none) | A screen-only check | A part's own headings can skip as well |

## Acceptance criteria

- **AC-001** A9 fails a native heading more than one level below the heading before it (an `h3` after an `h1`), naming both levels and the line, and passes `h1`, `h2`, `h3` and a return from `h4` to `h2`.
- **AC-002** A9 reads the Heart UI parts' levels: `PageHeader` as `h1`, `CardTitle` as `h3` or its literal `as`, the blocks' `heading-level` (literal or a bound number) or their defaults, `AccordionTrigger` as `h3`, `role="heading"` with `aria-level`, and a `CardTitle` with a literal non-heading `as` as no heading.
- **AC-003** A9 passes a bound level and the heading after it, and the first heading in a file whatever its level.
- **AC-004** A9 judges each branch of a `v-if` chain against the heading before the chain.
- **AC-005** A9 leaves out headings inside a modal, a drawer or sheet, a popover's, menu's or select's content, and collapsed accordion or collapsible content, and tab panels.
- **AC-006** `heart-ui audit` reports A1 to A9 for every file, and the docs that list the checks (agent-support, registry, README, the docs site's building-a-screen page, the command's summary, the MCP tool's description) name A9.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | packages/cli/test/audit.test.ts › A9 skipped level | `pnpm --dir packages/cli exec vitest run test/audit.test.ts -t "A9 skipped level"` |
| AC-002 | packages/cli/test/audit.test.ts › A9 Heart UI parts | `pnpm --dir packages/cli exec vitest run test/audit.test.ts -t "A9 Heart UI parts"` |
| AC-003 | packages/cli/test/audit.test.ts › A9 unknown levels | `pnpm --dir packages/cli exec vitest run test/audit.test.ts -t "A9 unknown levels"` |
| AC-004 | packages/cli/test/audit.test.ts › A9 v-if branches | `pnpm --dir packages/cli exec vitest run test/audit.test.ts -t "A9 v-if branches"` |
| AC-005 | packages/cli/test/audit.test.ts › A9 overlays | `pnpm --dir packages/cli exec vitest run test/audit.test.ts -t "A9 overlays"` |
| AC-006 | packages/cli/test/audit.test.ts › A9 listed | `pnpm --dir packages/cli exec vitest run test/audit.test.ts -t "A9 listed"` |

## Must never break

- A1 to A8 report what they did before, on the same files.
- The reference screen in the tests passes every check.

## Out of scope

- Reading a project's own copies of the items for their heading defaults; ordering a layout's slots by its regions rather than template order.

## Review

**What fired:** Security, because the diff touches `.changeset/**` (`areas.sensitive`); Code, because `## Public Surface` adds A9 and changes `checkIds`. UI didn't fire. Both ran without asking (low-risk M).

**Round 1.**
- Security (`sdlc:code-reviewer`, security section, also asked about denial of service on untrusted files): **PASS**. The regexes are anchored and linear, recursion is bounded by the parser's depth limit, and the work is linear. One edge below its bar: `Math.max(...ends)` spreads one argument per `v-if` branch. Fixed in passing with a loop.
- Code (built-in `code-review high --max-findings all`): **FAIL — CR1-1, CR1-2, CR1-3**, each rated medium and a bug, each reproduced by the reviewer:
  - CR1-1: a closed `Drawer`'s (and `Sheet`'s) content was read. Fixed: left out.
  - CR1-2: `AccordionTrigger` renders an `h3` (Reka's `AccordionHeader`) and wasn't counted; accordion content was read. Fixed: an `h3`; `Accordion` and `Collapsible` content left out.
  - CR1-3: `CardTitle as="p"` (as in `StatsRow`) counted as an unknown heading and hid the next skip. Fixed: a literal non-heading `as` is no heading.
  AC-002 and AC-005 were widened for these; the owner accepted it (trust anchor).

**Round 2.** Code (`sdlc:code-reviewer`): **FAIL — CR2-1**.
- CR2-1 (high): CR1-3's fix read a template-literal `as` (`` `h${level}` ``, the registry's own idiom) as no heading, a false failure against AC-003. Fixed: a bound template literal is unknown, with a test that failed first.
- CR2-2 (medium): inactive tab panels were read in sequence. Fixed: tab panels are left out (AC-005 widened again; the owner accepted it).
- CR2-3 (low): the message for an `AccordionTrigger` asked to change a level that can't change. Fixed: it asks for a heading before it.
- Fixed in passing: the changeset's and `registry.md`'s list of what's left out.

**Round 3.** Code (`sdlc:code-reviewer`, the last round): **PASS**. Every round 2 finding is gone; no fix added a high. Fixed after it, as local corrections with tests: CR3-1, after a `Tabs` the next heading now follows an unknown level (one panel renders), not the heading before the tabs; CR3-3, a test for a template-literal `heading-level`. Wording fixed in passing: the changeset names `role="heading"`, `registry.md` says a block's literal `heading-level` counts, and the accordion message no longer names the element twice.

**Tickets:**
- CR3-2: `<component :is="`h${level}`">` (as `NotificationList` renders its title) isn't read as a heading; read its `is` like `CardTitle`'s `as`.
- CR2-4 (unconfirmed): a closed native `<details>` is read; axe leaves it out.
- CR2-5 (by design): content open at load (`default-value`, `default-open`, `open`) is left out, so a skip inside it passes A9.

**Drift:** recorded in `## Deviations` in the state file: each change to the locked audit test; `checkIds` added to `## Public Surface`.

**Manual checks:** none; every AC has a test.

**Lessons filed:** none beyond this record.
