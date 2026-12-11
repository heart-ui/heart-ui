---
acceptedLayouts: ["detail-page"]
mustInclude:
  - {"role": "heading", "name": "Ada Lovelace"}
  - {"role": "link", "name": "ada@example.com"}
  - {"role": "heading", "name": "Contact"}
  - {"role": "heading", "name": "Recent activity"}
  - {"role": "link", "name": "Back to people"}
---

# User profile

## User

A colleague looking someone up in the company directory.

## Primary task

See who someone is, how to reach them, and what they've been doing.

## Data

A person: name, title, team, email, phone, location, photo. Recent activity: time and what they did. 30 events.

## Required elements

- The person's name as the page heading, "Ada Lovelace", with their title and team.
- A link "Back to people" to the directory.
- Contact details under the heading "Contact", the email as the link "ada@example.com".
- Activity under the heading "Recent activity", newest first.

## States

- Empty: No activity yet: say so in the activity section.
- Loading: Placeholders while the profile loads.
- Error: The profile couldn't load: say so and offer to try again.
- Long content: A long title and 30 events stay readable; the page works on a phone.
