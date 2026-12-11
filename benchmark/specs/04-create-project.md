---
acceptedLayouts: ["form-page"]
mustInclude:
  - {"role": "heading", "name": "New project"}
  - {"role": "textbox", "name": "Project name"}
  - {"role": "textbox", "name": "Description"}
  - {"role": "combobox", "name": "Owner"}
  - {"role": "checkbox", "name": "Private project"}
  - {"role": "button", "name": "Create project"}
  - {"role": "button", "name": "Cancel"}
---

# Create a project

## User

A team lead setting up a new project for their team.

## Primary task

Fill in a new project and create it.

## Data

Eight fields: project name (required), key (required, 2 to 6 capitals), description, owner (one of the team's members), start date, due date, budget, and whether the project is private.

## Required elements

- The page heading "New project".
- A text field labeled "Project name", and fields for the key, start date, due date and budget.
- A longer text field labeled "Description".
- An "Owner" drop-down listing the team's members.
- A checkbox labeled "Private project".
- The fields in a sensible order, grouped where it helps.
- One primary action, the button "Create project", and beside it the button "Cancel".
- Errors shown beside the field they belong to, after the person tries to submit.

## States

- Empty: The owner choice has no team members yet: say so where the choice would be.
- Loading: While the project is being created, the button shows it is busy and is not pressed twice.
- Error: The project couldn't be created: say why above the fields and keep what was typed.
- Long content: A 2,000-character description and long member names fit without breaking the layout.
