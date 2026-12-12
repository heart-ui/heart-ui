# 2026-12-12-m-p3-01-scroll-area
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-12-m-p3-01-scroll-area.md   (this feature's record for people)
Track: M   (sized up because: new item folder, two test lists, changeset, baselines; footprint: 24 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-12
Base: 95ac66f
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 95ac66f tree a263238a17c148740073c49ba4c6ac9b5dbc084a
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [ ] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reka ScrollAreaViewport binds tabindex 0 after the caller's attrs (reka-ui dist/ScrollArea/ScrollAreaViewport.js:41): set or remove the attribute on the element itself; Vue won't patch it back since the vnode value never changes
- Reka exposes viewportElement from ScrollAreaViewport; the viewport renders a Fragment (div + style), so $el is not the div

## Tasks
1. **Scroll area component** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007
   - Files: ``registry/ui/scroll-area/scroll-area.md``, ``registry/ui/scroll-area/ScrollArea.vue``, ``registry/ui/scroll-area/index.ts``, ``registry/ui/scroll-area/item.json``, ``registry/ui/scroll-area/scroll-area.api.json``, ``registry/ui/scroll-area/ScrollArea.demo.vue``, ``registry/ui/scroll-area/ScrollArea.test.ts``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-default-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-default-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-forest-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-forest-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-graphite-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-graphite-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-sunset-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-sunset-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-violet-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-scroll-area-violet-dark-1024.png``, ``tests/docs-pages.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/scroll-area.md``, ``docs/questions.md``, ``tasks/phase-3.md``

## Public Surface
- none

## Test lock
- `registry/ui/scroll-area/ScrollArea.test.ts` sha256:01821e1abbcf02db07494825c954108f388738ffc7a62d66df305018e1e87ad7
- `tests/registry-build.test.ts` sha256:75d633cf5147af83d9edc2ea6d509a804460587a5cb49496a92bebf6779776bd

## Gate log
- 2026-12-12 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-12 Stage 2: pass
- 2026-12-12 review: ran security, ui (Security: .changeset/** is in areas.sensitive; UI: .vue files), not asked: low risk
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 2: pass

## Deviations
- 2026-12-12 apps/playground-vite/visual/__screenshots__/ui-scroll-area-rose-light-1024.png, apps/playground-vite/visual/__screenshots__/ui-scroll-area-rose-dark-1024.png What: two more baselines. Why: the plan listed five themes; the preset set now has six (rose). Effect: baselines for every preset, as definition of done 4 requires.
- 2026-12-12 test-change registry/ui/scroll-area/ScrollArea.test.ts What: Prettier line wrapping only. Why: lint's format check failed on it. Effect: same assertions.
- 2026-12-12 test-change registry/ui/scroll-area/ScrollArea.test.ts What: AC-003 also presses ArrowDown and End, and a horizontal area takes ArrowRight; AC-005 covers an RTL page with no provider and a provider without dir, asserts content direction and no dir attribute, and an LTR page's bar at the right. Why: review UI-1, UI-2, UI-6. Effect: stricter.
- 2026-12-12 test-change registry/ui/scroll-area/ScrollArea.test.ts What: AC-005 adds an RTL both-ways area (bars and corner at the left, ArrowLeft scrolls) and a page direction flipped after mount. Why: round 2 R2-1 (bug) and R2-2. Effect: stricter.

## Open questions
-
