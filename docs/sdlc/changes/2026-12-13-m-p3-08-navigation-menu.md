# P3-08 Navigation menu

## Why

**Request (verbatim):** continue p3-08

Task [P3-08](../../../tasks/phase-3.md#tier-3-components), Recipe C: `navigation-menu`. Catalog row: Reka NavigationMenu, parts List, Item, Trigger, Content, Link, "Horizontal top navigation." The spec is [registry/ui/navigation-menu/navigation-menu.md](../../../registry/ui/navigation-menu/navigation-menu.md), committed on its own (a7b75e3). Marketing sites and docs sites put their top navigation in a row of links and of buttons that open panels of more links.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Six parts: `NavigationMenu` and the catalog's five; the root renders Reka's `NavigationMenuViewport` itself, under the list | A public Viewport part; panels placed in their item with no viewport | Reka's viewport keeps a panel on screen (it clamps the panel's position to the page), which an in-place panel at 375 px can't; the catalog lists no Viewport part, so it stays inside the root. |
| The viewport sits `absolute` below the `nav` and binds Reka's `--reka-navigation-menu-viewport-left` in an inline `style` holding only that variable | A CSS-variable class | Lint refuses CSS-variable classes; `dropdown-menu` binds Reka's variable the same way. |
| Reka's root renders `as-child` onto our `nav`, which binds only the caller's `dir`; Reka gets the computed direction, watched as `slider` does | Reka's `dir` | Reka writes `dir="ltr"` on the `nav` unless told (recurring defect). |
| In right to left, the list handles `ArrowLeft` and `ArrowRight` between top-level items itself, in a capture listener | Reka's handler | Reka's item calls `useArrowNavigation` without its direction, so `ArrowRight` always moves to the next item in source order: backwards on an RTL page. |
| `NavigationMenuLink` declares `href`, bound only when set and never with `asChild`; with `asChild`, it never binds an unset `aria-current` onto the child | Leaving `href` to fallthrough | Spec examples are type-checked; a router link computes its own `href` and `aria-current` (recurring defect). |
| A panel is 18 rem wide by default (`w-72`), and a caller's `class` widens it | Sized to its content | A panel sized to long descriptions overflows a 375 px screen. |
| A link in a panel is a block row; a top-level link looks like a trigger: one part, styled by where it sits (the panel provides a flag) | Two link parts | The catalog has one Link part. |
| Reka's API read from the pinned `reka-ui@2.11.0` source in `node_modules` | Upstream docs for a later version | The source is the version items install. |

## Acceptance criteria

- **AC-001** Spec, Props and Keyboard: a click on a trigger opens its panel (`aria-expanded`, `update:modelValue` with the item's `value`) and a second click closes it; `v-model` from the page opens a panel; a pointer resting on a trigger opens it and leaving closes it; `Escape` closes and returns focus to the trigger; a click outside closes it.
- **AC-002** Spec, Keyboard: `ArrowRight`, `ArrowLeft`, `Home` and `End` move between top-level items, skipping a disabled trigger; `Enter` opens a panel; `ArrowDown` moves into it and on through its links; `Tab` from an open trigger enters its panel and, after its last link, goes on to the next top-level item.
- **AC-003** Spec, Props and Events: an `active` link has `aria-current="page"` and a heavier weight, and no other link has `aria-current`; following a link emits `select`, closes its panel and returns focus to the trigger; `select` with `preventDefault()` keeps the panel open; with `asChild`, a router link keeps the `href` and `aria-current` it computes; `href` renders on the `a`.
- **AC-004** Spec, Props and Accessibility: `class` merges last on every part; a disabled trigger is a disabled button that opens nothing; the chevron is hidden from screen readers; a link in a panel is a block row and a top-level link is not.
- **AC-005** Spec, direction: on a right-to-left page, with no `ConfigProvider` or one without `dir`, the menu writes no `dir="ltr"` and `ArrowLeft` moves to the next top-level item; after the page flips to right to left with no interaction, it does too; a `dir` set on the menu is kept.
- **AC-006** Spec, Tokens: at 375 px, the last trigger's open panel lies wholly on screen.
- **AC-007** Definition of done 3: axe reports no violations in the demo (closed, light, dark, 375 px) and with a panel open, light and dark.
- **AC-008** Definition of done 1, 4–6 and the docs page: the registry build includes `navigation-menu`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › opening | `pnpm test:browser registry/ui/navigation-menu/ -t "opening"` |
| AC-002 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › keyboard | `pnpm test:browser registry/ui/navigation-menu/ -t "keyboard"` |
| AC-003 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › links | `pnpm test:browser registry/ui/navigation-menu/ -t "links"` |
| AC-004 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › parts | `pnpm test:browser registry/ui/navigation-menu/ -t "parts"` |
| AC-005 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › direction | `pnpm test:browser registry/ui/navigation-menu/ -t "direction"` |
| AC-006 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › small screens | `pnpm test:browser registry/ui/navigation-menu/ -t "small screens"` |
| AC-007 | registry/ui/navigation-menu/NavigationMenu.test.ts › NavigationMenu › axe | `pnpm test:browser registry/ui/navigation-menu/ -t "axe"` |
| AC-008 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages: bare pages that mount the demo | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- Every other item, its baselines and its docs page stay as they are.

## Out of scope

- Vertical orientation, submenus (`NavigationMenuSub`), Reka's `NavigationMenuIndicator`, and its timing props (`delayDuration`, `disableHoverTrigger` and the rest): the catalog asks for horizontal top navigation.
- `ArrowLeft` and `ArrowRight` inside an open panel in right to left still follow Reka's left-to-right order; `ArrowUp` and `ArrowDown`, which the spec names for panels, are direction-free.
- Collapsing the menu into a drawer below 768 px: a page's layout decides that, as `app-shell` does for `sidebar`.

## Review

Low risk, M track. Code (`## Public Surface` adds six parts), security (`.changeset/**` is a sensitive area) and UI (the change is under `registry/ui`) fired and ran without asking, with the dependency audit.

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS, no findings.
- **Dependency audit** (`pnpm audit --prod`): PASS. The lockfile is unchanged; the advisories all sit under `apps/playground-nuxt`, which never ships.
- **Code** (built-in `code-review high`): PASS. Its one finding, CR-1 (the committed spec gave `NavigationMenuItem`'s `value` a default its types don't declare, failing the docs build's drift check), rated medium, was already fixed in the working tree before the review.
- **UI** (`sdlc:ui-reviewer`): FAIL on UI-1 (high): switching from one open panel to another kept the closing panel in the viewport while it faded, so the new one drew below it and jumped up. UI-2 (medium): an `asChild` router link that sets its own `aria-current` showed no current-page mark. UI-3 (low): the comment on the viewport's physical `left` didn't say why. UI-4 (low, unconfirmed): the fade-out never played on close; a test confirmed it. UI-5, UI-6 (low): below.

| Finding | Fix |
|---|---|
| UI-1 (high) | A panel only fades in, so one giving way to another leaves at once; the viewport fades out on a full close, with its last panel (AC-001) |
| UI-4 | The same viewport fade (AC-001) |
| UI-2 | The spec's Accessibility section says to pass `active` with `asChild`, as its Do example does; a `current` variant is a design-system proposal (ticket) |
| UI-3 | The comment says Reka measures from the left in either direction |

**Round 2** (`sdlc:ui-reviewer`): PASS; UI-1 and UI-4 gone on every path (hover, click, Enter and `v-model` switch by one path; click, Escape, outside click and a link close by another). UI-7 (low, from the fix): the viewport and the panel both faded in on first open; the viewport now only fades out (AC-001). UI-8 (low): ticket.

**Tickets**

- UI-2: a `current` custom variant (`&[aria-current='page']`) in `theme.css`, so a router link's own `aria-current` shows the mark without `active` (the same gap is in `sidebar`); a design-system change for the owner.
- UI-5: an open trigger and the current page's top-level link share the `muted` fill; only weight tells them apart.
- UI-6: the visual harness has no open-state capture for ui demos, so no baseline shows an open panel (as for `dropdown-menu` and `context-menu`).
- UI-8: during the closing fade a panel's links still take Tab and screen-reader focus (pointer events are off); Reka and Radix do the same, and reduced motion makes the fade 0 ms.

**Drift:** a shared `navigation-menu.variants.ts` with two internal exports (the control classes and the panel's injection key), and four changes to the locked test (the outside button above the menu, the layout checked by flex direction, then stricter after rounds 1 and 2), each red again at Base; all in `## Deviations`. The 12 new `ui-navigation-menu-*` baselines need the owner's approval at merge.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (Reka NavigationMenu's traps) and one line in `docs/sdlc/recurring-defects.md`.
