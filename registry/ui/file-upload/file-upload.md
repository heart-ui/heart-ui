# File Upload

A drop zone with a button that opens the system's file picker, and a
list of the files chosen. People drag files onto the zone or choose
them; files outside `accept`, larger than `maxSize`, or past the first
when `multiple` is off are rejected, each with its reason. Use it
wherever a form takes files; `file-upload-panel` wraps it in a card with
each file's upload status.

## Usage

```vue
<FileUpload accept=".pdf,image/*" :max-size="10_000_000" multiple />
<FileUploadList>
  <FileUploadItem name="taxi-march-3.pdf" size="84 KB" />
  <FileUploadItem name="hotel-folio.pdf" size="1.2 MB" />
</FileUploadList>
```

The component uploads and keeps nothing: the page listens to `select`,
sends each file, and lists the files it keeps with `FileUploadList` and
`FileUploadItem`.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `FileUpload` | `accept` | `string` | none | Types the picker offers and the zone takes, as the input's `accept`: `".pdf,image/*"` |
| `FileUpload` | `multiple` | `boolean` | `false` | More than one file per choice or drop |
| `FileUpload` | `maxSize` | `number` | none | The largest file taken, in bytes |
| `FileUpload` | `disabled` | `boolean` | `false` | The button can't be pressed and a drop is ignored |
| `FileUpload` | `invalid` | `boolean` | `false` | The files don't meet the form's rule: a `danger` edge and `aria-invalid` on the button |
| `FileUpload` | `chooseLabel` | `string` | `'Choose files'` | The button's text |
| `FileUpload` | `dropLabel` | `string` | `'Drop files here, or'` | The line before the button |
| `FileUploadItem` | `name` | `string` | none | Required. The file's name |
| `FileUploadItem` | `size` | `string` | none | The size, as shown: `"2.4 MB"` |

Every part takes `class`, merged last; other attributes go to the
part's root.

`accept` and `maxSize` are checked in the browser, against the file's
name and the type the person's system reports, so they spare people a
wasted upload and nothing more: the server checks each file again. As
browsers do, only extensions (`.pdf`), the wildcards `audio/*`, `video/*`
and `image/*`, and types without parameters (`text/csv`) count; other
tokens are ignored, and `*/*` takes any file. A file whose system reports
no type passes only an extension token. A `maxSize` that isn't a number
rejects every file. A dropped folder is rejected with `'type'`: it
isn't a file.

Inside `form`'s `FormField`, the field's label names the button, before
its own text ("Receipts Choose files"), its description and message
describe it, and its error marks it invalid. A drop fires `change` on the
zone, as a choice does on the input, so the field validates again.

## Slots

| Part | Slot | Props | Content |
| --- | --- | --- | --- |
| `FileUpload` | `default` | `open`, `disabled`, `invalid` | Replaces the line and the button; call `open()` to show the picker, and bind `disabled` and `invalid` on your own button |
| `FileUploadList` | `default` | none | The `FileUploadItem`s, in order |
| `FileUploadItem` | `details` | none | After the size on the second line, such as a status |
| `FileUploadItem` | `actions` | `nameId` | Buttons at the row's end; `nameId` is the name's `id`, to name each button with the file |
| `FileUploadItem` | `default` | `nameId` | Under the row, its full width, such as a progress bar or an error |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `FileUpload` | `select` | `File[]` | Files chosen or dropped that fit, in their order |
| `FileUpload` | `reject` | `FileUploadRejection[]` | Files chosen or dropped that don't: `{ file, reason }`, `reason` being `'type'` (not in `accept`), `'size'` (larger than `maxSize`) or `'count'` (past the first file that fits, when `multiple` is off) |

One choice or drop emits `select`, `reject`, or both, each once.

## Tokens

None of their own. The zone has a dashed `border-control` edge, `md`
radius, `muted-foreground` text and `gap-lg` padding; while files are
dragged over it, its edge turns `primary` on a `primary-subtle` fill.
Invalid, its edge is `danger`, until files are dragged over it. The button is an `outline` `button`;
disabled, the button shows it and the line stays as it is. The list separates its items by `border`; an
item's name is `font-medium` `foreground` and its second line
`muted-foreground`, `xs`.

## States

empty zone; files dragged over it; disabled; invalid; a list of files, with
details, actions and content under the row; long names wrapping; at
375 px.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves to the button, then to each item's actions |
| `Enter`, `Space` | On the button, opens the file picker |

Choosing the same file again emits it again.

## Accessibility

- The zone isn't a control: the button is, so keyboard and screen-reader
  users choose files, and drag and drop is an extra for pointers.
- The file input is hidden from the page and from the tab order; the
  button opens it. A drop on a disabled zone is caught and ignored, so
  the browser never leaves the page to open the file.
- The list is a `ul`; name each item's buttons with the file, through
  `nameId`: "Remove taxi.pdf".
- Meaning isn't shown by colour alone: the dragged-over zone changes its
  fill as well as its edge.

## Do

```vue
<!-- Say why a file wasn't taken. -->
<Alert v-if="rejected.length" variant="danger">
  <AlertTitle>Some files weren't added</AlertTitle>
</Alert>
<FileUpload accept=".pdf" multiple @select="upload" @reject="rejected = $event" />
```

## Do not

```vue
<!-- The zone has its own button: one more opens the same picker twice over. -->
<FileUpload>
  <template #default="{ open }">
    <Button @click="open">Choose files</Button>
    <Button @click="open">Browse</Button>
  </template>
</FileUpload>
```
