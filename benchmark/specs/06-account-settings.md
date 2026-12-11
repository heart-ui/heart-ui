---
acceptedLayouts: ["settings"]
mustInclude:
  - {"role": "heading", "name": "Account settings"}
  - {"role": "heading", "name": "Profile"}
  - {"role": "heading", "name": "Password"}
  - {"role": "heading", "name": "Notifications"}
  - {"role": "textbox", "name": "Display name"}
  - {"role": "switch", "name": "Email me about mentions"}
  - {"role": "button", "name": "Save profile"}
---

# Account settings

## User

A signed-in user changing their own account.

## Primary task

Update their profile, change their password, and choose which notifications they get.

## Data

Profile: display name, email, avatar. Password: current, new, confirm. Notifications: email on mentions, email on assignments, weekly summary.

## Required elements

- The page heading "Account settings".
- All three sections on this one page, each saved on its own: the heading "Profile", the heading "Password", and the heading "Notifications".
- In Profile, a text field labeled "Display name" and the button "Save profile".
- In Password, three password fields and a button to change it.
- In Notifications, one switch per notification, including the switch "Email me about mentions".

## States

- Empty: A new account with no avatar: show initials in its place.
- Loading: Placeholders while the settings load.
- Error: A section that couldn't save: say why in that section and keep what was typed.
- Long content: A 64-character display name and a long email fit.
