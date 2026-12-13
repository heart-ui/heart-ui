# 2026-12-13-m-p3-08-navigation-menu
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-13-m-p3-08-navigation-menu.md   (this feature's record for people)
Track: M   (sized up because: new item folder, test lists, changeset, baselines; footprint: 32 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-13
Base: a7b75e3
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: a7b75e3 tree 47b07f8863e2ac6173b5d7f39736cc88ea2c89b3
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reka NavigationMenuRoot (2.11.0) renders Primitive nav with dir (useDirection default ltr): as-child onto our nav binding only the caller's dir, pass computed direction (Slider.vue:77-97). NavigationMenuItem's arrow keys call useArrowNavigation without dir, so handle ArrowLeft/Right in RTL in a capture listener on the list: items are [data-menu-item] > [data-reka-collection-item], skip disabled.
- Trigger: hovering (pointermove mouse) opens after delayDuration 200 and sets hasPointerMoveOpenedRef, so a real mouse click right after hover does nothing; tests click with element.click(). Content teleports into the viewport when one exists; Viewport sets --reka-navigation-menu-viewport-left/top/width/height on its own style, position clamped 10px from the page edges, relative to the nav's rect. Link binds aria-current (undefined when inactive) on its Primitive: with asChild that removes a RouterLink's own.

## Tasks
1. **Navigation menu component** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008
   - Files: ``registry/ui/navigation-menu/navigation-menu.md``, ``registry/ui/navigation-menu/NavigationMenu.vue``, ``registry/ui/navigation-menu/NavigationMenuList.vue``, ``registry/ui/navigation-menu/NavigationMenuItem.vue``, ``registry/ui/navigation-menu/NavigationMenuTrigger.vue``, ``registry/ui/navigation-menu/NavigationMenuContent.vue``, ``registry/ui/navigation-menu/NavigationMenuLink.vue``, ``registry/ui/navigation-menu/index.ts``, ``registry/ui/navigation-menu/item.json``, ``registry/ui/navigation-menu/navigation-menu.api.json``, ``registry/ui/navigation-menu/NavigationMenu.demo.vue``, ``registry/ui/navigation-menu/NavigationMenu.test.ts``, ``tests/docs-pages.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/navigation-menu.md``, ``tasks/phase-3.md``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-default-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-default-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-forest-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-forest-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-graphite-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-graphite-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-rose-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-rose-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-sunset-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-sunset-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-violet-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-navigation-menu-violet-dark-1024.png``

## Public Surface
- export `NavigationMenu` — AC-001
- export `NavigationMenuList` — AC-001
- export `NavigationMenuItem` — AC-001
- export `NavigationMenuTrigger` — AC-001
- export `NavigationMenuContent` — AC-001
- export `NavigationMenuLink` — AC-001

## Test lock
- `registry/ui/navigation-menu/NavigationMenu.test.ts` sha256:b7a5103e3af56f87974f1b080e0026eac4074324d951054b7a24357e3183312b
- `tests/registry-build.test.ts` sha256:997130a5a582fae87f2103fdaf649e9c8fe4794295795ddda1cd1b6bb7d63462

## Gate log
- 2026-12-13 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-13 Stage 2: pass
- 2026-12-13 review: ran code, security, UI (Public Surface; .changeset/** sensitive; registry/ui), not asked: low risk
- 2026-12-13 Stage 3: fail — review r1: UI-1 high (switching panels stacks the closing one above the new); UI-2, UI-3, UI-4 fixed with it; code PASS (CR-1 fixed before review)
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: pass — round 2 PASS (UI); fixing UI-7 low (double fade-in on open)
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: pass

## Deviations
- 2026-12-13 test-change registry/ui/navigation-menu/NavigationMenu.test.ts What: the outside button sits above the menu, not under its open panel; the layout check compares flex direction (a flex li blockifies an inline-flex link to flex); Prettier wrapping. Why: the panel correctly covered the button below it, and display can't tell the two links apart. Effect: same behaviour checked.
- 2026-12-13 registry/ui/navigation-menu/navigation-menu.variants.ts What: a shared file for the trigger's and top-level link's classes and the panel's injection key. Why: Trigger, Content and Link share them, as dropdown-menu.variants.ts does. Effect: one more file in the item, not exported from index.ts.
- 2026-12-13 navigationMenuPanelKey What: an exported injection key in navigation-menu.variants.ts, not exported from index.ts. Why: a panel tells its links to lay out as block rows. Effect: internal to the item.
- 2026-12-13 navigationMenuControlClasses What: an exported class list in navigation-menu.variants.ts, not exported from index.ts. Why: the trigger and a top-level link share it. Effect: internal to the item.
- 2026-12-13 test-change registry/ui/navigation-menu/NavigationMenu.test.ts What: the open panel sits at the viewport's top 50 ms into a switch; closing keeps the panel in a fading viewport. Why: review round 1 (UI-1, UI-4). Effect: stricter.
- 2026-12-13 test-change registry/ui/navigation-menu/NavigationMenu.test.ts What: the viewport runs no animation as a panel first opens. Why: review round 2 (UI-7). Effect: stricter.
- 2026-12-13 knowledge/gotchas/registry-items.md What: Reka NavigationMenu's traps. Why: Learn. Effect: docs only.
- 2026-12-13 knowledge/log.md What: one line for the NavigationMenu gotcha. Why: Learn. Effect: docs only.
- 2026-12-13 docs/sdlc/recurring-defects.md What: one line on exit animations in a shared container. Why: Learn, from UI-1. Effect: docs only.

## Open questions
-
