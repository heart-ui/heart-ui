# 2026-12-20-l-p3-22-rtl-and-labels
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-20-l-p3-22-rtl-and-labels.md   (this feature's record for people)
Track: L   (sized up because: three distinct deliverables in one task; footprint: 20 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-20
Base: 2f5ef86
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 2f5ef86 tree 152a07196542ad293bca45665e91a1b8676cf2b1
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- The visual matrix loops live in apps/playground-vite/visual/demos.spec.ts:29-35; demo-files.ts baselineName (apps/demo-files.ts:62) names files; tests/visual-matrix.test.ts checks the folder matches
- Class-context walker to share: packages/eslint-plugin/src/rules/no-raw-values.ts:15-136 (contextOf, landing, classMapKey, isSkipped); splitVariants and classProblem in src/raw-values.ts:55-81
- Label props: 128 across 41 items in registry/*/*/<name>.api.json (components[].props[] with name, default, description)

## Tasks
1. **Right-to-left matrix** — AC-001 AC-002
   - Files: `apps/demo-files.ts`, `apps/playground-vite/visual/demos.spec.ts`, `tests/visual-matrix.test.ts`, `apps/playground-vite/visual/__screenshots__/`
2. **Right-to-left fixes found by the shots** — AC-002
   - Files: `registry/`
3. **Lint rule** — AC-003 AC-004 AC-005
   - Files: `packages/eslint-plugin/src/rules/no-physical-direction.ts`, `packages/eslint-plugin/src/class-context.ts`, `packages/eslint-plugin/src/rules/no-raw-values.ts`, `packages/eslint-plugin/src/raw-values.ts`, `packages/eslint-plugin/src/index.ts`, `packages/eslint-plugin/test/rules.test.ts`, `eslint.config.js`, `tests/toolchain.test.ts`
4. **Labels page** — AC-006 AC-007
   - Files: `scripts/labels-doc.ts`, `docs/labels.md`, `package.json`, `apps/docs/scripts/items.ts`, `tests/labels-doc.test.ts`, `tests/docs-pages.test.ts`
5. **Docs, changeset, task status** — AC-005
   - Files: `docs/conventions.md`, `docs/questions.md`, `.changeset/rtl-and-labels.md`, `tasks/phase-3.md`

## Public Surface
- export `no-physical-direction` — AC-003
- command `docs:labels` — AC-006

## Test lock
- `apps/playground-vite/visual/demos.spec.ts` sha256:65302a91352237baa0581c2a441fff2e37b9ccab473fe9f3966c812e11b2e6d1
- `packages/eslint-plugin/test/rules.test.ts` sha256:c2c256802cb91cdb74f4c2e44db8f17a11846c9bf2956529f53a04f5a3a3f320
- `registry/ui/radio-group/RadioGroup.test.ts` sha256:9cc2c9b16fcd10c72b85a02afbf480e4336dda6dac296a2303d9c890a36d0de6
- `tests/docs-pages.test.ts` sha256:6e840d5f68b6db921749fea94081eccdd451c3e485a1972580aa76e7ac13a33f
- `tests/labels-doc.test.ts` sha256:f8dbd75247acc2fe076cbd869850fcb24c1f157597a7a3636b7536b1f2d7c5b5
- `tests/playgrounds.test.ts` sha256:41a7d8fc0f593f85f4fbdfdfaa78456c4abe055fe939b8ef78defc685c72c9b7
- `tests/toolchain.test.ts` sha256:5f19690278bc0ce0e73e06f36ca05243b10352a2163c4c07901e448d935f8dc5
- `tests/visual-matrix.test.ts` sha256:c63bd89ed4572f42d70e21be44fabb48068298b2f770f498e4cbaba345e61467

## Gate log
- 2026-12-20 Stage 1: pass — plan self-approved (L): every deliverable maps to an AC; no open questions; decisions settled by the task, conventions and the existing matrix; nothing beyond the request or irreversible
- 2026-12-20 review: ran security, code (security: .changeset/** sensitive area; code: public surface no-physical-direction, docs:labels), not asked: low risk
- 2026-12-20 Stage 2: pass
- 2026-12-20 Stage 2: pass
- 2026-12-20 Stage 3: pass

## Deviations
- 2026-12-20 What: added AC-008 and AC-009, with fixes in registry/ui/radio-group, registry/ui/_fixtures, both playgrounds and the registry build's support-folder rule. Why: the right-to-left shots showed the radio group writing Reka's dir=ltr, and chevrons pointing left to right because demos had no Reka direction. Effect: two more acceptance tests, no prop or API change; the full visual run checks the left-to-right baselines are unchanged.
- 2026-12-20 apps/playground-vite/visual/__screenshots__/layouts-app-shell-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-app-shell-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-app-shell-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-auth-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-auth-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-auth-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-dashboard-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-dashboard-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-dashboard-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-form-page-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-form-page-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-form-page-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-list-detail-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-list-detail-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-list-detail-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-list-filters-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-list-filters-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-list-filters-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/layouts-settings-default-default-light-1280-rtl.png apps/playground-vite/visual/__screenshots__/layouts-settings-default-default-light-375-rtl.png apps/playground-vite/visual/__screenshots__/layouts-settings-default-default-light-768-rtl.png apps/playground-vite/visual/__screenshots__/ui-badge-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-button-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-card-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-checkbox-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-dialog-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-dropdown-menu-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-input-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-label-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-radio-group-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-select-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-switch-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-tabs-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-textarea-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-toast-default-light-1024-rtl.png apps/playground-vite/visual/__screenshots__/ui-tooltip-default-light-1024-rtl.png  What: 39 new right-to-left baselines, named by the matrix. Why: AC-001 and AC-002; the plan named only the folder. Effect: the owner approves them on merge; no left-to-right baseline changed.
- 2026-12-20 task 2 registry/ui/radio-group/RadioGroup.vue registry/ui/_fixtures/DemoDirection.vue What: radio-group renders Reka's root as-child on a div that writes no dir; a right-to-left gallery demo sits in Reka's ConfigProvider. Why: the shots showed the group running left to right and chevrons pointing the wrong way. Effect: AC-008 and AC-009; no prop or API change.
- 2026-12-20 scripts/registry-build.ts tests/registry-build.test.ts apps/playground-nuxt/app/pages/demo/[name].vue apps/playground-vite/src/DemoPage.vue apps/playground-vite/src/gallery.ts What: the build skips _ support folders under ui/ too, and both galleries wrap a right-to-left demo in DemoDirection. Why: the fixture lives in registry/ui/_fixtures and must not ship as an item. Effect: AC-008; the support-folder test covers ui/.
- 2026-12-20 AnyNode Context TemplateServices attributeName classMapKey contextOf inClassContext isSkipped landing splitVariants logicalFor What: the class-context walker's names are exported from packages/eslint-plugin/src/class-context.ts, and splitVariants and logicalFor from their modules. Why: both rules read class lists the same way, as the plan's decision says. Effect: internal to the plugin; its index exports only the rules.
- 2026-12-20 VisualShot baselineName tier1Components visualShots guides labelsDoc What: exports in apps/demo-files.ts, apps/docs/scripts/items.ts and scripts/labels-doc.ts. Why: the spec, the matrix test and the labels test import them. Effect: repo-internal; no published API.
- 2026-12-20 test-change apps/playground-vite/visual/demos.spec.ts What: Prettier reformatting, and for demos.spec.ts the shot opens with ?dir=rtl instead of an init script. Why: the gallery overwrites dir set before load; the rest is formatting only. Effect: the same assertions.
- 2026-12-20 test-change packages/eslint-plugin/test/rules.test.ts What: Prettier reformatting, and for demos.spec.ts the shot opens with ?dir=rtl instead of an init script. Why: the gallery overwrites dir set before load; the rest is formatting only. Effect: the same assertions.
- 2026-12-20 test-change tests/docs-pages.test.ts What: Prettier reformatting, and for demos.spec.ts the shot opens with ?dir=rtl instead of an init script. Why: the gallery overwrites dir set before load; the rest is formatting only. Effect: the same assertions.
- 2026-12-20 test-change tests/labels-doc.test.ts What: Prettier reformatting, and for demos.spec.ts the shot opens with ?dir=rtl instead of an init script. Why: the gallery overwrites dir set before load; the rest is formatting only. Effect: the same assertions.
- 2026-12-20 test-change tests/visual-matrix.test.ts What: Prettier reformatting, and for demos.spec.ts the shot opens with ?dir=rtl instead of an init script. Why: the gallery overwrites dir set before load; the rest is formatting only. Effect: the same assertions.
- 2026-12-20 test-change packages/eslint-plugin/test/rules.test.ts What: added cases for a template literal, a class-map key in cn(), a *Class property in script, and the logical utility each message names. Why: review round 1 M-1. Effect: more coverage; no assertion weakened.
- 2026-12-20 test-change tests/labels-doc.test.ts What: added a test that a description's HTML is escaped outside code spans. Why: security round 1 S-1. Effect: one more test; no assertion weakened.
- 2026-12-20 test-change registry/ui/radio-group/RadioGroup.test.ts What: added a test that a dir the caller passes is written. Why: review round 1 M-2. Effect: one more test; no assertion weakened.
- 2026-12-20 registry/ui/radio-group/item.json registry/ui/radio-group/radio-group.api.json scripts/check.ts What: radio-group goes to 0.1.1 with a heart-ui patch changeset; a comment in check.ts says which support folders it lints. Why: review round 1 H-1 and F-1, since the item's output changed. Effect: registry:publish gets a new version; no behaviour change in check.ts.
- 2026-12-20 test-change tests/labels-doc.test.ts What: the HTML-escaping test removes its temp folder when it finishes. Why: review round 2 L-2. Effect: same assertions; nothing left in the temp dir.

## Open questions
-
