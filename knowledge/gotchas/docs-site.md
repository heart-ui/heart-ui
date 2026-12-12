---
type: gotcha
title: Docs site (VitePress) traps
description: Unlayered VitePress CSS vs Tailwind, iframe previews, re-exported .vue meta, link rewriting
---

# Docs site traps

- **VitePress's base CSS is unlayered.** It beats Tailwind's layered preflight and utilities (`button { background: transparent }` strips every button fill). Demo pages reset with `all: revert-layer` on `body` and `body *`. The selector must out-rank `button:focus:not(:focus-visible)`, hence `:root:root:has(.heart-demo)`. Remember `body` itself too: it carries `min-height: 100vh`, `min-width: 320px` and VitePress's font.
- **A frame sized from its own content loops.** If `body` has a `100vh` minimum, the content always equals the frame, so it never shrinks. Under Tailwind's `border-box` reset, setting the frame's height to the content height makes it 2px short on every pass. Size it as content plus `offsetHeight - clientHeight`.
- **A demo that focuses itself on load pulls the parent page's focus into the iframe** (Reka's dialog autofocus). `DemoPreview.vue` hands focus back unless the reader clicked, typed in or tabbed into the frame.
- **The iframe can finish loading before hydration**, so `@load` never fires on the component. Check `contentDocument.readyState` in `onMounted` too.
- **`vue-component-meta` can't follow `export { default as X } from './X.vue'`.** `getComponentMeta(index.ts, 'X')` throws "Export not found". Read each `.vue` file on its own. Also, its meta has its own `name: undefined`, so spread it before your own `name`.
- **Rewrite Markdown links with a markdown-it rule, not regexes.** Two review rounds kept finding link forms a line parser missed. `siteLinks` in `.vitepress/links.ts` works on parsed `link_open` tokens and resolves each link against the page's source path in the repo.
- **What `vue-component-meta` reports differs from what a spec writes.** `class` and `style` come back as `global` props. A boolean with no default comes back `undefined` (Vue's implicit `false`). Reka's `as` default (`button`, `h2`) isn't visible in a wrapper's types. The spec drift check in `pages.ts` allows for the first two; for the third the spec writes `none` and says in Notes what Reka renders.
- **`@tailwindcss/vite` binds to whichever Vite the importer resolves.** The workspace has Vite 8 (playground) and VitePress 1.6 bundles Vite 5, so `apps/docs` pins `vite` 5.4.21 to keep the plugin's types and runtime on VitePress's Vite.
- **`createMarkdownRenderer` returns the first renderer the process made.** VitePress caches it in a module variable, so a second call with other plugin options (another page list for `siteLinks`) gets the first one back. A test that needs a different renderer goes in its own test file, which vitest runs in a fresh module graph.
- **The docs build's overlay check reads comments.** `opensOverlay` in `apps/docs/scripts/pages.ts` marks an item as opening an overlay when any part's source matches `Portal` or a quoted or spaced word `fixed`, comments included; a comment saying "with fixed English text" made `stepper` an overlay and failed `tests/docs-pages.test.ts`.
