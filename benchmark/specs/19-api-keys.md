---
acceptedLayouts: ["settings", "list-filters"]
mustInclude:
  - {"role": "heading", "name": "API keys"}
  - {"role": "button", "name": "Create key"}
  - {"role": "table", "name": "API keys"}
  - {"role": "link", "name": "API documentation"}
---

# API keys

## User

A developer connecting another service to the product.

## Primary task

Create a key, copy it once, and revoke keys that are no longer used.

## Data

Keys: name, prefix (first 8 characters), created, last used, scopes. 6 keys.

## Required elements

- The page heading "API keys".
- One primary action, the button "Create key".
- A link "API documentation" explaining what keys can do.
- A table captioned "API keys"; each key can be revoked from its row, after confirmation.
- Creating a key shows the full key once, with a way to copy it and a warning that it won't be shown again.

## States

- Empty: No keys yet: say what keys are for and offer "Create key".
- Loading: Placeholder rows while keys load.
- Error: Keys couldn't load, or revoking failed: say so where it happened.
- Long content: Long key names truncate; the full key wraps rather than overflowing.
