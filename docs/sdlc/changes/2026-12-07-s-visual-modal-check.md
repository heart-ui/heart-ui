# Visual check: accept a hidden state switch only under a modal

## Why

**Request (verbatim):** 1-3 (item 3: the follow-ups from P2-39, including "The visual check uses a looser search while any `role="dialog"` is on the page. Checking `aria-modal` instead would be tighter (CR2-002, low).")

`apps/playground-vite/visual/demos.spec.ts` checks that each block and layout demo's state switch shows the state it was given. A modal open on load hides the switch from the accessibility tree, so P2-39 let the check find a hidden switch while a `dialog` or `alertdialog` is on the page. A popover's content also has `role="dialog"` and hides nothing, so a demo with a popover open would loosen the check for no reason.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Accept a hidden switch only while a modal overlay is on the page (`data-slot="dialog-overlay"` or `"drawer-overlay"`). | `aria-modal="true"`, as the review suggested | Reka 2.11 sets no `aria-modal` (none in `reka-ui/dist`); the overlay is what a modal `dialog` or `drawer` has and a popover lacks. |

## Acceptance criteria

- **AC-001** Every block and layout demo's visual test passes, the `confirm-dialog` demo, whose dialog is open on load, included; with a popover's `role="dialog"` and no overlay, the switch must be visible.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | manual | `pnpm test:visual --grep 'blocks/\|layouts/'`: the check is itself a test, and no demo opens a popover on load to make it fail. |

## Must never break

- No baseline changes; every other check in `demos.spec.ts` stays as it is.

## Out of scope

- Any other change to the visual runner.

## Review

No review ran: no trigger fired.
