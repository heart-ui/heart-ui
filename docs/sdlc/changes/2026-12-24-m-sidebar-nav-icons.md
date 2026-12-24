# Demo sidebars: icons that fit each destination

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

The todo parked from P2-39's UI review (UI-6): the demos' sidebars show stand-in icons, so Customers and Projects get a magnifier (`search`), Overview, Orders and Invoices an info mark (`info`), Settings a checkmark (`check`) and Quotes and Expenses a plus (`add`). The demos are what people and agents copy, and the visual baselines show them, so the icons should say what each destination is.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Seven new names in the icon set: `home`, `people`, `receipt`, `money`, `document`, `folder`, `settings` (Fluent 20 regular, like the rest), so `icon` goes 0.5.0 → 0.6.0 with a minor changeset | Fewer, shared icons | Each destination reads as itself; the names are general enough for apps to reuse |
| "New quote" keeps `add`: it is an action, not a place | A document icon | The plus says what the item does |
| The size cost is accepted: every component that renders an icon grows by about 1.3 kB (Brotli; `toast` 19.09 → 20.40 kB), since the set is one bundled object. All stay within their P3-23 budgets, so none is raised. The owner chose this over fewer icons or a tree-shakable set, asked with an estimate of 0.7 kB that proved low | Fewer icons; a tree-shakable icon set | The owner's call |
| `scripts/size.ts` builds with `NODE_ENV=production` itself | Clearing `NODE_ENV` in the test | The icons exposed it: under Vitest (`NODE_ENV=test`) Vite built Vue's development code, so the size test measured about 0.6 kB more than `pnpm size` and failed while every budget held. Any caller must get the size an app ships |
| Every demo with a sidebar changes (25 files, more than the 13 the todo listed when it was filed; the inline items and the Customers item that had no icon at all were found in review), and their visual baselines are regenerated with `pnpm test:visual --update`; the pull request lists them for approval | Leaving baselines to a later run | The baselines are the demos' output; merging approves them |

## Acceptance criteria

- **AC-001** Every sidebar destination in the demos shows its fitting icon: Overview `home`, Customers `people`, Orders and Invoices `receipt`, Expenses `money`, Quotes `document`, Projects `folder`, Settings `settings`, New quote `add`.
- **AC-002** Each of those icons is in the icon set, with its SVG data bundled (`pnpm icons --check` passes).
- **AC-003** `pnpm size` measures the production build whatever `NODE_ENV` its caller runs under.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | tests/demo-nav-icons.test.ts › gives each sidebar destination in the demos an icon that fits it | `pnpm exec vitest run tests/demo-nav-icons.test.ts` |
| AC-002 | tests/demo-nav-icons.test.ts › has every fitting icon in the set | `pnpm exec vitest run tests/demo-nav-icons.test.ts` |
| AC-003 | tests/size.test.ts › measures the production build whatever NODE_ENV its caller runs under | `pnpm exec vitest run tests/size.test.ts -t "whatever NODE_ENV"` |

## Must never break

- Icons already in the set keep their names and data.
- Only the sidebar icons change in the regenerated baselines.

## Out of scope

- Icons anywhere but the demos' sidebars.

## Review

Fired: code review (more than five source files in the diff) and security review (`.changeset/**`). Ran both, not asked: low risk.

- **Security, round 1:** PASS. The new icon markup is fixed `<path>` data generated from `@iconify-json/fluent`, with no script, handler or link. The `NODE_ENV` override in `scripts/size.ts` is restored in a `finally`. No secrets are in the diff. Dependency audit (`pnpm audit --prod`): PASS. Its 32 advisories are all in the private Nuxt playground, which is never published (DA-1, low).
- **Code, round 1** (built-in `code-review high`): FAIL, CR-1 (high, it failed AC-001). Sidebar items written out inline in five demos (activity-feed, chart-card, stats-row, notification-list, user-menu), plus the sidebar demo's Projects list, kept their stand-in icons. The test read only nav-array literals. Fixed: the test also reads written-out items (red at Base), those six items got fitting icons, and their baselines were regenerated.
- **Code, round 2** (`sdlc:code-reviewer`): PASS. CR-1 is gone in every instance. Its mediums, fixed before Ship:
  - M-2: the test skipped item shapes it didn't recognise. It now fails on any sidebar item or list entry it cannot read (red at Base).
  - M-1: that stricter test showed profile-summary's Customers item had no icon at all. It now has `people`, and its baselines were regenerated.
  - F-1: the demo count in Decisions was corrected.
- **Ticket:** L-1, the docs' sidebar examples (`sidebar.md`, `app-shell.md`) still use stand-in icons; added to `docs/sdlc/todo.md`.
- **Found during Build:** `pnpm size` passed while `tests/size.test.ts` failed. Under Vitest, Vite and the Vue plugin built Vue's development code. `scripts/size.ts` now builds under `NODE_ENV=production` (AC-003).
- **Baselines:** 450 visual baselines were regenerated with `pnpm test:visual --update`, all in the 25 demos with a sidebar. Each one has its own deviation, and the pull request lists them for human approval.
- **Lessons filed:** None.
