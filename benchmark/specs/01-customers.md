---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Customers"}
  - {"role": "searchbox", "name": "Search customers"}
  - {"role": "combobox", "name": "Status"}
  - {"role": "table", "name": "Customers"}
  - {"role": "checkbox", "name": "Select all customers"}
  - {"role": "button", "name": "Add customer"}
---

# Customer list

## User

An account manager at a B2B software company who looks after a few hundred customer accounts.

## Primary task

Find customers by name or status and remove the ones that churned, several at once.

## Data

Customers: name, company, email, status (`active`, `trial`, `churned`), plan, and date added. 240 rows; 25 per page.

## Required elements

- The page heading "Customers".
- One primary action, the button "Add customer".
- A search field labeled "Search customers" that filters by name, company and email.
- A "Status" drop-down with All, Active, Trial and Churned.
- A table captioned "Customers", one row per customer, each with a checkbox.
- A header checkbox labeled "Select all customers".
- While rows are selected, the count of selected rows and a way to delete them all at once, which asks for confirmation first.
- Pagination below the table.

## States

- Empty: A first-time account with no customers: say so and offer "Add customer".
- Loading: Rows shown as placeholders while the list loads, with the page busy.
- Error: The list couldn't load: say so and offer to try again.
- Long content: Long company names and emails wrap or truncate without breaking the columns; 240 rows page cleanly.
