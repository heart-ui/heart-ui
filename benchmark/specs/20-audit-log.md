---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Audit log"}
  - {"role": "searchbox", "name": "Search events"}
  - {"role": "combobox", "name": "Event type"}
  - {"role": "button", "name": "Date range"}
  - {"role": "table", "name": "Audit log"}
  - {"role": "button", "name": "Export"}
---

# Audit log

## User

A security admin reviewing what happened in their organization.

## Primary task

Find who did what and when, across months of events.

## Data

Events: time, actor, action, target, IP address, details (sometimes several lines). 10,000 events; 50 per page.

## Required elements

- The page heading "Audit log".
- One primary action, the button "Export".
- A search field labeled "Search events".
- An "Event type" drop-down and an actor filter.
- A "Date range" button that opens a calendar and shows the chosen range.
- A table captioned "Audit log", newest first.
- Pagination below the table.

## States

- Empty: No events match the filters: say so and offer to clear them.
- Loading: Placeholder rows while events load.
- Error: Events couldn't load: say so and offer to try again.
- Long content: Details of several lines and long targets stay readable without widening the table past the screen.
