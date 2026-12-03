# 2026-12-03-m-p2-36-activity-feed
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-03-m-p2-36-activity-feed.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-03
Base: 1e0621f
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 1e0621f tree a47bbc79de0afaa9c4364ff553584925e23be418
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/chart-card/ChartCard.vue (Card section, title focus hand-off with window-switch focusout, status filled after a painted frame, error alert + retry)
- Demo: detail-page in app-shell with DemoStates and page-header, details card in main, feed in aside; fixtures activity and customers from registry/blocks/_fixtures

## Tasks
1. **activity-feed block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007
   - Files: `registry/blocks/activity-feed/activity-feed.md`, `registry/blocks/activity-feed/ActivityFeed.vue`, `registry/blocks/activity-feed/activity-feed.ts`, `registry/blocks/activity-feed/index.ts`, `registry/blocks/activity-feed/item.json`, `registry/blocks/activity-feed/activity-feed.api.json`, `registry/blocks/activity-feed/ActivityFeed.demo.vue`, `registry/blocks/activity-feed/ActivityFeed.test.ts`, `tests/layout-audit.test.ts`, `tests/registry-build.test.ts`, `.changeset/activity-feed.md`, `tasks/phase-2.md`, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-activity-feed-long-default-dark-1280.png``

## Public Surface
- export `ActivityFeed` — AC-001
- export `ActivityFeedEvent` — AC-001

## Test lock
- `registry/blocks/activity-feed/ActivityFeed.test.ts` sha256:61ac25f4bafaa80c53d10a9340083b9af20bdad24137b7050500f9f4025e7d35
- `tests/layout-audit.test.ts` sha256:0394d85fa693ff155b2485e0cd27cc39f81e07ef311b56823101e4172de3a4a2

## Gate log
- 2026-12-03 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-03 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export ActivityFeed) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-03 Stage 2: pass
- 2026-12-03 Stage 3: fail — review r1: code FAIL on low bugs CR-002..CR-005 (fixed in passing); CR-001 ticket (pre-existing generator); security PASS, dependency audit PASS, UI PASS with lows L1 ticket, L2 with CR-004, L3/L4 demo data fixed
- 2026-12-03 Stage 2: pass
- 2026-12-03 Stage 3: pass

## Deviations
- 2026-12-03 test-change registry/blocks/activity-feed/ActivityFeed.test.ts What: review r1 tests: an empty datetime renders no datetime attribute (CR-003); the timeline line stops as far from the next marker as it starts below its own, and the last event has none (CR-004, UI L2). Why: code review r1 and UI review r1; each seen failing first.
- 2026-12-03 docs/questions.md What: a dated P2-36 entry: actors are text only, no avatar dependency. Why: code review r1 CR-002, the avatar record names activity-feed as a consumer (CLAUDE.md: log doc conflicts). Effect: docs only.
- 2026-12-03 registry/blocks/activity-feed/ActivityFeed.demo.vue What: the demo's events are twelve distinct staff actions on the customer's record; the long event's description is a comment. Why: UI review r1 L3, L4. Effect: activity-feed baselines regenerated, activity-feed only.

## Open questions
-
