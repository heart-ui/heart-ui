# Right-to-left shots: catch what sticks out past either edge

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

P3-22's ticket M-5 (unconfirmed then): the right-to-left shots check for sideways overflow by comparing `scrollWidth` with `clientWidth`, which misses an element pushed past the start edge.

**Proof:** a probe in Chromium, `html dir="rtl"`, 800 px viewport: an element at `inset-inline-start: -100px` reaches x = 900, and an absolutely placed one at `inset-inline-end: -100px` starts at x = -100, yet `scrollWidth` stays 800 for both. `apps/playground-vite/test/overflow.browser.test.ts` › "names an element pushed past the start edge, which scrollWidth misses in right to left" asserts both facts.

**Root cause:** in right to left, overflow past the start edge isn't scrollable, so it never enters `scrollWidth`; the check only sees what the page can scroll to.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `sidewaysOverflow()` scan, run in the page beside the `scrollWidth` check: every element with a box that reaches past the viewport's left or right edge, unless an ancestor clips it (any `overflow` other than visible, or a `clip-path`) or it is clipped itself (screen-reader text) | Reading `scrollLeft` after scrolling to each end | Overflow past the start edge can't be scrolled to at all |
| The scan lives in `apps/playground-vite/visual/overflow.ts`, self-contained so Playwright can send it to the page, and is tested in the browser suite | Inlining it in `demos.spec.ts` | Inline, it could only be tested by a seeded demo and a full visual run |

## Acceptance criteria

- **AC-001** An element pushed past the start edge in right to left is named.
- **AC-002** An element pushed past the end edge is named.
- **AC-003** An element inside the page, one an ancestor clips, and screen-reader text are not.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | apps/playground-vite/test/overflow.browser.test.ts › names an element pushed past the start edge, which scrollWidth misses in right to left | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts test/overflow` |
| AC-002 | apps/playground-vite/test/overflow.browser.test.ts › names an element pushed past the end edge | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts test/overflow` |
| AC-003 | apps/playground-vite/test/overflow.browser.test.ts › accepts an element inside the page, one an ancestor clips, and screen-reader text | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts test/overflow` |

## Must never break

- Every right-to-left shot passes with the scan, and no baseline changes.

## Out of scope

- Left-to-right shots, which have no overflow check today.

## Review

No review ran: no trigger fired.
