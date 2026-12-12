# P3-06 Context menu

## Why

**Request (verbatim):** P3-06 context-menu (tasks/phase-3.md, Tier 3 component, Recipe C). Branch from origin/main; P3-05 stepper PR #80 is still open in review.

Task [P3-06](../../../tasks/phase-3.md#tier-3-components), Recipe C: `context-menu`. Catalog row: Reka ContextMenu, "Same parts as `dropdown-menu`", "Shares item styles with `dropdown-menu`." The spec is [registry/ui/context-menu/context-menu.md](../../../registry/ui/context-menu/context-menu.md), committed on its own (17ecad9). File lists, tables and canvases offer the actions of the thing under the pointer on right-click or long-press, as a shortcut beside their visible menus.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| One file per part, the twelve `dropdown-menu` parts with `Context` names; `ContextMenu` and `ContextMenuSub` render no element | Reka's Group, Arrow | The catalog: same parts as `dropdown-menu`. |
| Item and surface classes come from `@/components/ui/dropdown-menu/dropdown-menu.variants` (`dropdownMenuItemVariants`, `dropdownMenuContentClasses`), with `dropdown-menu` as a registry dependency; the label, separator and indicator classes, written inline in `dropdown-menu`'s parts, are repeated | Exporting more from `dropdown-menu` (a new version); a copy of every class | That file and both exports ship in `dropdown-menu` 0.1.0, so a project that already has it works unchanged: `add` keeps an installed dependency whose files match the lock (knowledge/gotchas/registry-items.md). A new export would break such a project. |
| The trigger renders a `div` by default, with no styles of its own | Reka's `span` | The trigger is an area wrapping block content; a `span` around a `div` is invalid markup. |
| The menu's direction, passed to Reka's root: `rtl` when a `ConfigProvider` says `rtl`, else the trigger's computed `direction`; read when the menu opens and again on any `dir` change on the page or the provider while it is open | Reka's `ConfigProvider` alone (as `dropdown-menu` does); a document-wide observer from mount | Reka writes `dir="ltr"` on the content unless told otherwise (recurring defect); `slider`, `tags-input` and `scroll-area` follow the page this way. Review UI-2: a provider's `rtl` must still win; Reka defaults every provider to `ltr`, so a provider can't force left to right. UI-7: one observer per row's menu adds up, and a closed menu needs no direction. |
| The content's height is capped at `--reka-context-menu-content-available-height`, bound before the caller's `style` | — | As `dropdown-menu`, with the context menu's own variable. |
| The demo starts closed; the axe test opens it by right-click | Open on load | The every-demo axe check needs it closed, as for `dropdown-menu`. |
| The demo and the spec's Usage put a focusable "More actions" `dropdown-menu` button inside the trigger, offering every action the context menu does | A trigger holding text only | Review CR-1, UI-1, CR2-1: a context menu is a shortcut; keyboard users open it with Shift+F10 from a focused element inside, and the visible menu is the path everyone can find. |

## Acceptance criteria

- **AC-001** Spec, Props, Events: a right-click in the trigger opens the menu at the pointer and emits `update:open`; choosing an item emits `select` and closes; `select` with `preventDefault()` keeps it open; a touch long-press opens it; a `contextmenu` event from a focused element inside (what `Shift+F10` sends) opens it.
- **AC-002** Spec, Keyboard: in the open menu, arrows skip disabled items, letters jump, `Enter` chooses, `Escape` closes.
- **AC-003** Spec, Props and Slots: a danger item uses the danger subtle colours; `leading` and `trailing` slots render around the name, the leading one `aria-hidden`; a disabled item can't be chosen; `class` merges last on each part; the trigger is a `div` by default; a long menu is capped on screen and scrolls, and a caller's `max-height` wins.
- **AC-004** Spec, Props `disabled` on the trigger: a right-click on a disabled trigger opens nothing and leaves the event alone, so the browser's own menu opens.
- **AC-005** Spec, Props: a checkbox item toggles its `v-model` with `aria-checked` and a check; a radio group sets its `v-model`; a radio group is named by a label inside it or by `aria-label`.
- **AC-006** Spec, Keyboard: `ArrowRight` opens a submenu and `ArrowLeft` closes it; the sub trigger's chevron points right.
- **AC-007** Spec, Props (direction): on a right-to-left page, with no `ConfigProvider` or one without `dir`, the menu reads right to left, `ArrowLeft` opens a submenu and its chevron points left; after the page flips to left to right, the next menu reads left to right.
- **AC-008** Definition of done 3: axe reports no violations in the demo (closed) and in the open menu with an open submenu, light and dark.
- **AC-009** Definition of done 1, 4–6 and the docs page: the registry build includes `context-menu`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › opening and choosing | `pnpm test:browser registry/ui/context-menu/ -t "opening and choosing"` |
| AC-002 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › keyboard | `pnpm test:browser registry/ui/context-menu/ -t "keyboard"` |
| AC-003 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › items | `pnpm test:browser registry/ui/context-menu/ -t "items"` |
| AC-004 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › disabled trigger | `pnpm test:browser registry/ui/context-menu/ -t "disabled trigger"` |
| AC-005 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › checkbox and radio | `pnpm test:browser registry/ui/context-menu/ -t "checkbox and radio"` |
| AC-006 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › submenu | `pnpm test:browser registry/ui/context-menu/ -t "submenu"` |
| AC-007 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › direction | `pnpm test:browser registry/ui/context-menu/ -t "direction"` |
| AC-008 | registry/ui/context-menu/ContextMenu.test.ts › ContextMenu › axe | `pnpm test:browser registry/ui/context-menu/ -t "axe"` |
| AC-009 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages: bare pages that mount the demo | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- `dropdown-menu` and every other item, its baselines and its docs page stay as they are.

## Out of scope

- A `pressOpenDelay` prop (Reka's 700 ms default stands); Reka's `ContextMenuGroup` and `ContextMenuArrow`, not in the catalog.

## Review

Low risk, M track. Code (`## Public Surface` adds twelve parts), security (`.changeset/**` is a sensitive area) and UI (the change is under `registry/ui`) fired and ran without asking, with the dependency audit.

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS, no findings.
- **Dependency audit** (`pnpm audit --prod`): PASS. The lockfile is unchanged; the advisories all sit under `apps/playground-nuxt`, which never ships (as in P3-01 to P3-04).
- **Code** (built-in `code-review high`): FAIL on CR-1, rated high by me: the spec's Usage example, and the demo, made the context menu the only way to Rename and Delete, with nothing focusable in the trigger, which the spec's own "Do not" forbids.
- **UI** (`sdlc:ui-reviewer`): FAIL on UI-1 (high), the same class in the demo. UI-2 (medium): a `ConfigProvider` with `dir="rtl"` was overridden by the page's direction. UI-4 (low): the demo read as a drop zone. UI-6 (low): a macOS-only `⌘D` hint. UI-7 (unconfirmed): one document-wide observer per menu from mount.

| Finding | Fix |
|---|---|
| CR-1, UI-1 (high) | The demo is a file row whose trigger holds a "More actions" `dropdown-menu` button with the same actions; the spec's Usage shows the same pattern (AC-001's demo test) |
| UI-2 | A provider's `rtl` wins over the page (AC-007) |
| UI-7 | The page's `dir` is watched only while the menu is open, settled structurally rather than measured (AC-007) |
| UI-4, UI-6 | A plain bordered row; neutral `D` and `R` hints |

**Round 2.** UI (`sdlc:ui-reviewer`): PASS, every round 1 fix holds; UI-8 (medium) and UI-9 (low) below. Code (`sdlc:code-reviewer`): FAIL on CR2-1 (high): the visible menu lacked Starred, Access and the disabled Export, so those were still reachable only through the context menu (UI-8 is the same). Fixed: the dropdown offers every action, sharing the same refs, and the demo test checks each (AC-001). CR2-2 (low): a test for a menu open at mount on an RTL page (it passed: a test gap only). CR2-4 (low): the watch test now checks the menu's own observer is the one released. CR2-5: the spec's Do hint is `D`. UI-9 (low): a provider's `dir` changing while the menu is open is now followed (AC-007), and the spec says a provider can't force left to right (CR2-3).

**Round 3** (`sdlc:code-reviewer`): PASS, every round 2 fix holds. CR3-2: a ragged paragraph in the spec, reflowed. CR3-1 (unconfirmed test gap) dropped: `dropdown-menu`'s own axe test opens its View menu with a labelled radio group.

**Tickets**

- UI-3: the only visual baselines are the closed demo; no open state (highlight, danger, checkbox, radio, submenu, RTL chevron) has one, as for `dropdown-menu`. The label, separator and indicator classes are repeated from `dropdown-menu`'s parts, so they can drift without a test noticing.
- UI-5: no `copy` icon in the Fluent set, so Duplicate uses `add` (a design-system proposal for the user).

**Drift:** two internal injection keys exported from `.vue` files (`groupLabelsKey`, `triggerElementKey`), and three changes to the locked test (Prettier wrapping, then stricter after rounds 1 and 2), each red again at Base; all recorded in `## Deviations`. The new `ui-context-menu-*` baselines (12) need the owner's approval at merge.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (Reka ContextMenu's traps) and one line in `docs/sdlc/recurring-defects.md`.
