# File upload panel: keep focus when the page re-sorts the files

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

The todo from P2-41's review (r3 CR3-1, low, unconfirmed then): when a page re-sorts `files` and the focused row's node moves, Chromium drops focus though the button stays mounted, and keyboard users land on the page body.

**Proof:** `registry/blocks/file-upload-panel/FileUploadPanel.test.ts` › "keeps focus on a remove button when the page re-sorts the files" focuses each file's remove button in turn and re-sorts the list five ways; on the old code focus is lost in 6 of the 15 cases (for example the first file moved to the end).

**Root cause:** Vue moves a keyed row with `insertBefore`, and Chromium blurs a focused element that is moved. The panel's focus hand-off acts only when the focused button is gone (`isConnected` false), so a button still mounted but blurred is left alone.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| After the rows update, a focused button that is still connected gets focus back when the document's focus fell to the body or to nothing | Refocusing whenever the button isn't the active element | Focus the page or the user moved on purpose must stay where it went; only a drop to the body is the move's doing |

## Acceptance criteria

- **AC-001** A remove button that had focus keeps it after the page re-sorts the files, whatever the order.
- **AC-002** The same holds when the panel is mounted inside a shadow root.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › keeps focus on a remove button when the page re-sorts the files | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts file-upload-panel -t "re-sorts"` |
| AC-002 | registry/blocks/file-upload-panel/FileUploadPanel.test.ts › keeps focus on a remove button the re-sort moves inside a shadow root | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts file-upload-panel -t "shadow root"` |

## Must never break

- Focus the page or user put elsewhere stays there ("moves no focus when a file goes while focus is elsewhere").
- The existing hand-off when a remove or retry button goes away.

## Out of scope

- Checking other browsers: the browser tests run in Chromium only; the fix is the same wherever focus drops.

## Review

- Security (`sdlc:code-reviewer`, fired by the changeset): **PASS**. The changeset publishes no new files, dependencies or secrets; no file data reaches HTML, a selector, a path or a shell; focus goes back only when it was in the panel and fell to the body in the same update.
- S-2 (low, test gap): no test mounted the panel in a shadow root, where the new check reads the document's focus. Added AC-002's test, which fails without the fix.
- S-1 (low, unconfirmed, ticket): a page that re-sorts and deliberately calls `blur()` in the same tick gets focus put back; the Decision accepts it.
