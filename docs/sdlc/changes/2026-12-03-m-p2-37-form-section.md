# P2-37 form-section

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-37 `form-section` (tasks/phase-2.md, Recipe B): the Forms block that groups related fields under a heading in the `default` region of `form-page` and `settings` ([block catalog](../../layout-rules.md#block-catalog); [Detail and editing](../../layout-rules.md#detail-and-editing): "Group related fields under `form-section` with a heading"). Both layouts' specs, `page-header` and `filter-bar` already point to it. Its spec is [form-section.md](../../../registry/blocks/form-section/form-section.md).

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `Card` holding a header (title and description), the fields, and an optional footer | A plain heading with a divider and no frame | The settings demo already groups its fields in cards, the card spec names "a settings section" as its use, and chart-card and activity-feed are cards. Logged in `docs/questions.md`. |
| The card is a `group` named by its title and described by its description | A `section` (a region landmark per group); a `fieldset` with a `legend` | Screen readers name a group when focus enters one of its fields, as with a fieldset, without a landmark per group; a legend can't sit in the card's flex header reliably. |
| `title` is required, with `description` and `headingLevel` (2–6, default 2) | A `titleLabel` with an English default | A group of fields has no sensible default name; copies chart-card's `title`. |
| Slots: `default` (the fields, one column, `gap-lg` apart, as `form` spaces them) and `footer` (the section's own actions, on the trailing side) | An `actions` slot beside the title | Settings saves per section from its footer; form-page's actions belong to the layout's `footer`. |
| `meta.states` is `long` only; `demoStates` are `loading` and `error` | `loading` and `error` props on the block | Like `page-header`: the section loads nothing; the page waiting on its record renders field-shaped skeletons or an error in its region, as the form-page and settings specs say. |
| The demo is `settings` in `app-shell` with a `page-header`: a Workspace section (name, billing email, Save in its footer) and an Email notifications section (switches) | A `form-page` demo | Settings shows the footer slot; one primary button per view. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** The section is a group named by `title`, shown as a heading of `headingLevel` (default 2), and described by `description` when one is given; with no description there is no description element or `aria-describedby`.
- **AC-002** The default slot's fields sit in one column, `gap-lg` apart, below the header; the `footer` slot renders below them on the trailing side, and nothing renders for a footer not given; attributes and `class` go to the root.
- **AC-003** A long title and description wrap inside the card at 375, 768 and 1280 px; nothing scrolls sideways in any demo state at 375 px, and the demo's footer button is at least `control-md` tall there.
- **AC-004** axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-005** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/form-section/FormSection.test.ts › FormSection › content | `pnpm test:browser registry/blocks/form-section/ -t "content"` |
| AC-002 | registry/blocks/form-section/FormSection.test.ts › FormSection › layout | `pnpm test:browser registry/blocks/form-section/ -t "layout"` |
| AC-003 | registry/blocks/form-section/FormSection.test.ts › FormSection › long content | `pnpm test:browser registry/blocks/form-section/ -t "long content"` |
| AC-004 | registry/blocks/form-section/FormSection.test.ts › FormSection › axe | `pnpm test:browser registry/blocks/form-section/ -t "axe"` |
| AC-005 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are.
- No token value or name changes; no new dependency.

## Out of scope

- Moving the `form-page` and `settings` demos onto this block: a follow-up, so their baselines change in their own review.
- A `disabled` prop that disables every field in the section, and a collapsible section: not in the catalog row.

## Review

- **Recommended and chosen:** three reviews, all chosen by the trigger table (low risk, not asked):
  - security, because the diff touches `areas.sensitive` (`.changeset/**`);
  - code, because `## Public Surface` exports `FormSection`;
  - UI, because the diff touches `areas.ui` (`.vue`).
- **Verdicts:**
  - **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS, no findings.
  - **Dependency audit** (`pnpm audit --prod`), `dependency-audit-r1.md`: PASS. The lockfile is unchanged, and all 27 advisories sit in the private Nuxt playground's tooling.
  - **Code, round 1** (built-in `code-review high`), `code-reviewer-r1.md`: FAIL on CR-001 (medium bug) and low bugs CR-002 to CR-005.
  - **UI, round 1** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: FAIL on UI-1 (medium, the same bug as CR-001). Lows UI-3, UI-4 and UI-5 were fixed; UI-2 is a ticket.
  - **Code, round 2** (`sdlc:code-reviewer`), `code-reviewer-r2.md`: PASS. Every round 1 finding is gone, and no fix added a bug. Two new lows: R2-001 (intended) and R2-002 (ticket).
  - **UI, round 2** (`sdlc:ui-reviewer`), `ui-reviewer-r2.md`: PASS. Every round 1 finding is fixed, and the fixes added nothing.
- **Fixed:**
  - **No highs.**
  - **CR-001 with UI-1:** the demo's "Workspace saved." message survived a demo state change. `DemoStates @change` now clears it and drops the result of a save still running ("clears the demo's saved message and errors when the demo state changes", seen failing first).
  - **CR-002:** one demo state's validation errors showed against another's values. The workspace `Form` is keyed by state (same test, its errors half seen failing without the key).
  - **CR-003 with UI-3:** the per-section `Form` had an `aria-label` that repeated the group's name, which added a landmark, and a `class="contents"` that some browsers strip the role from. Both were dropped in the demo and the spec's Do example, and the spec says to leave that form unnamed.
  - **CR-004:** a caller's `aria-labelledby` or `aria-describedby` replaced the section's own ids. They now join them, as in `input` ("joins a caller's aria-labelledby and aria-describedby with its own", seen failing first).
  - **CR-005 with UI-5:** with no default slot, an empty fields part added a blank band. It now renders only with a slot ("renders no fields part when no default slot is given", seen failing first).
  - **UI-4:** the long state's descriptions end in a period.
- **Tickets:**
  - **UI-2:** in dark mode, loading skeletons (`bg-muted`) barely show on a card surface. This was already true here, in `settings` and in `chart-card`. A stronger skeleton tone needs a token task, which is the owner's call.
  - **R2-002:** a default slot that renders nothing at runtime (a false `v-if`) still renders the fields part. A slot-content check would cover it, but no layout needs that today.
  - **R2-001:** a caller can no longer override `role` or `data-slot` on the root. This is intended, and it is noted only because it changed with `inheritAttrs: false`.
  - The `form-page` and `settings` demos moving onto this block (Out of scope).
- **Drift and manual checks:** the deviations cover:
  - the test changes: the error demo state shows its alert, Prettier formatting, and the round 1 tests, each with a fresh red against the base;
  - the demo changes from review.

  There is no `manual` AC.
- **Baselines:** 24 new form-section baselines (default, loading, error and long; light and dark; 375, 768 and 1280 px), regenerated after the review fixes, form-section only. They are listed in the PR for the owner's approval at merge (knowledge/conventions/agent-runs.md). No other item's baseline changed.
- **Security:** no findings. There is no new dependency and no `v-html`, and `title` and `description` reach the DOM only through escaped interpolation.
- **Lessons filed:** one line in [test-harness.md](../../../knowledge/gotchas/test-harness.md): a required field's accessible name includes the marker's words.
