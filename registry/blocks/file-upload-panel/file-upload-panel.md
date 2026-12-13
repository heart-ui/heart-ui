# File upload panel

A card where people add files to a form, such as receipts or contracts,
and follow each one's upload: its name and size, a progress bar while it
uploads, then uploaded or failed, with remove and retry.

## Use when

A form takes files that upload as they are chosen, such as receipts on an
expense claim or a signed contract: in the `default` region of
`form-page` or `settings`, beside the `form-section`s.

## Avoid when

One image that is the record's picture, such as an avatar: an `avatar`
with a change button. Files people browse, sort or share later: a `table`
in `list-filters`.

## Data

```ts
interface FileUploadPanelFile {
  /** Unique within the panel. */
  id: string
  /** The file's name, as shown. */
  name: string
  /** The size, as shown: "2.4 MB". */
  size?: string
  /** Default 'done'. */
  status?: 'uploading' | 'done' | 'error'
  /** 0 to 100 while uploading; without it the bar shows an upload of unknown length. */
  progress?: number
  /** Why the upload failed, shown under the name: "The connection dropped." */
  error?: string
}

interface FileUploadPanelRejection {
  file: File
  /** 'type': not in `accept`. 'size': larger than `maxSize`.
   *  'count': a dropped file past the first that fits, when `multiple` is off. */
  reason: 'type' | 'size' | 'count'
}

interface FileUploadPanelProps {
  /** Names the panel, as a form field's label does. */
  title: string
  /** What files fit, such as "PDF or image, up to 10 MB"; read with the title. */
  description?: string
  /** The files chosen so far, in the order shown. */
  files?: FileUploadPanelFile[]
  /** File types the picker offers and the panel takes, as the input's accept: ".pdf,image/*". */
  accept?: string
  /** More than one file per choice. Default true. */
  multiple?: boolean
  /** The largest file the panel takes, in bytes. */
  maxSize?: number
  /** The heading level of the title. Default 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Default "Choose files". */
  chooseLabel?: string
  /** The line before Choose files, where files can be dropped. Default "Drop files here, or". */
  dropLabel?: string
  /** Default "No files yet". */
  emptyLabel?: string
  /** Read before a file's name on its remove button. Default "Remove". */
  removeLabel?: string
  /** Read before a file's name on its retry button. Default "Try again". */
  retryLabel?: string
  /** Default "Uploading". */
  uploadingLabel?: string
  /** Default "Uploaded". */
  uploadedLabel?: string
  /** Default "Upload failed". */
  failedLabel?: string
}
// Events: select(files: File[]), the files chosen or dropped that fit accept, maxSize and
// multiple, which the page uploads and adds to files; reject(rejections:
// FileUploadPanelRejection[]), the ones that don't; remove(id), cancel an upload or drop a
// file; retry(id), upload a failed file again.
```

The panel uploads nothing: the page sends each file and keeps `files`
current, so the panel works with any storage.

`accept` and `maxSize` are checked in the browser, against the file's
name and the type the person's system reports, so they spare people a
wasted upload and nothing more: the server checks each file's type and
size again. As browsers do, only extensions (`.pdf`), the wildcards
`audio/*`, `video/*` and `image/*`, and types without parameters
(`text/csv`) count; other tokens are ignored, and `*/*` takes any file.
A file whose system reports no type passes only an extension token. A
`maxSize` that isn't a number rejects every file.

## States

- `empty`: `emptyLabel` in a muted line at the panel's start, above
  "Choose files".
- `loading`: a file uploading shows a progress bar named "Uploading" and
  its name, across the row under the name and buttons, at its
  `progress`, or a bar of unknown length when `progress` is unset. The
  track is `muted-hover`, which shows on the card in dark mode and keeps
  the fill clear of it in light mode.
- `error`: a failed file shows an error icon and `failedLabel` in the
  danger colour, a "Try again" button that emits `retry`, and its `error`
  message across the row under the name and buttons.
- A file `reject`ed is never added: the page says why, such as in an
  `alert` above the panel.
- `long`: long names wrap inside the card; many files make the list as
  tall as they need.

An uploaded file shows a check icon and `uploadedLabel`. Every status
has an icon or a bar besides its words, so no status is told by colour
alone.

## Responsive

- 375 px: the buttons stay on the row's trailing side, and the name,
  size and status wrap in the width beside them.
- 768 px and 1280 px: the panel fills its layout's narrow column.
- Nothing scrolls sideways. Every button is `control-md` tall.

## Keyboard

"Choose files" opens the system's file picker; files can also be dropped
on the dashed zone around it. Each file's buttons are in reading order:
"Try again", then remove.

When a remove or retry button goes away while it has focus, focus moves
to the same file's remove button if the file stays, else to the remove
button of the file now in its place, else the one before it, else to
"Choose files". Focus elsewhere is never moved.

Remove takes effect at once, with no `confirm-dialog`: a file removed
from a draft is chosen again in a moment, and focus inside a dialog
would miss the hand-off above.

## Accessibility

- The card is a `group` named by its title and described by its
  description, as `form-section` is; the files are a list.
- Each remove and retry button is named by its label and the file's name:
  "Remove receipt.pdf".
- A status region, always mounted, says when an upload finishes or
  fails: the file's name, then `uploadedLabel` or `failedLabel`, one
  line per file. Uploads that end close together are said together; the
  region is cleared first, so the same words again are read again.

## Built from

`card` for the frame, `file-upload` for the drop zone, its "Choose
files" button and the list of files, `progress` for uploads, `button`
for the actions, `icon` (`check`, `error`, `close`). Attributes go to
the root.

## Usage

```vue
<FileUploadPanel
  title="Receipts"
  description="PDF or image, up to 10 MB each."
  accept=".pdf,image/*"
  :max-size="10_000_000"
  :files="[
    { id: 'f1', name: 'taxi-march-3.pdf', size: '84 KB' },
    { id: 'f2', name: 'hotel-folio.pdf', size: '1.2 MB', status: 'uploading', progress: 40 },
  ]"
/>
```

## Do

Upload what the panel selects, keep `files` current from the upload's
progress, and say why a file was rejected. Keep the screen's one primary
button for the form: "Choose files" is `outline`.

```vue
<Alert v-if="rejected.length" variant="danger">
  <AlertTitle>Some files weren't added</AlertTitle>
</Alert>
<FileUploadPanel
  title="Receipts"
  accept=".pdf,image/*"
  :max-size="10_000_000"
  :files="receipts"
  @select="upload"
  @reject="rejected = $event"
  @remove="cancel"
  @retry="uploadAgain"
/>
```

## Do not

Don't hide a failed file: keep it in `files` with its `error` until the
person retries or removes it.
