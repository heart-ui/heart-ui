# P3-01 Scroll area

## Why

**Request (verbatim):** P3-01 scroll-area (tasks/phase-3.md, Recipe C one component). User confirmed gate P2-56 is done.

Task [P3-01](../../../tasks/phase-3.md#tier-3-components), Recipe C: `scroll-area`. Catalog row: Reka ScrollArea, no parts, "`orientation`." The spec is [registry/ui/scroll-area/scroll-area.md](../../../registry/ui/scroll-area/scroll-area.md), committed on its own (95ac66f). Lists, logs and panels need a box that scrolls inside a set height with themed scrollbars, reachable by keyboard.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `orientation`: `vertical` (default), `horizontal`, `both`; one bar per direction it scrolls, Reka's corner for `both` | Only Reka's two values; a separate `ScrollBar` part as in shadcn-vue | The catalog says "no parts"; a wide and tall panel needs both. Logged in docs/questions.md. |
| Scrollbars use Reka `type="auto"` (shown whenever the content overflows); `type` not exposed | Reka's default `hover` | A bar hidden until hover hides that there is more; `auto` also renders the same in every screenshot. |
| The viewport is a tab stop only while it overflows in a direction it scrolls, and keeps it while focused; measured by `ResizeObserver` on viewport and content and a `MutationObserver` on the subtree | Reka's fixed `tabindex="0"` | Same rule as `table`'s container (no stop for nothing to scroll); recurring defect: measure content that grows later. Reka sets `tabindex` after the caller's attributes, so the component sets the attribute on the element after mount. |
| `class` goes on the outer box (size), every other attribute on the viewport; a caller's `aria-label`/`aria-labelledby` makes the viewport a `region` | All attributes on the root | The viewport is what takes focus and needs the name; `table` does the same with its container. |
| Outer box `relative flex flex-col`, viewport `min-h-0 flex-1` | Viewport `size-full` | Lets `max-h-*` cap the area as well as `h-*` set it, without arbitrary values. |
| Reka's root rendered `as-child` onto our own element, which writes no `dir`; Reka's `dir` is the element's computed direction, read on mount, resize, mutation, pointer enter and focus | Passing Reka the `ConfigProvider` direction | Reka writes `dir="ltr"` unless told otherwise, so an RTL page's content read left to right (review UI-1); `tabs` follows the page the same way. |
| Thumb `bg-border-control`, rounded, in a `w-2`/`h-2` track with `p-px` | `bg-border` | `border-control` meets 3:1 against `background` and `surface`, so the bar is visible. |

## Acceptance criteria

- **AC-001** Spec, Props `orientation` and `class`: vertical by default, tall content scrolls inside the area's set height with a visible vertical bar in the `border-control` colour and no horizontal bar; with `max-h-*` the area grows with short content and caps, then scrolls.
- **AC-002** Spec, Props `orientation`: `horizontal` scrolls wide content sideways with only a horizontal bar; `both` scrolls both ways with two bars and a corner; content past an edge the area doesn't scroll is clipped.
- **AC-003** Spec, Keyboard and Accessibility: the viewport is a tab stop with a focus ring only while it overflows in a direction it scrolls, including content added or grown later; arrow and page keys scroll it; a focused viewport keeps its stop until focus leaves.
- **AC-004** Spec, Accessibility and Props: a caller's `aria-label` or `aria-labelledby` makes the viewport a named `region`, none without a name; attributes fall through to the viewport and `class` merges last on the outer box.
- **AC-005** Spec, Accessibility: on a right-to-left page (with or without Reka's `ConfigProvider`) the content reads right to left, the area writes no `dir`, and the vertical bar and corner sit at the left edge, also after the page's direction flips; on a left-to-right page the bar is at the right.
- **AC-006** Definition of done 3: axe reports no violations in the demo, light and dark.
- **AC-007** Definition of done 1, 4–6 and the docs page: the registry build includes `scroll-area`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/scroll-area/ScrollArea.test.ts › ScrollArea › vertical | `pnpm test:browser registry/ui/scroll-area/ -t "vertical"` |
| AC-002 | registry/ui/scroll-area/ScrollArea.test.ts › ScrollArea › horizontal and both | `pnpm test:browser registry/ui/scroll-area/ -t "horizontal and both"` |
| AC-003 | registry/ui/scroll-area/ScrollArea.test.ts › ScrollArea › tab stop | `pnpm test:browser registry/ui/scroll-area/ -t "tab stop"` |
| AC-004 | registry/ui/scroll-area/ScrollArea.test.ts › ScrollArea › names and attributes | `pnpm test:browser registry/ui/scroll-area/ -t "names and attributes"` |
| AC-005 | registry/ui/scroll-area/ScrollArea.test.ts › ScrollArea › direction | `pnpm test:browser registry/ui/scroll-area/ -t "direction"` |
| AC-006 | registry/ui/scroll-area/ScrollArea.test.ts › ScrollArea › axe | `pnpm test:browser registry/ui/scroll-area/ -t "axe"` |
| AC-007 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages: bare pages that mount the demo | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- Every other item, its baselines and its docs page stay as they are.
- A viewport that has focus never loses its tab stop while focused (focus would fall to the page).

## Out of scope

- Changing `table`, `combobox` or `select` to use the scroll area; their own scroll containers stay.
- Exposing Reka's `type`, `scrollHideDelay` or `dir` props.

## Review

**What fired:** Security (the diff adds `.changeset/scroll-area.md`; `.changeset/**` is in `areas.sensitive`) and UI (`.vue` files). Code review didn't fire: no public surface, 3 source files, under 300 added code lines, low risk. Run without asking (low risk).

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS, no findings. No `v-html`, network or storage; the only DOM writes are constant `tabindex` values; no secrets.
- **Dependency audit** (`pnpm audit --prod`): PASS. The lockfile is unchanged. Every high and critical advisory is in the private Nuxt playground's tooling (`cross-spawn`, `tar`, `ws`), as in P2-41.
- **UI** (`sdlc:ui-reviewer`): FAIL on one high finding.

| Finding | Fix |
|---|---|
| UI-1 (high): Reka's root wrote `dir="ltr"` on an RTL page with no `ConfigProvider` direction, so content read left to right and the bar sat on the start edge | The root renders `as-child` onto our element, which writes no `dir`. Reka gets the element's computed direction. Tests: an RTL page with no provider, a provider without `dir`, both set, and an LTR page (AC-005) |
| UI-2 (medium): the keyboard AC was tested with `PageDown` only | `ArrowDown`, `PageDown` and `End` on a vertical area, `ArrowRight` on a horizontal one (AC-003) |
| UI-3 (medium): the demo had no `both` area and no `max-h` cap, so the baselines and axe never saw them | A capped `both` deploy log that overflows both ways; 12 baselines regenerated |
| UI-4 (medium): the spec never said the bars draw over the content's edges | The Tokens section says so and gives padding to leave room; the examples and demo use it |
| UI-6 (low): the RTL test set the provider and the page together, so it couldn't catch UI-1 | Covered by UI-1's tests |

**Round 2** (UI closing check): PASS. All round 1 findings are fixed in every instance. Two new lows, both fixed now, test first:

- **R2-1 (bug):** a page whose `dir` flipped with no resize kept the bars on the old edge. The direction is now also read on pointer enter and focus.
- **R2-2:** no RTL test of a horizontal or `both` area. Added one: the bars and corner sit at the left, and `ArrowLeft` scrolls.

**Tickets**

- UI-5 (low): the focus ring follows the viewport's `rounded-sm`, so it doesn't match a caller's `rounded-md` box, and its offset paints over a caller's border. `table`'s container has the same ring.

**Drift:** two extra baselines for the sixth preset, `rose`; the test file was reformatted by Prettier and later made stricter by the review (each recorded in `## Deviations`, red again at Base). AC-005's wording now names the page direction instead of only the `ConfigProvider`, following UI-1.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (Reka ScrollArea writes `dir` and a fixed tab stop) and one line in `docs/sdlc/recurring-defects.md` (a Reka root that writes `dir="ltr"` on an RTL page).
