---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Customers"}
  - {"role": "searchbox", "name": "Search customers"}
  - {"role": "button", "name": "Add customer"}
  - {"role": "table", "name": "Customers"}
---

# Customer list (self-test)

## User

The self-test: hand-built screens score against this spec, never an agent.

## Primary task

Find customers by name.

## Data

Customers: name, email, status. Three rows.

## Required elements

- The page heading "Customers".
- One primary action, the button "Add customer".
- A search field labeled "Search customers".
- A table captioned "Customers".

## States

- Empty: say there are no customers yet.
- Loading: placeholder rows.
- Error: say the list couldn't load.
- Long content: long names truncate.
