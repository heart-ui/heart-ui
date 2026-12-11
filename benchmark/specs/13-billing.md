---
acceptedLayouts: ["settings"]
mustInclude:
  - {"role": "heading", "name": "Billing"}
  - {"role": "heading", "name": "Plan"}
  - {"role": "heading", "name": "Payment method"}
  - {"role": "button", "name": "Choose Pro"}
  - {"role": "button", "name": "Update card"}
---

# Billing settings

## User

The owner of a small team paying for the product.

## Primary task

Compare plans, switch plan, and keep the payment card current.

## Data

Plans: Free, Pro and Business, each with price and three to five features; the current plan is Free. Card: brand, last four digits, expiry. Invoices: last 12.

## Required elements

- The page heading "Billing".
- Both sections on this one page: the heading "Plan" and the heading "Payment method".
- The three plans as cards side by side; the current plan marked; the button "Choose Pro" and a button to choose Business on the others.
- The card on file and the button "Update card".
- Past invoices listed below.

## States

- Empty: No card on file: say so and offer to add one.
- Loading: Placeholders while billing loads.
- Error: A plan change or card update that failed: say why in its section.
- Long content: Plans with five features each stay aligned; the cards stack on a phone.
