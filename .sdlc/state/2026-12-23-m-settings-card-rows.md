# 2026-12-23-m-settings-card-rows
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-23-m-settings-card-rows.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 9 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-23
Base: 6ae33d5
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 6ae33d5 tree 2740b4898cf299c4634c245c28742bd29fb1b79c
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Settings.vue:36-49: grid lg:grid-cols-4 and max-w-content-narrow are the two classes wide changes
- Probe widths inside app-shell with nav: options 464/534/726/768 px at 768/1024/1280/1440; the row (nav above) is 464/720/976/1136

## Tasks
1. **wide prop** — AC-001 AC-002 AC-003
   - Files: `registry/layouts/settings/Settings.vue`, `registry/layouts/settings/Settings.test.ts`
2. **Docs, metadata, version** — AC-004 AC-005
   - Files: `registry/layouts/settings/settings.md`, `registry/layouts/settings/item.json`, `registry/layouts/settings/settings.api.json`, `.changeset/settings-wide.md`, `tests/layout-guidance.test.ts`

## Public Surface
- export `wide` — AC-001

## Test lock
- `registry/layouts/settings/Settings.test.ts` sha256:7f5e854e785d43b4cae3199f3477823697110b1fddc797e7645081e1bad6faef
- `tests/layout-guidance.test.ts` sha256:b94d552932cf355974b477b418a14d5b1cb595b32e1d4bd004bef26a8691d968

## Gate log
- 2026-12-23 Stage 1: pass — plan not stopped for approval: low-risk M; the owner chose the wide prop
- 2026-12-23 Stage 2: pass
- 2026-12-23 review: ran security (.changeset/**), code (public surface: settings wide), not asked: low risk
- 2026-12-23 Stage 2: pass
- 2026-12-23 Stage 2: pass
- 2026-12-23 Stage 3: pass

## Deviations
- 2026-12-23 test-change tests/layout-guidance.test.ts What: AC-004 checks the wide example goes three across at lg, never md, and that a wide topic writes its nav as a row and the nav moves above; P3-25's settings assertions it supersedes were replaced and its test renamed. Why: review round 1 CR1-1 and CR1-2; the P3-25 guidance (stack below 1280 px) is replaced by wide. Effect: stricter AC-004; no P3-25 check dropped without a stronger one.
- 2026-12-23 .changeset/settings-card-rows.md What: P3-25's pending changeset no longer says cards stack below 1280 px; it points to settings 0.3.0's wide. Why: both changesets land in one release, and the old line contradicts this one (security review note). Effect: release notes agree.
- 2026-12-23 test-change tests/layout-guidance.test.ts What: the wide example's test also checks its nav is a row (no lg:flex-col, no w-full). Why: review round 2 L2-2. Effect: a tighter test.

## Open questions
-
