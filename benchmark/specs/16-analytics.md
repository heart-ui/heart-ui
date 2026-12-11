---
acceptedLayouts: ["dashboard", "list-filters"]
mustInclude:
  - {"role": "heading", "name": "Analytics"}
  - {"role": "button", "name": "Date range"}
  - {"role": "table", "name": "Top pages"}
  - {"role": "button", "name": "Export"}
---

# Analytics

## User

A marketer checking how the website performs.

## Primary task

Pick a period and see which pages get the most traffic.

## Data

Visits, unique visitors and bounce rate for the period; top pages: path, views, average time, exits (50 rows).

## Required elements

- The page heading "Analytics".
- One primary action, the button "Export".
- A "Date range" button that opens a calendar and shows the chosen period.
- The three measures for the period.
- A table captioned "Top pages".

## States

- Empty: A period with no traffic: say there is no data for it.
- Loading: Placeholders while data loads.
- Error: Data couldn't load: say so and offer to try again.
- Long content: Long page paths truncate with the full path available.
