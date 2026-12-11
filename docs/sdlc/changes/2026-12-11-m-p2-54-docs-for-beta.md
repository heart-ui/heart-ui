# P2-54 Docs for beta

## Why

**Request (verbatim):** do P2-54 meanwhile. (While the benchmark, P2-53, waits for the user's usage limit to reset.)

The task is [tasks/phase-2.md, P2-54](../../../tasks/phase-2.md#p2-54-docs-for-beta): "pages for every Tier 2 component, layout, and block; guides for building a screen, using Heart UI with coding agents, and the MCP server." Check: `pnpm --filter docs build`. The docs site rule is [conventions.md, Docs site](../../conventions.md#docs-site): a page per item from its `<name>.md` plus its demo.

Every Tier 2 component already has a page: the generator publishes each `registry/ui` item with a spec and a demo. Blocks and layouts have specs (`block-spec.md`: Use when, Avoid when, Regions, Data, States, …) and demos, but the site doesn't publish them. The three guides don't exist. The beta (P2-55) points people and agents at this site.

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| **Block and layout pages** come from the same generator as components: the spec as written, the live preview before its first `##` section, and a link that opens the preview full width. They live at `/blocks/<name>` and `/layouts/<name>`, each kind with an index page, a sidebar group, and an edit link to its spec. | Hand-written pages | The docs-site rule: pages come from `<name>.md` plus demo. |
| **No demo code under a block or layout preview.** Their demos are test screens: `DemoStates` switchers, fixtures and long-content variants. The spec's `## Usage` shows how to use the item. | Showing the demo source | The code would teach the fixtures, not the item. |
| **API tables for blocks and layouts.** A Props, Slots or Events table that the spec has is merged with the types and checked for drift, as for a component. A section the spec leaves out is not an error, because the block template puts props in `## Data` and slots in `## Regions`. | Requiring the three tables | That would fail the build on all 28 specs, which follow their own template. |
| **Demo pages** for blocks and layouts are at `demo/<kind>/<name>`. Components keep `demo/<name>`. | One flat `demo/` folder | A block and a component may share a name. The kind folder rules that out, and component URLs stay as they are. |
| **The three guides** are hand-written site pages in `apps/docs/start/`:<ul><li>`building-a-screen`, in the Get started group</li><li>`coding-agents` and `mcp-server`, in a new "Coding agents" group</li></ul>`guide/` stays generated from `docs/`. | Pages in `docs/`, which are the maintainers' specs; mixing hand-written files into the generated, git-ignored `guide/` folder | The guides are for users. `start/` is where the site's own pages live. Logged in `docs/questions.md`. |
| **MCP client setup** is shown for Claude Code (`claude mcp add`, `.mcp.json`), VS Code with Copilot (workspace `.mcp.json`) and Codex (`codex mcp add`, `config.toml`), with a generic command and args for any other client. The formats were read from each vendor's docs on 2026-12-11. Cursor's docs URL redirected off Cursor's domain, so its shape is not shown. | Listing every client from memory | The rule is to check upstream docs, not memory. |
| The getting-started page says `init` also installs the agent skill, which P2-50 added. The Tier 1 page test also covers Tier 2. | — | Docs that restate behaviour stay true. |

## Acceptance criteria

- **AC-001** Every block and every layout with a `<name>.md` and a demo has a page: its spec, then a live preview of `demo/<kind>/<name>` before the first `##` section, with a link to open the preview full width and no demo code. Its demo page mounts the item's demo. Folders with no spec, such as `placeholder-block`, get no page.
- **AC-002** The Props, Slots and Events tables of a block or layout spec are merged with the types and drift-checked, as a component's are. A section the spec leaves out does not fail the build.
- **AC-003** `/blocks/` and `/layouts/` list every item of their kind, linked, with its description and with the edit link off. The sidebar has a Blocks group and a Layouts group. A block or layout page's edit link points at its spec in `registry/blocks/` or `registry/layouts/`.
- **AC-004** A relative link in any published spec or guide to a block or layout spec becomes that item's site URL.
- **AC-005** The guides "Building a screen", "Using Heart UI with coding agents" and "MCP server" exist as `start/building-a-screen.md`, `start/coding-agents.md` and `start/mcp-server.md`, each with that title in the sidebar.
- **AC-006** The guides stay true to the code:
  - The MCP guide names every tool the server registers.
  - The building guide names every audit check id in `docs/agent-support.md`.
  - The agents guide names both skill paths and `AGENTS.md`.
- **AC-007** `pnpm --filter docs build` passes, with no dead links.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/docs-pages.test.ts › P2-54 AC-001 | `pnpm exec vitest run tests/docs-pages.test.ts -t "P2-54 AC-001"` |
| AC-002 | tests/docs-pages.test.ts › P2-54 AC-002 | `pnpm exec vitest run tests/docs-pages.test.ts -t "P2-54 AC-002"` |
| AC-003 | apps/docs/test/config.test.ts › P2-54 AC-003 | `pnpm exec vitest run apps/docs/test/config.test.ts -t "P2-54 AC-003"` |
| AC-004 | apps/docs/test/item-links.test.ts › P2-54 AC-004 | `pnpm exec vitest run apps/docs/test/item-links.test.ts -t "P2-54 AC-004"` |
| AC-005 | tests/docs-pages.test.ts › P2-54 AC-005 | `pnpm exec vitest run tests/docs-pages.test.ts -t "P2-54 AC-005"` |
| AC-006 | tests/docs-pages.test.ts › P2-54 AC-006 | `pnpm exec vitest run tests/docs-pages.test.ts -t "P2-54 AC-006"` |
| AC-007 | manual | The task's Check, `pnpm --filter docs build`, run after verify. It can't fail first: the site builds today, so a red step has nothing to show. VitePress fails the build on a dead link. |

## Must never break

- Component pages, their URLs (`/components/<name>`, `/demo/<name>`), the merged tables and the drift check are unchanged.
- The landing page's component count still counts components only.
- `/guide/layout-rules` and `/guide/tokens` stay generated from `docs/`.

## Out of scope

- A Cursor setup snippet: its docs couldn't be read from Cursor's own domain.
- The raw Markdown for agents at `/docs/<name>.md` and `llms.txt`, which the registry already publishes (P2-48).

## Review

No review ran: low risk, no trigger fired (4 source files, no sensitive area, Public Surface none: the new exports are internal to apps/docs, see Deviations); every AC with a test red then green (verify.py). AC-007 (manual): pnpm --filter docs build passed after the last change, and the built pages were opened in Chromium at 1280 px (layouts/app-shell, layouts/dashboard, blocks/page-header, blocks/confirm-dialog, the guides): previews render and size to content, no console errors. Lessons filed: knowledge/gotchas/docs-site.md (createMarkdownRenderer cache).
