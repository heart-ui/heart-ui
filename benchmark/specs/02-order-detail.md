---
acceptedLayouts: ["detail-page"]
mustInclude:
  - {"role": "heading", "name": "Order #10482"}
  - {"role": "link", "name": "Back to orders"}
  - {"role": "table", "name": "Line items"}
  - {"role": "heading", "name": "Timeline"}
  - {"role": "button", "name": "Mark as shipped"}
---

# Order detail

## User

A warehouse lead who checks orders before they ship.

## Primary task

Check one order, its items and its history, then mark it shipped.

## Data

Order #10482: customer, shipping address, status, total. Line items: product, SKU, quantity, unit price, line total (3 to 40 items). Timeline events: time, actor, what happened (placed, paid, packed).

## Required elements

- The page heading "Order #10482".
- A link "Back to orders".
- The order's summary: customer, address, status and total.
- A table captioned "Line items".
- A section under the heading "Timeline" listing events, newest first.
- One primary action, the button "Mark as shipped".

## States

- Empty: An order with no timeline events yet: say so in the timeline.
- Loading: Placeholders for the summary, items and timeline while the order loads.
- Error: The order couldn't load: say so and offer to try again.
- Long content: An order with 40 line items and long product names stays readable.
