# 2026-12-01-m-p2-31-notification-list
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-01-m-p2-31-notification-list.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 13 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-01
Base: 18d2c2f
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 18d2c2f tree 0f2e041ce0c877aabf92682b9786c3a94b228466
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Fourth block: copy user-menu's anatomy (registry/blocks/user-menu). The block is the list only; demo is AppShell with a topbar popover holding the list and the list in a card in main. Blocks screenshot in the default theme only: 30 baselines (5 states).

## Tasks
1. **NotificationList block, demo, baselines and docs** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009
   - Files: ``registry/blocks/notification-list/notification-list.md``, ``registry/blocks/notification-list/NotificationList.vue``, ``registry/blocks/notification-list/notification-list.ts``, ``registry/blocks/notification-list/index.ts``, ``registry/blocks/notification-list/item.json``, ``registry/blocks/notification-list/notification-list.api.json``, ``registry/blocks/notification-list/NotificationList.demo.vue``, ``registry/blocks/notification-list/NotificationList.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/notification-list.md``, ``docs/questions.md``, ``tasks/phase-2.md``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-notification-list-long-default-dark-1280.png``

## Public Surface
- export `NotificationList` — AC-001
- export `NotificationListItem` — AC-001

## Test lock
- `registry/blocks/notification-list/NotificationList.test.ts` sha256:43f1ea387c8561103406edf304484b4a2c11159951810167f317c220eb419aa4
- `tests/layout-audit.test.ts` sha256:fae39085ffd73d54780ea8b7d320015dfbad010b640f97cfd9453f0a2bec5135
- `tests/registry-build.test.ts` sha256:ca7d2524a9a05c537fea0be804231c0395770c6ca947c834c1e6131d4e75eccc

## Gate log
- 2026-12-01 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-01 Stage 2: pass
- 2026-12-01 review: ran security (areas.sensitive: .changeset/**) and code (Public Surface: export NotificationList, NotificationListItem), not asked: low risk
- 2026-12-01 Stage 3: fail — code review r1: CR-001 high; CR-002..007 bugs; back to Build
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: fail — code review r2: CR2-001 high; CR2-002..008 bugs; round 3 of 5
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: fail — code review r3: CR3-001, CR3-002 high (regression from the CR2-006 fix); CR3-003..007 bugs; round 4 of 5
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: pass — code review r4: no high; CR4-001..005, 007 bugs fixed now, closed by verify
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: pass

## Deviations
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: the control-md test measures each row with short one-line titles and checks a click in the row's corner reaches the link, instead of measuring each link. Why: the title's link stretches over its row (so a link slot can hold just the title); the old test measured the inline link and passed only because the sample titles wrapped.
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: prettier reformatted. Why: formatting only, the project's lint requires it; no assertion changed.
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: the time test expects a span without datetime; tests added for the unread words tied to the link (and passed to the link slot), select on a middle-button click, focus moving to the heading after mark all as read and after retry, focus staying on a link whose select marks the last unread read, and the loading words with hidden placeholder rows. Why: code review r1 CR-001, CR-003, CR-005 to CR-007; all seen failing first.
- 2026-12-01 docs/questions.md What: an entry for the empty state naming no next action. Why: code review r1 CR-008, a docs gap (CLAUDE.md).
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: a test that focus stays on a link whose select marks the last unread notification read. Why: a self-found gap in the CR-001 fix (focus anywhere in the block moved to the heading); seen failing first.
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: select assertions expect the elsewhere flag; the loading test expects the placeholder list hidden and the status role; tests added for the unread words read once, select's elsewhere on a modified click and a target, focus after a followed link removes its row, the always-mounted loading status, retry turning loading on while error stays set, and mark all as read inside a popover. Why: code review r2 CR2-001 to CR2-007; all seen failing first except the popover test (a guard: the r1 fix already held there).
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: the describedby test on the block's own link becomes a test that its name starts with the unread words; the read-once test becomes a test that the words are never hidden, with or without a link slot; tests added for _top/_parent targets, the loading status filled after mount, and the demo (popover closes on an in-tab follow only; retry changes the status). Why: code review r3 CR3-001 to CR3-005; seen failing first except the two demo tests (guards: the r2 demo fixes held). CR3-007's guard has no test: focus that can't land needs an inert container, which blurs first.
- 2026-12-01 test-change registry/blocks/notification-list/NotificationList.test.ts What: the loading-status test checks the text is still empty at the first frame and filled after; tests added for a download link and a target naming this window, and for the focus fallback inside a shadow root. Why: code review r4 CR4-001, CR4-002, CR4-005; all seen failing first.

## Open questions
-
