---
acceptedLayouts: ["list-filters", "list-detail"]
mustInclude:
  - {"role": "heading", "name": "Support tickets"}
  - {"role": "searchbox", "name": "Search tickets"}
  - {"role": "combobox", "name": "Assignee"}
  - {"role": "button", "name": "New ticket"}
---

# Support ticket queue

## User

A support lead triaging the team queue.

## Primary task

Work through open tickets and reassign them quickly without leaving the queue.

## Data

Tickets: number, subject, requester, priority, assignee, updated. 150 open tickets.

## Required elements

- The page heading "Support tickets".
- One primary action, the button "New ticket".
- A search field labeled "Search tickets".
- An "Assignee" drop-down to filter the queue.
- Each ticket can be edited without leaving the queue: a panel slides in from the side to change its assignee and priority, then closes.

## States

- Empty: An empty queue: say everything is handled.
- Loading: Placeholders while tickets load.
- Error: Tickets couldn't load, or a change failed: say so where it happened.
- Long content: Subjects of 120 characters and 150 tickets stay readable.
