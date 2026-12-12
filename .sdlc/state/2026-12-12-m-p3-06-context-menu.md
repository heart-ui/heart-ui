# 2026-12-12-m-p3-06-context-menu
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-12-m-p3-06-context-menu.md   (this feature's record for people)
Track: M   (sized up because: new item folder, test lists, changeset, baselines; footprint: 36 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-12
Base: 17ecad9
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 17ecad9 tree 1476cef85da34b3be0d5bdd790dfe9281eef711f
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reka ContextMenuTrigger renders a span (as prop default 'span'); opens on contextmenu after nextTick if not defaultPrevented; long-press via pointerdown touch, pressOpenDelay 700. MenuContentImpl writes dir from the root's useDirection ('ltr' default): pass the trigger's computed direction as ContextMenuRoot dir, observe document dir attributes as Slider.vue:77-97 does. Content style var --reka-context-menu-content-available-height.

## Tasks
1. **Context menu component** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009
   - Files: `registry/ui/context-menu/context-menu.md`, `registry/ui/context-menu/ContextMenu.vue`, `registry/ui/context-menu/ContextMenuTrigger.vue`, `registry/ui/context-menu/ContextMenuContent.vue`, `registry/ui/context-menu/ContextMenuItem.vue`, `registry/ui/context-menu/ContextMenuCheckboxItem.vue`, `registry/ui/context-menu/ContextMenuRadioGroup.vue`, `registry/ui/context-menu/ContextMenuRadioItem.vue`, `registry/ui/context-menu/ContextMenuLabel.vue`, `registry/ui/context-menu/ContextMenuSeparator.vue`, `registry/ui/context-menu/ContextMenuSub.vue`, `registry/ui/context-menu/ContextMenuSubTrigger.vue`, `registry/ui/context-menu/ContextMenuSubContent.vue`, `registry/ui/context-menu/index.ts`, `registry/ui/context-menu/item.json`, `registry/ui/context-menu/context-menu.api.json`, `registry/ui/context-menu/ContextMenu.demo.vue`, `registry/ui/context-menu/ContextMenu.test.ts`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-default-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-default-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-forest-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-forest-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-graphite-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-graphite-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-rose-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-rose-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-sunset-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-sunset-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-violet-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-context-menu-violet-dark-1024.png`, `tests/docs-pages.test.ts`, `tests/registry-build.test.ts`, `.changeset/context-menu.md`, `tasks/phase-3.md`

## Public Surface
- export `ContextMenu` — AC-001
- export `ContextMenuTrigger` — AC-001
- export `ContextMenuContent` — AC-001
- export `ContextMenuItem` — AC-001
- export `ContextMenuCheckboxItem` — AC-001
- export `ContextMenuRadioGroup` — AC-001
- export `ContextMenuRadioItem` — AC-001
- export `ContextMenuLabel` — AC-001
- export `ContextMenuSeparator` — AC-001
- export `ContextMenuSub` — AC-001
- export `ContextMenuSubTrigger` — AC-001
- export `ContextMenuSubContent` — AC-001
- dependency `dropdown-menu` — AC-003

## Test lock
- `registry/ui/context-menu/ContextMenu.test.ts` sha256:6386a9f1d6afe495c8fbe1f681e951805892e79ce2ec0b33180f9ff68f2507a8
- `tests/registry-build.test.ts` sha256:aa5030db2301938c613f4bce9be994fc3da3a3d0ba9ff5d5ed131429e5014f4b

## Gate log
- 2026-12-12 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-12 Stage 2: pass
- 2026-12-12 review: ran code, security, UI (Public Surface; .changeset/** sensitive; registry/ui), not asked: low risk
- 2026-12-12 Stage 3: fail — review r1: CR-1/UI-1 high (demo and Usage leave the menu the only, unfocusable path); UI-2, UI-4, UI-6, UI-7 fixed with it
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 3: fail — review r2: CR2-1 high (demo's visible menu misses Starred, Access, Export); UI-8 same; CR2-2, CR2-4, CR2-5, UI-9 fixed with it
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 3: pass

## Deviations
- 2026-12-12 test-change registry/ui/context-menu/ContextMenu.test.ts What: Prettier line wrapping only. Why: the lint gate's format check. Effect: none on behaviour.
- 2026-12-12 groupLabelsKey What: an exported injection key in ContextMenuRadioGroup.vue, not exported from index.ts. Why: ContextMenuLabel tells the radio group it names it, as dropdown-menu's groupLabelsKey does. Effect: internal to the item.
- 2026-12-12 triggerElementKey What: an exported injection key in ContextMenu.vue, not exported from index.ts. Why: ContextMenuTrigger hands its element to the root, which reads the menu's direction from it. Effect: internal to the item.
- 2026-12-12 test-change registry/ui/context-menu/ContextMenu.test.ts What: the demo opens from its focused row button and offers the same actions in a visible dropdown menu; a ConfigProvider with dir rtl on an LTR page gives an RTL menu; the page's dir is watched only while the menu is open. Why: review round 1 (CR-1, UI-1, UI-2, UI-7). Effect: stricter.
- 2026-12-12 test-change registry/ui/context-menu/ContextMenu.test.ts What: the demo's visible menu also offers Starred, Access and Export; a menu open at mount on an RTL page reads right to left; a provider turning to rtl while open flips the menu; the watch test checks the menu's own observer is the one released. Why: review round 2 (CR2-1, CR2-2, CR2-4, UI-8, UI-9). Effect: stricter.

## Open questions
-
