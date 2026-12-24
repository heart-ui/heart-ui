# A right-to-left guide

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

P3-22's tickets M-4 and M-7 (unconfirmed then), and the gap its questions entry left open ("the docs say so for the dropdown and breadcrumb, not yet in one place"):

- **M-4:** the right-to-left shots always wrap the demo in Reka's `ConfigProvider`, so parts that write Reka's `dir="ltr"` in an app that sets only `html dir` don't show in them.
- **M-7:** without the provider, `radio-group`'s arrow keys step left to right.

Reka parts read their direction from `ConfigProvider` and fall back to left to right without it. That is how Reka works, not a bug Heart UI can fix item by item: a provider can't even be told apart from one left at its default. A probe mounting every `ui` demo with only `html dir="rtl"` set found `dir="ltr"` written at rest by the combobox root and the select trigger only; a browser test confirmed M-7 (ArrowLeft from the middle option moves to the left-to-right previous one without the provider, and to the next one with it). Many items already read the page's direction themselves (tabs, slider, calendar, the date fields, context menu and others).

So the setup an app needs goes in one published guide, and the shots stay as they are: they run the documented setup.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A guide, `docs/right-to-left.md`, published at `/guide/right-to-left`: `dir="rtl"` on `html` and on Reka's `ConfigProvider` at the app root, why both, what goes left to right without the provider, and a link to every item doc that says so | Making the nine items that need the provider read the page's direction themselves | Possible after mount, as tabs and slider do, but it changes nine items' output (versions, changesets, new shots): a todo of its own, not part of documenting today's setup |
| Shots without the provider stay out | Adding them | They would show the undocumented setup |
| The guide's test finds the items that need the provider from their docs, so a new one has to be linked | A fixed list | The list would go stale |

## Acceptance criteria

- **AC-001** The guide is published at `/guide/right-to-left` with the title "Right to left".
- **AC-002** It shows `dir="rtl"` on `html` and on `ConfigProvider`, and links every `ui` item doc that tells right-to-left apps to set the provider.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/docs-pages.test.ts › is a site guide at /guide/right-to-left | `pnpm exec vitest run tests/docs-pages.test.ts -t "right-to-left guide"` |
| AC-002 | tests/docs-pages.test.ts › sets the direction on html and on Reka’s ConfigProvider, and links every item that needs it | `pnpm exec vitest run tests/docs-pages.test.ts -t "right-to-left guide"` |

## Must never break

- The other guides and the site build.

## Out of scope

- Any change to how an item reads its direction.

## Review

- Code (built-in `code-review`, high, round 1), fired by the changed `guides` export: **FAIL**, two findings, both important and both fixed.
  - CR-1: the guide said the date fields need the provider, which their docs contradict. The first probe loaded each demo with `dir=ltr`, which also set `html`, so it couldn't tell a part that follows the page from one that defaults to left to right. Probed again with only `html dir="rtl"`: only the combobox and select write `ltr`. The guide now names those.
  - CR-2: the guide said every Reka part needs the provider. It now names the ones that do, and lists the items that follow the page themselves.
- Code (`sdlc:code-reviewer`, round 2): **FAIL** on CR-3 (high): tooltip and popover content and the sidebar trigger also need the provider, yet the guide said the rest follow the page. Confirmed in a browser test (an open tooltip's and popover's popper wrapper is `dir="ltr"` with only `html dir="rtl"`); the guide now lists them, and the "rest" sentence no longer covers them. CR-1 and CR-2 confirmed gone. CR-4 (low, ticket): the guide's test finds the items that need the provider from their docs, and those added here say nothing of it; the todo to make them follow the page replaces the list. CR-5 (low): moot after the rewording.
- Code (`sdlc:code-reviewer`, round 3): **FAIL** on CR-6 (high), from round 2's fix: the guide added the date pickers' popover calendar to what needs the provider, but `DatePicker` and `DateRangePicker` pass the page's direction to the popover and calendar themselves (their "no provider" tests). CR-3 confirmed gone. The owner chose one more fix round: the clause is gone and the date pickers are named among the items that follow the page.
- Code (`sdlc:code-reviewer`, round 4, granted by the owner past the cap): **PASS**. CR-6 gone in every instance; every claim of which items need the provider holds against the code. CR-4 stays a ticket (covered by the todo to make those items follow the page).
