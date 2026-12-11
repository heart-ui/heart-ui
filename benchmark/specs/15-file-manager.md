---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Files"}
  - {"role": "searchbox", "name": "Search files"}
  - {"role": "button", "name": "Upload files"}
  - {"role": "table", "name": "Files"}
---

# File manager

## User

A designer sharing files with their team.

## Primary task

Upload files and find them again.

## Data

Files: name, type, size, owner, modified. Uploads in progress: name and percent.

## Required elements

- The page heading "Files".
- One primary action, the button "Upload files", which accepts several files by picking or dropping and shows each upload's progress.
- A search field labeled "Search files".
- A table captioned "Files".

## States

- Empty: No files yet: say so and offer to upload, the first time someone visits.
- Loading: Placeholder rows while files load.
- Error: An upload that failed: say so beside that file with a way to retry.
- Long content: File names of 100 characters truncate with the full name available.
