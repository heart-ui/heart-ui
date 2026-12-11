---
acceptedLayouts: ["list-detail"]
mustInclude:
  - {"role": "heading", "name": "Inbox"}
  - {"role": "searchbox", "name": "Search messages"}
  - {"role": "list", "name": "Messages"}
  - {"role": "heading", "name": "Quarterly report draft"}
  - {"role": "button", "name": "Reply"}
  - {"role": "button", "name": "Archive"}
---

# Inbox

## User

A project manager working through their messages.

## Primary task

Read messages one at a time beside the list, and reply or archive each.

## Data

Messages: sender, subject, preview, time, read or unread. 80 messages. The open one: "Quarterly report draft" from Grace Hopper, with its full text.

## Required elements

- The page heading "Inbox".
- A search field labeled "Search messages".
- A list labeled "Messages"; the open message is marked as current.
- The open message beside the list, under the heading of its subject, "Quarterly report draft".
- Actions on the open message: the button "Reply" and the button "Archive".
- On a phone, the list and the message take turns, with a way back to the list.

## States

- Empty: No messages: say the inbox is empty. No message open: say to pick one.
- Loading: Placeholders in the list while it loads.
- Error: The messages couldn't load: say so and offer to try again.
- Long content: Long subjects truncate in the list; a 5,000-word message scrolls in place.
