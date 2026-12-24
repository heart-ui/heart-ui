# P3-16 ECharts adapter

## Why

**Request (verbatim):** tiếp tục (continue: merge P3-15, then the next task)

Task [P3-16](../../../tasks/phase-3.md#tier-3-components): "Deliver: `packages/chart-echarts` implementing `ChartAdapter`, plus a docs page on writing an adapter. Accept: the `chart` demos render through either adapter with the same props; colors come from `chart-1` to `chart-6` in both." The catalog says engine adapters live in separate packages ([components/index.md](../../components/index.md)); P3-15 defined the interface (`registry/ui/chart/chart.ts`, `ChartAdapter`, `ChartRenderProps`). Teams that already ship ECharts can keep one chart engine.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `echarts` 6.1.0 (current), a pinned dependency of the package; `vue` a peer | `vue-echarts` | The task names ECharts only; the wrapper adds nothing a 100-line component needs |
| The package exports `echartsAdapter: { name: 'echarts', component }`. Its props type repeats `ChartRenderProps` structurally (`src/types.ts`) | Importing the registry's `chart.ts` | Registry items are copied into the user's project at a path the package can't know; TypeScript's structural typing makes the two agree, and a type test assigns the package's adapter to the registry's `ChartAdapter` |
| The component is a render function in `.ts` (no SFC) | A `.vue` file | `tsdown` builds it without a Vue plugin |
| SVG renderer, tree-shaken imports (`echarts/core`, `LineChart`, `BarChart`, `PieChart`, `GridComponent`, `TooltipComponent`, `SVGRenderer`) | Canvas | Crisp at any zoom, and its shapes can be read in tests like Unovis's |
| Every color is resolved from its token on the adapter's root when drawing (`getComputedStyle` of `var(--h-…)`), converted to `rgb()` through a 1×1 canvas, and read again in the next frame when a `class`, `style`, `data-theme` or `data-heart-theme` attribute changes on `html` or any element around the chart, redrawing only when a value differs (review round 1) | Passing `var(--h-chart-n)` strings; watching `html` alone | ECharts parses colors itself and doesn't know `var()` or `oklch()`; the tokens switch with the mode and theme on `html` or on a wrapper (a scoped theme, tokens.md) |
| Same look as the Unovis adapter: grid and axis lines `muted-hover`, axis text `muted-foreground` at `text-xs`, font `font-sans`, tooltip frame `surface-raised`, `border`, `radius-md`, `shadow-md`, `gap-sm` by `control-px-sm`; square bars; area series stack; grouped bars unless `stacked`; donut ring with slices by row position; motion from `--h-duration-normal`; the plot left to right with the tooltip in the page's direction | ECharts's v6 default theme | Either adapter must look like the one chart, from tokens only |
| Tooltip content built as DOM nodes with `textContent` (ECharts 6 formatters may return an `HTMLElement`), styled with token variables, appended to the adapter's root. The content's base look is an adopted stylesheet in `@layer base`; its rows' look is inline (review round 1) | An HTML string; Tailwind classes; the base look inline | Caller text is data. The package is in `node_modules`, which the user's Tailwind doesn't scan. In the `base` layer the caller's `tooltip.class`, written in their code, wins over the base look, as it does through `cn()` in the Unovis adapter |
| The test renders the registry's own `Chart.demo.vue` and `ChartCard.demo.vue` unchanged, with the package's Vite config resolving the chart's `./chart-unovis` import to a module exporting the ECharts adapter under the default's name | A copy of the demos; an app-wide default-adapter API | "The demos render through either adapter with the same props" without changing the demos or adding API; the Unovis side is P3-15's existing tests |
| The package's browser tests run in Vitest browser mode with its own config; root `test:browser` also runs `pnpm --filter @heart-ui/chart-echarts test`, and the root unit run excludes `*.browser.test.ts` | Only the filter command | Recurring defect: a check the gate never runs. CI and `pnpm check` run `test:browser` |
| The adapter guide is `docs/chart-adapters.md`, published as `/guide/chart-adapters` | A page under `start/` | Guides are where the site's how-to pages for contributors and integrators live |
| An all-zero donut is drawn as ECharts' empty ring in `muted`, by passing no rows (review round 1) | ECharts' default, `stillShowZeroSum` | ECharts gives each zero slice an equal share; with `stillShowZeroSum: false` it still draws zero-angle slices whose borders show. The Unovis donut draws its muted ring alone |
| The guide says the package isn't on npm and how to copy its source (review round 1) | Making the package public | The release workflow publishes only `heart-ui` and `@heart-ui/theme`; adding a package to it is a release task |

**Proposals not asked for:** none.

## Acceptance criteria

- **AC-001** Task, implements `ChartAdapter`: `echartsAdapter` is named `echarts` and type-checks as the registry's `ChartAdapter`.
- **AC-002** Task, the `chart` demo through ECharts with the same props: the bar-and-line chart draws six bars and one line, its x labels are `indexFormat`'s (`Jul` … `Dec`) and its y labels `valueFormat`'s (compact euros); the donut draws four slices.
- **AC-003** Task, the `chart-card` demo through ECharts: each chart card's plot draws its bars and fits its card without scrolling at 375 px.
- **AC-004** Task, colors from `chart-1` to `chart-6`: the demo's bars are `chart-1`, the pinned line `chart-4`, the donut slices `chart-1` to `chart-4` in row order; seven series wrap to `chart-1`; axis labels are `muted-foreground` and grid lines `muted-hover`.
- **AC-005** Colors follow the mode: with `html.dark` set after the first draw, the bars redraw in dark `chart-1`.
- **AC-006** Tooltip: pointing at the plot shows the row's index and each series' label and formatted value; caller text shows as text, not HTML; without `ChartTooltip` no tooltip shows.
- **AC-007** Motion: the draw's duration is `--h-duration-normal`, and 0 when that token is 0, as reduced motion sets it.
- **AC-008** Size and data: when the plot's width changes the drawing follows it; new `data` redraws the marks.
- **AC-009** The guide: `docs/chart-adapters.md` is a site guide at `/guide/chart-adapters`, names every `ChartRenderProps` field and both adapters, and shows how to pass `adapter`.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › implements ChartAdapter | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "implements ChartAdapter"` |
| AC-002 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › chart demo | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "chart demo"` |
| AC-003 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › chart-card demo | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "chart-card demo"` |
| AC-004 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › colors | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "colors"` |
| AC-005 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › dark mode | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "dark mode"` |
| AC-006 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › tooltip | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "tooltip"` |
| AC-007 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › motion | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "motion"` |
| AC-008 | packages/chart-echarts/test/adapter.browser.test.ts › echarts adapter › size and data | `pnpm --dir packages/chart-echarts exec vitest run test/adapter.browser.test.ts -t "size and data"` |
| AC-009 | tests/docs-pages.test.ts › P3-16 adapter guide | `pnpm exec vitest run tests/docs-pages.test.ts -t "P3-16"` |

## Must never break

- No file under `registry/` changes: the chart and `chart-card` items, their API snapshots and baselines stay as P3-15 left them.
- The Unovis adapter stays the default; the registry's chart tests pass unchanged.
- The root unit run doesn't pick up the package's browser tests.

## Failure modes

- **Untrusted text:** series labels and index values in the tooltip → `textContent` only, AC-006.
- **Colors ECharts can't parse:** `oklch()` and `var()` tokens → resolved to `rgb()` before drawing, AC-004.
- **Theme switch after mount:** → AC-005.

## Out of scope

- Publishing the package to npm (the release tasks), SSR rendering of the ECharts plot (the container mounts the adapter only after mount), ECharts features beyond the four marks (zoom, data zoom, legends drawn by ECharts, toolbox), visual baselines for the ECharts adapter, and any change to the registry's chart.

## Review

**What fired:** Security, because the diff touches `.changeset/**` (`areas.sensitive`); Code, because `## Public Surface` adds `echartsAdapter` and the `echarts` dependency. UI didn't fire (no `areas.ui` in the config). Both ran without asking (low-risk M).

**Round 1.**
- Security (`sdlc:code-reviewer`, security section): **PASS**. It checked caller text against ECharts 6.1.0 and zrender 6.1.0's own code (the tooltip appends a returned node, axis text is written with `textContent`), the fixed `extraCssText` and inline styles, `tooltip.class` into `className`, the pinned dependency and the test-only `resolveId` plugin. One low finding, S-1: the injection test covered a series label only. Fixed in passing with a test of markup in an index value and in a donut tooltip.
- Dependency audit (`pnpm audit --prod --json`, filtered to paths through `echarts`, `zrender` or the package): **PASS**, no advisory. The workspace's other 33 advisories predate this change and reach none of them.
- Code (built-in `code-review high --max-findings all`): **FAIL**, five findings, each rated medium and a bug:
  - CR1-1: the tooltip's base look was inline, so a caller's `ChartTooltip` class couldn't override it as it does in the Unovis adapter. Fixed: the base look is an adopted stylesheet in `@layer base`.
  - CR1-2: only attribute changes on `html` redrew, so a scoped theme switching on a wrapper kept stale colors. Fixed: an observer on `html`'s subtree, limited to the chart's ancestors, rereads the tokens in a frame and redraws when they differ.
  - CR1-3: rows changed in place didn't redraw while the screen-reader table did. Fixed: a deep watch on `data`.
  - CR1-4: the guide said to install a package that releases don't publish. Fixed: the guide says so and how to copy the source.
  - CR1-5: an all-zero donut drew equal slices. Fixed: the empty `muted` ring alone.
  Each fix has a test that failed first (the `review round 1` block).

**Round 2.** Code (`sdlc:code-reviewer`, closing check): **PASS**. Every round 1 finding is gone in every instance, and no fix added a bug. Fixed in passing: the guide and these Decisions still described the old observer and the inline tooltip look.

**Tickets:**
- L-1 (low, unconfirmed): an inline `style` changing on an ancestor every frame (an animation) makes the chart reread its tokens once a frame. The result stays correct; it only costs work. Fixed in 2026-12-24-s-echarts-fewer-redraws.
- L-2 (low, unconfirmed): the tooltip's line height probably comes from ECharts (21px), where the Unovis tooltip has the `text-sm` line height (20px). Probe: compare the two tooltips' `line-height`. Confirmed (21 px) and fixed in 2026-12-24-s-echarts-tooltip-leading.
- L-3 (low, not a bug): with a `ChartTooltip` present, replacing `data` draws twice in one update, since `tooltip` is a new object too. Fixed in 2026-12-24-s-echarts-fewer-redraws.

**Drift:** recorded in `## Deviations` in the state file: the playground's tsconfig and vitest config (the package runs as a second project of `test:browser`), the exported contract types, the guides list, the dev dependencies, the package tests' Run commands (`pnpm --filter` exits 0 at the base, where the package has no test script), and the test changes.

**Manual checks:** none; every AC has a test.

**Lessons filed:** [knowledge/gotchas/registry-items.md](../../../knowledge/gotchas/registry-items.md) (ECharts traps), [knowledge/gotchas/test-harness.md](../../../knowledge/gotchas/test-harness.md) (a browser project's dependency reload, and `pnpm --filter` passing for a missing script).

