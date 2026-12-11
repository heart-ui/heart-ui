---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Invoices"}
  - {"role": "button", "name": "Date range"}
  - {"role": "combobox", "name": "Status"}
  - {"role": "table", "name": "Invoices"}
  - {"role": "button", "name": "Export CSV"}
  - {"role": "button", "name": "New invoice"}
---

# Invoices

## User

A finance assistant reconciling invoices each month.

## Primary task

Find invoices in a date range and export them.

## Data

Invoices: number, customer, issue date, due date, amount, status (`draft`, `sent`, `paid`, `overdue`). 600 invoices; 50 per page.

## Required elements

- The page heading "Invoices".
- One primary action, the button "New invoice".
- A "Date range" button that opens a calendar and shows the chosen range.
- A "Status" drop-down.
- A table captioned "Invoices" with amounts aligned for comparison.
- The button "Export CSV" exports the invoices that match the filters.

## States

- Empty: No invoices in the range: say so and offer to widen it.
- Loading: Placeholder rows while invoices load.
- Error: Invoices couldn't load, or the export failed: say so and offer to try again.
- Long content: Customer names of 80 characters and nine-digit amounts fit.
