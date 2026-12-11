---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Team members"}
  - {"role": "searchbox", "name": "Search members"}
  - {"role": "table", "name": "Team members"}
  - {"role": "button", "name": "Invite member"}
---

# Team members

## User

An admin managing who's on their team and what they can do.

## Primary task

Invite new members and change existing members' roles.

## Data

Members: name, email, role (`owner`, `admin`, `member`, `viewer`), last active. 45 members.

## Required elements

- The page heading "Team members".
- One primary action, the button "Invite member", which opens a dialog asking for an email and a role.
- A search field labeled "Search members".
- A table captioned "Team members".
- Each member's role can be changed in place, without leaving the table.
- The owner's role cannot be changed.

## States

- Empty: Only the admin on the team: say so and offer to invite someone.
- Loading: Placeholder rows while members load.
- Error: Members couldn't load, or a role change failed: say so where it happened.
- Long content: Long names and emails truncate with the full text available.
