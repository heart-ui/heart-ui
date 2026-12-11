---
acceptedLayouts: ["form-page"]
mustInclude:
  - {"role": "heading", "name": "Set up your workspace"}
  - {"role": "list", "name": "Setup steps"}
  - {"role": "textbox", "name": "Workspace name"}
  - {"role": "button", "name": "Next"}
---

# Workspace onboarding

## User

Someone who just signed up and is setting up their team workspace.

## Primary task

Get through four short steps and land in a working workspace.

## Data

Four steps: workspace (name, URL), team (invite emails), preferences (time zone, language), and review. The person is on step 1 of 4.

## Required elements

- The page heading "Set up your workspace".
- A list labeled "Setup steps" showing the four steps and which one is current.
- On step 1, a text field labeled "Workspace name" and a field for the URL.
- The button "Next" to move on; a way back from step 2 onward; the last step finishes the setup.

## States

- Empty: Step 2 with no invites yet: say inviting can wait.
- Loading: While a step saves, its "Next" shows it is busy.
- Error: A step that couldn't save: say why and keep what was typed.
- Long content: A 60-character workspace name and a long list of invite emails stay readable.
