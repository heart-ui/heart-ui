# P3-09 File upload

## Why

**Request (verbatim):** continue p3-09

Task [P3-09](../../../tasks/phase-3.md#tier-3-components), Recipe C: `file-upload`. Catalog row: native `input`, parts List and Item, "Drag and drop. `accept`, `multiple`, `maxSize`. Emits `reject` with a reason." Extra acceptance: "`file-upload-panel` switches to the component in the same pull request." The spec is [registry/ui/file-upload/file-upload.md](../../../registry/ui/file-upload/file-upload.md), committed on its own (6d28478). Forms take files (receipts, contracts, pictures); people expect to drag them in as well as pick them, and `file-upload-panel` has waited for this to gain drag and drop ([questions.md, P2-41](../../questions.md)).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Three parts: `FileUpload` (a drop zone holding a line, an `outline` "Choose files" button and the hidden native input), `FileUploadList` (`ul`) and `FileUploadItem` (`li`: name, size, `details`, `actions` and an under-the-row default slot) | A bare input part; an item that renders status, progress and retry | The catalog names List and Item; status and upload progress are the page's, as `file-upload-panel` shows. |
| The accept and size rules move from `file-upload-panel` into `FileUpload`, unchanged | Two copies | The panel's rules (P2-41) already follow the browser's own; the panel now forwards the component's events. |
| A new reject reason `'count'`: with `multiple` off, a drop of several files takes the first that fits and rejects the rest | Refusing the whole drop; taking the first silently | The picker can't choose two files when `multiple` is off, but a drop can carry them; the catalog asks that every rejection carry a reason. `FileUploadPanelRejection` widens to include it, so the panel moves to 0.2.0. |
| `disabled` on `FileUpload` | Leaving it out | Every input item has it; the catalog's "native input" has it. |
| The drop mark is a `data-dragging` attribute kept by a counter of `dragenter` and `dragleave`, set only for drags carrying files | `relatedTarget` on `dragleave` | Safari leaves `relatedTarget` null on drag events; a counter survives moving over the zone's own children. |
| The panel's footer holds `FileUpload` across its width, with a new optional `dropLabel` prop; its rows use `FileUploadList` and `FileUploadItem`, keeping its `data-slot`s on their roots | Keeping the panel's own markup | The task asks the panel to switch; its API only grows (`dropLabel`, `'count'`). Its 30 baselines change for the drop zone and need the owner's approval. |
| One panel test changes its selector for a file's name to `file-upload-item-name` | Keeping the panel's own name element | The name now comes from `FileUploadItem`; the test checks the same thing. |

## Acceptance criteria

- **AC-001** Spec, Props and Keyboard: the `outline` button opens the hidden file input, which is out of the tab order; `accept` and `multiple` reach the input (one file by default); choosing files emits `select` with them, and choosing the same file again emits it again; `disabled` disables the button and the input.
- **AC-002** Spec, Props and Events: files outside `accept` (extension, `type/*`, exact type) are rejected with `'type'`, other tokens are ignored and `*/*` takes any; a file with no type passes only an extension; files over `maxSize` are rejected with `'size'`, and a `maxSize` that isn't a number rejects every file; a choice emits `select` and `reject` once each, and `select` not at all when nothing fits.
- **AC-003** Spec, drag and drop: files dragged over the zone mark it (`data-dragging`, a new edge and fill) and allow the drop; moving over the zone's children keeps the mark and leaving clears it; a drop emits `select` and `reject` by the same rules and clears the mark; with `multiple` off a drop takes the first fitting file and rejects the rest with `'count'`; a drag with no files, or any drag when `disabled`, is ignored.
- **AC-004** Spec, Props and Slots: `chooseLabel` and `dropLabel` rename the button and line; the default slot replaces them and its `open` shows the picker; every part merges `class` last and passes attributes to its root.
- **AC-005** Spec, Slots and States: `FileUploadList` is a `ul` of `FileUploadItem` `li`s, each showing its name, then its size and `details`; `actions` gets `nameId` to name a button with the file; the default slot runs under the row, its full width; a long name wraps beside its actions at 375 px with nothing scrolling sideways.
- **AC-006** Definition of done 3: axe reports no violations in the demo, light, dark and 375 px, and while files are dragged over it.
- **AC-007** P3-09's extra acceptance: `file-upload-panel` takes dropped files by the same rules, rejects past the first by `'count'` when `multiple` is off, says where to drop by `dropLabel`, and every one of its existing tests still passes.
- **AC-008** Definition of done 1, 4–6 and the docs page: the registry build includes `file-upload`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/file-upload/FileUpload.test.ts › FileUpload › choosing | `pnpm test:browser registry/ui/file-upload/ -t "choosing"` |
| AC-002 | registry/ui/file-upload/FileUpload.test.ts › FileUpload › rules | `pnpm test:browser registry/ui/file-upload/ -t "rules"` |
| AC-003 | registry/ui/file-upload/FileUpload.test.ts › FileUpload › dropping | `pnpm test:browser registry/ui/file-upload/ -t "dropping"` |
| AC-004 | registry/ui/file-upload/FileUpload.test.ts › FileUpload › parts | `pnpm test:browser registry/ui/file-upload/ -t "parts"` |
| AC-005 | registry/ui/file-upload/FileUpload.test.ts › FileUpload › list | `pnpm test:browser registry/ui/file-upload/ -t "list"` |
| AC-006 | registry/ui/file-upload/FileUpload.test.ts › FileUpload › axe | `pnpm test:browser registry/ui/file-upload/ -t "axe"` |
| AC-007 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel | `pnpm test:browser registry/blocks/file-upload-panel/` |
| AC-008 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages: bare pages that mount the demo | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- `file-upload-panel`'s API: every prop, event and type it had keeps its meaning.
- Every other item, its baselines and its docs page stay as they are.

## Failure modes

- Untrusted input: a dropped or chosen file's name and type come from the person's system; they are only compared, never run, and the spec says the server checks each file again.

## Out of scope

- Pasting files, folders dropped as trees, and image previews: the catalog asks for drag and drop.
- Uploading, progress and retry inside the component: the page's, as `file-upload-panel` shows.
- A drop zone on the whole page.

## Review

Low risk, M track. Code (`## Public Surface` adds three parts and two types), security (`.changeset/**` is a sensitive area, and the component takes files from people) and UI (the change is under `registry/ui` and `registry/blocks`) fired and ran without asking, with the dependency audit.

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS. File names reach the page only through escaped interpolation; names, types and sizes are only compared; the browser-side checks are documented as such. It noted, below its threshold, the disabled drop that CR-2 rates.
- **Dependency audit** (`pnpm audit --prod`): PASS. The lockfile is unchanged; `reka-ui@2.11.0`, added in the fixes, is the pinned version other items use.
- **Code** (built-in `code-review high`): FAIL on CR-2 (high): a drop on a disabled zone wasn't prevented, so the browser left the page to open the file. CR-1 (medium): the component didn't join a form field, so a `FormLabel` labelled nothing and an error marked nothing. CR-3 (medium): a dropped folder came out in `select`. CR-4 (medium): the default slot didn't get `disabled`.
- **UI** (`sdlc:ui-reviewer`): FAIL on UI-1 (high): disabling the zone mid-drag left the dragged-over mark on, its colour against the disabled one decided by rule order. UI-2 (high): no axe test covered a disabled zone, or dragging in dark mode. UI-3 (medium): the demo showed rejections in a bare paragraph rather than the spec's `Alert`.

| Finding | Fix |
|---|---|
| CR-2 (high) | While disabled, `dragover` and `drop` are prevented with `dropEffect` `none`, and nothing is taken (AC-003) |
| UI-1 (high) | `depth` resets when `disabled` changes; the drag look is scoped to `not-data-disabled:` (AC-003) |
| UI-2 (high) | The disabled line keeps `muted-foreground` (the disabled button carries the state); axe runs while dragging, light and dark, and on disabled and invalid zones, light and dark (AC-006) |
| CR-1 | Inside a `FormField` the button takes the field's id, is named by its label then its own text, described by its description, and marked by its error; a new `invalid` prop gives a `danger` edge and `aria-invalid` (AC-001); `reka-ui` joins the item's dependencies |
| CR-3 | A dropped folder is rejected with `'type'` (AC-003) |
| CR-4 | The default slot gets `disabled` and `invalid` (AC-004) |
| UI-3 | The demo's rejections show in `Alert variant="danger"` |

**Round 2** (`sdlc:code-reviewer`, `sdlc:ui-reviewer`): PASS, every round 1 finding gone. Two new mediums, fixed with tests: CR2-1, a drop didn't tell a form field, so its error stayed until a blur (a drop now fires a bubbling `change` on the zone, as a choice does on the input; AC-003); UI-4, an invalid zone's edge against the dragged-over one (the test shows the dragged-over edge already wins; the spec now says so).

**Tickets**

- CR2-2: a page that replaces the default slot inside a `FormField` must bind the field's `field` attributes on its own button, or the label and focus-on-error find nothing; the spec could say so.
- UI lows: the disabled zone keeps a full-strength dashed edge where `input` fades to half opacity; the panel's "No files yet" sits right above "Drop files here, or Choose files"; "Choose files" lost the panel's leading `add` icon (visible in the 30 refreshed panel baselines); re-enabling a zone mid-drag can leave the mark off until the pointer re-enters; a dropped folder reads as "isn't a PDF" in the demo.

**Drift:** in `## Deviations`: the panel test's empty-line anchor (the drop zone's edge), four test changes to the locked component test (each stricter, each red again at Base), the `reka-ui` dependency and the `invalid` prop and slot props from round 1. The 12 new `ui-file-upload-*` and 30 refreshed `blocks-file-upload-panel-*` baselines need the owner's approval at merge.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (a drop zone's traps) and one line in `docs/sdlc/recurring-defects.md`.
