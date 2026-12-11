# 2026-12-11-m-p2-54-docs-for-beta
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-11-m-p2-54-docs-for-beta.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-11
Base: ab9c3b3
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: ab9c3b3 tree 3e0678f43e2d84b56cd8bfe8a039669f3a772348
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [ ] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Block and layout specs follow docs/templates/block-spec.md (Regions, Data), not Props/Slots/Events tables; form-page and settings write Props as a ts block, so no table to merge
- docsItems() stays ui-only by default: landing.data.ts counts components with it
- MCP client formats read 2026-12-11: Claude Code claude mcp add --transport stdio <name> -- npx -y @heart-ui/mcp, .mcp.json mcpServers; VS Code workspace .mcp.json mcpServers with type stdio; Codex codex mcp add <name> -- ..., [mcp_servers.<name>] in ~/.codex/config.toml or .codex/config.toml

## Tasks
1. **Generator: blocks and layouts pages, demo pages, index pages** — AC-001 AC-002
   - Files: `apps/docs/scripts/items.ts`, `apps/docs/scripts/pages.ts`, `apps/docs/scripts/generate.ts`, `apps/docs/.gitignore`, `tests/docs-pages.test.ts`
2. **Site config: sidebar groups, edit links, site links over every kind** — AC-003 AC-004
   - Files: `apps/docs/.vitepress/config.ts`, `apps/docs/test/config.test.ts`, `apps/docs/test/links.test.ts`
3. **Guides and docs** — AC-005 AC-006 AC-007
   - Files: `apps/docs/start/building-a-screen.md`, `apps/docs/start/coding-agents.md`, `apps/docs/start/mcp-server.md`, `apps/docs/start/getting-started.md`, `docs/questions.md`, `tasks/phase-2.md`

## Public Surface
- none

## Test lock
- `apps/docs/test/config.test.ts` sha256:428b9964126be2a0321388a076c90dee6fea991e4f6d05c5a2afc8a9d86c2a76
- `apps/docs/test/links.test.ts` sha256:1a08a6b0b50fd51157ca5c1aa85c2aa80045b9f3577d6ae2b5a8795d076add07
- `tests/docs-pages.test.ts` sha256:15b6c5f474055343748a3fc26cb0b8e619179e5e9324cab3f99e0b58e084ae21

## Gate log
- 2026-12-11 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-11 Stage 2: pass — no review: no trigger fired

## Deviations
- 2026-12-11 test-change apps/docs/test/links.test.ts What: AC-004's test moved to its own file, apps/docs/test/item-links.test.ts; links.test.ts is back as it was at Base. Why: VitePress's createMarkdownRenderer returns the first renderer a process made, so a second renderer with every page in links.test.ts kept the first one's page list. Effect: same assertions, nothing loosened.
- 2026-12-11 test-change apps/docs/test/config.test.ts What: prettier reflowed long lines. Why: pnpm lint runs prettier --check. Effect: same assertions.
- 2026-12-11 test-change tests/docs-pages.test.ts What: prettier reflowed long lines. Why: pnpm lint runs prettier --check. Effect: same assertions.
- 2026-12-11 apps/docs/scripts exports allDocsItems demoPath siteFolders (new) and docsItems renderPages indexPage sitePages (new optional kind or title parameter, defaults keep the old result except sitePages, which now covers every kind) What: the docs generator's internal API, private to apps/docs and its tests. Why: blocks and layouts pages (AC-001 to AC-004); the plan's Public Surface said none. Effect: no published package or registry item changes.

## Open questions
-
