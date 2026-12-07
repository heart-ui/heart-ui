# P2-41 file-upload-panel block

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-41 `file-upload-panel` (tasks/phase-2.md, Recipe B). The [block catalog](../../layout-rules.md#block-catalog) lists it as a Forms block for the `default` region, and tasks/phase-2.md says it uses a native file input until P3-09 adds the `file-upload` component (`accept`, `multiple`, `maxSize`, `reject` with a reason), which then replaces the input in the same pull request. Its spec is `registry/blocks/file-upload-panel/file-upload-panel.md`.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The panel uploads nothing: `files` comes in as a prop (name, size as shown, status, progress, error), and the block emits `select`, `reject`, `remove` and `retry`. | The block uploading through a URL or callback | Storage differs per app; the page owns the request, as every Heart block leaves data to the page. |
| `accept`, `multiple` and `maxSize` with `reject({ file, reason: 'type' \| 'size' }[])`, the names the `file-upload` row uses. The panel checks type and size itself, in the browser only: the spec and `item.json` say the server checks again. Tokens browsers ignore (other wildcards, types with parameters) are ignored, `*/*` takes any file, a `maxSize` that isn't a number rejects. | Leaving checks to the page | P3-09 swaps in the component without changing the block's API; the picker doesn't enforce `accept` on every platform (review r1 SEC-1, SEC-2, CR-6; r2 CR2-4). |
| A hidden native input opened by a `Button` ("Choose files", `outline`, `chooseLabel`). | A visible native input | Its text ("No file chosen") can't come from a prop and differs per browser, which would move baselines. `outline`, as the form's submit is the one primary. |
| No drag and drop. | A drop zone now | It belongs to the `file-upload` component (P3-09). |
| A card `group` named by `title` and described by `description`, as `form-section`. | A `section` region | The panel sits among form sections as a field does; a landmark per panel fills the landmark list. |
| Remove and retry buttons are named by their label then the file's name through `aria-labelledby`. A status region says the name then `uploadedLabel` or `failedLabel` when an upload ends. | A composed string ("Remove {name}") | Text comes by prop; the two parts are read in order without a sentence built from fragments. |
| The status is filled a frame after the region mounts, and cleared before each new message; uploads that end before the message is said are said together, one line each. | A region mounted with its text; each end replacing the last | Recurring defect: a live region filled as it mounts is often not announced; the same message twice must be read twice; parallel uploads end milliseconds apart (review r1 CR-1, CR-2). |
| With no files, `emptyLabel` is a muted line at the panel's start, above "Choose files". | An `empty-state`, centred | The centred state sat apart from the start-aligned button that is its action (UI review r1 M-3). |
| A failed file's message and an upload's bar run the row's width under the name and buttons; the bar's track uses `muted-hover`. Remove is not confirmed. | The message beside the buttons; `progress`'s own `muted` track, or `border-control`; a `confirm-dialog` on remove | At 375 px the message wrapped in a narrow column; `muted` doesn't show on a dark card, so known and unknown progress looked alike; `border-control` hid the fill in light mode (UI r1 M-2, M-1; r2 M-1). Measured: fill against track 4.0:1 light, 3.9:1 dark. A file is chosen again in a moment, and focus in a dialog would miss the hand-off (CR-5). |
| Focus moves when a focused remove or retry button goes away: the same file's remove button, else the file now at its place, else the one before, else "Choose files". It is keyed to the files' ids and statuses, watched before and after the DOM updates. | No hand-off; the panel's own update hooks | Recurring defect: a control removed by its own action drops focus to the page. The rows render in the card's slot, so a list the page changes in place updates the card, not the panel (review r2 CR2-1). |
| `meta.states` are `empty`, `loading`, `error`, `long`. The demo is an expense claim in `form-page` inside `app-shell`: `default` two uploaded receipts, `empty` none, `loading` one uploaded and two uploading (40% and unknown), `error` one failed with "The connection dropped before the upload finished.", `long` long names and eight files. Choosing files uploads them on a timer; a wrong type or a file over 10 MB shows a `danger` alert. | Uploads animating in the states | The states stay still for screenshots; only chosen files move. |

## Acceptance criteria

- **AC-001** The root is a `group` named by `title`, described by `description` when set, with a heading of `headingLevel` (default 2). The files are a list in the order given, each with its name and size. "Choose files" is an `outline` `type="button"` button; the hidden file input takes `accept` and `multiple` (default true). Attributes and `class` go to the root. Nothing is emitted at mount.
- **AC-002** "Choose files" opens the input. Choosing files emits `select` with the ones that fit; ones whose type isn't in `accept` (by extension, `type/*` or exact type) or that are larger than `maxSize` are emitted in one `reject` with reason `type` or `size`, and no `select` when none fit. Choosing the same file again emits again.
- **AC-003** An uploading file shows a progress bar named "Uploading" and the file's name, at its `progress`, or of unknown length without it. A done file (the default) shows a check icon and "Uploaded"; a failed file shows an error icon, "Upload failed" and its `error`, and a "Try again" button named with the file that emits `retry` with its id. Every file has a remove button named "Remove" and the file that emits `remove` with its id. Labels are renamed by their props.
- **AC-004** When a focused remove or retry button goes away, focus moves to the same file's remove button, else to the file now at its place, else the one before, else "Choose files"; focus elsewhere doesn't move.
- **AC-005** A status region is mounted empty; when a file goes from uploading to done or to error, it says the file's name and "Uploaded" or "Upload failed", one line per file, every file that ends before the message is said, and the same words again after clearing.
- **AC-006** With no files, a line at the panel's start says `emptyLabel` ("No files yet").
- **AC-007** In the demo, choosing a file adds it uploading and it becomes uploaded; Try again in the error state uploads the file again; a file of the wrong type shows the alert and isn't added.
- **AC-008** Nothing scrolls sideways in any demo state at 375 px, and every button is at least `control-md` tall there.
- **AC-009** axe reports no violations in each demo state, in light and dark and at 375 px.
- **AC-010** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › structure | `pnpm test:browser registry/blocks/file-upload-panel/ -t "structure"` |
| AC-002 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › choosing | `pnpm test:browser registry/blocks/file-upload-panel/ -t "choosing"` |
| AC-003 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › files | `pnpm test:browser registry/blocks/file-upload-panel/ -t "files"` |
| AC-004 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › focus | `pnpm test:browser registry/blocks/file-upload-panel/ -t "focus"` |
| AC-005 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › status | `pnpm test:browser registry/blocks/file-upload-panel/ -t "status"` |
| AC-006 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › empty | `pnpm test:browser registry/blocks/file-upload-panel/ -t "empty"` |
| AC-007 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › demo | `pnpm test:browser registry/blocks/file-upload-panel/ -t "demo"` |
| AC-008 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › responsive | `pnpm test:browser registry/blocks/file-upload-panel/ -t "responsive"` |
| AC-009 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › FileUploadPanel › axe | `pnpm test:browser registry/blocks/file-upload-panel/ -t "axe"` |
| AC-010 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `card`, `progress`, `button` and `icon` are not changed.
- No token value or name changes, and no new dependency.

## Out of scope

- Drag and drop, and the `file-upload` component itself: P3-09, which switches this block to it.
- New icons (upload, file, trash): the icon set gains names only by decision (UI-6 is parked in the todo list).
- Taking part in `Form`'s values and validation: the page keeps the uploaded ids with the rest of its draft.

## Review

- **Fired and ran** (low risk, not asked): security, because the diff touches `.changeset/**` (`areas.sensitive`); code, because `## Public Surface` exports `FileUploadPanel` and its types; UI, because it touches `.vue` (`areas.ui`).
- **Verdicts:**
  - **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS. SEC-1 (medium: the docs presented `accept` and `maxSize` as the gate) and SEC-2 (low: a `NaN` `maxSize` took every file) fixed.
  - **Dependency audit** (`pnpm audit --prod`), `dependency-audit-r1.md`: PASS. Lockfile unchanged; the 31 advisories sit in the private Nuxt playground's tooling.
  - **Code, round 1** (`sdlc:code-reviewer`), `code-reviewer-r1.md`: FAIL. My ratings: CR-1 high (an upload ending before another's message was said was never announced; fails AC-005), CR-2 medium bug (two messages ran together), CR-3 medium (status and spec promises untested); CR-4 to CR-9 low.
  - **UI, round 1** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: FAIL on M-1 (the progress track invisible on a dark card), M-2 (a failed message squeezed beside its buttons at 375 px), M-3 (a centred empty state apart from its action).
  - **Code, round 2**, `code-reviewer-r2.md`: FAIL on CR2-1 (high: the focus hand-off ran on the panel's own update hooks, which a list changed in place never reaches, since the rows render in the card's slot). CR2-2 to CR2-5 low.
  - **UI, round 2**, `ui-reviewer-r2.md`: FAIL on M-1 (from round 1's fix: the `border-control` track hid the fill in light mode).
  - **Round 3, the user's choice at the cap** (fix rather than cut or ship with tickets): code `code-reviewer-r3.md` PASS, UI `ui-reviewer-r3.md` PASS.
- **Fixed** (each new test seen failing first unless it passed as coverage; `verify.py red --at` the base after each round):
  - **CR-1, CR-2:** ended uploads queue until the message is said, one line each. **CR-3:** tests for both, the same words twice, removal, unmount, the reading order of a row's buttons, joined aria ids. **CR-4, CR-7, CR-8:** the input clears, icon identity, touch targets in every demo state. **CR-6, CR2-4:** `accept` counts only what browsers count. **SEC-1, SEC-2, FP-1:** the spec, `item.json`, prop docs and changeset say the checks run in the browser only; a `NaN` `maxSize` rejects.
  - **CR2-1:** the hand-off is keyed to the files' ids and statuses by a pre and a post watcher; tests remove and retry in place. **CR2-2, CR2-3, CR2-5:** tests.
  - **UI M-1:** the track is `muted-hover` (fill against track 4.0:1 light, 3.9:1 dark, measured from the baselines). **M-2:** the bar and message run the row's width. **M-3:** a muted empty line at the panel's start. **L-2, L-3:** smaller status icons, shorter demo copy.
  - **CR-5, CR-9:** settled in the spec and `docs/questions.md`: remove isn't confirmed, and the row's two actions stay inline.
- **Tickets:**
  - **Todo (CR3-1, low, unconfirmed):** a page that re-sorts `files` may move the focused row's node, and Chromium drops focus though the button stays mounted.
  - **Proposed design-system change (the user's call):** a progress-track token the theme generator checks against the card and the fill, which would move the block's override into `progress` and cover the faint dark dividers (UI L-1). `muted-hover` is a hover token used at rest here (UI r3 L-1).
  - Stand-in nav icons in the demo: already parked as UI-6.
- **Lessons filed:** `docs/sdlc/recurring-defects.md` (a hand-off on a block's own update hooks for slot-rendered rows; a live message replaced per update; a colour override fixed for one mode); `knowledge/gotchas/registry-items.md` (slot rows and update hooks; the progress track on a card); `knowledge/gotchas/sdlc-workflow.md` (`red --at` isn't the first red).
- **Deviations:** listed in the state file: the code written before the plain red step (held aside while red was recorded), Prettier's rewrap, the 30 baselines, and each round's test and code changes.
