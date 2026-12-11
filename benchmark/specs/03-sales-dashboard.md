---
acceptedLayouts: ["dashboard"]
mustInclude:
  - {"role": "heading", "name": "Sales"}
  - {"role": "heading", "name": "Revenue by month"}
  - {"role": "heading", "name": "Orders by channel"}
  - {"role": "button", "name": "Export report"}
---

# Sales dashboard

## User

A sales director who checks performance every morning.

## Primary task

See at a glance how this month's sales compare with last month.

## Data

Four measures, each with this month's value and the change from last month: revenue, orders, average order value, new customers. Revenue by month for the last 12 months. Orders by channel (web, mobile, partner, phone).

## Required elements

- The page heading "Sales".
- One primary action, the button "Export report".
- The four measures, each with its label, value and change.
- A chart under the heading "Revenue by month".
- A chart under the heading "Orders by channel".

## States

- Empty: No sales yet this month: the measures show zero and the charts say there is no data yet.
- Loading: Placeholders for the measures and charts while they load.
- Error: Data that couldn't load: say so in place, with a way to try again.
- Long content: Large values (eight digits) and long channel names fit without overlap.
