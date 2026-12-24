# Docs sidebar examples: icons that fit each destination

## Why

The todo left by 2026-12-24-m-sidebar-nav-icons (review r2 L-1): "The shipped docs' sidebar examples still use stand-in icons: `registry/ui/sidebar/sidebar.md` (Customers `search`, Settings `check`) and `registry/layouts/app-shell/app-shell.md`; switch them to the fitting icons the demos use". The demos now show `receipt` for Invoices and `people` for Customers, while the docs people and agents copy still show an info mark and a magnifier. The docs site's tutorial (`apps/docs/start/building-a-screen.md`) goes further and gives its sidebar items no icon at all, though `sidebar.md` says every item has a leading icon.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Each docs example's sidebar item gets the icon the demos use for that destination: Invoices and Orders `receipt`, Customers `people`, Overview `home` | Leaving the tutorial's items without icons | The tutorial is the first screen a reader builds; it should follow the sidebar's own rule |
| One test reads every `<SidebarItem>` in the committed Markdown's `vue` code blocks (`registry/**/*.md`, `apps/docs/**/*.md`, `docs/*.md`) and fails on one it can't read or whose icon doesn't fit | Checking the three files by name; reading the site's generated component pages | A new docs example is checked without anyone remembering to add it; the generated pages copy the items' docs and aren't committed |
| An `as-child` item is skipped: its child renders it, content included, so it has no `leading` slot (`sidebar.md`'s router-link example) | Adding an icon inside the `RouterLink` | That would show the icon but not hide the text in the rail, which the leading slot does; the example is about the link, not the icon |

## Acceptance criteria

- **AC-001** Every sidebar item in the shipped docs has a leading icon that fits its destination.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/docs-nav-icons.test.ts › gives each sidebar item in the docs an icon that fits it | `pnpm exec vitest run tests/docs-nav-icons.test.ts` |

## Must never break

- The tutorial's code still compiles as written: it imports `Icon` from where the registry installs it.

## Out of scope

- Icons in docs examples outside a sidebar.

## Review

No review ran: no trigger fired.
