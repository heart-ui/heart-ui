---
acceptedLayouts: ["list-filters", "list-detail"]
mustInclude:
  - {"role": "heading", "name": "Notifications"}
  - {"role": "tab", "name": "Unread"}
  - {"role": "tab", "name": "Read"}
  - {"role": "list", "name": "Notifications"}
  - {"role": "button", "name": "Mark all as read"}
---

# Notification center

## User

A user catching up after a few days away.

## Primary task

Go through unread notifications and clear them.

## Data

Notifications: who, what happened, where, when, read or unread. 35 unread, 200 read.

## Required elements

- The page heading "Notifications".
- One primary action, the button "Mark all as read".
- The tab "Unread", with the unread count after its name.
- The tab "Read".
- A list labeled "Notifications"; each item links to what it is about.

## States

- Empty: No unread notifications: say the person is all caught up.
- Loading: Placeholders while notifications load.
- Error: Notifications couldn't load: say so and offer to try again.
- Long content: Long notification text wraps; 200 read items page or load more.
