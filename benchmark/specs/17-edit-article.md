---
acceptedLayouts: ["form-page"]
mustInclude:
  - {"role": "heading", "name": "Edit article"}
  - {"role": "textbox", "name": "Title"}
  - {"role": "textbox", "name": "Body"}
  - {"role": "status", "name": "Save status"}
  - {"role": "button", "name": "Publish"}
  - {"role": "button", "name": "Delete article"}
---

# Edit an article

## User

A writer on a company blog.

## Primary task

Edit a draft article with work saved as they go, then publish it.

## Data

Article: title, summary, body (long text), tags, cover image. Autosave every few seconds.

## Required elements

- The page heading "Edit article".
- A text field labeled "Title", a field for the summary, and a long text field labeled "Body".
- A status message labeled "Save status" saying whether the article is saving or saved, announced politely.
- One primary action, the button "Publish".
- The destructive button "Delete article", set apart from it, which asks for confirmation.

## States

- Empty: A brand new article: empty fields with helpful hints.
- Loading: Placeholders while the article loads.
- Error: Autosave failed: say so in the save status and keep the text.
- Long content: A 10,000-word body scrolls inside the page; a 200-character title wraps.
