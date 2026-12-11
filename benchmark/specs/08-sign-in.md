---
acceptedLayouts: ["auth"]
mustInclude:
  - {"role": "heading", "name": "Sign in"}
  - {"role": "textbox", "name": "Email"}
  - {"role": "button", "name": "Sign in"}
  - {"role": "link", "name": "Forgot password?"}
---

# Sign in

## User

A returning user of a project management app.

## Primary task

Sign in with email and password.

## Data

Email and password. The product's name and logo.

## Required elements

- The page heading "Sign in".
- A text field labeled "Email" and a password field labeled "Password".
- The primary action, the button "Sign in".
- A link "Forgot password?" and a link to create an account.

## States

- Empty: Empty fields on submit: say which field needs what.
- Loading: While signing in, the button shows it is busy.
- Error: Wrong email or password: say so above the fields without saying which one.
- Long content: A long email address fits; the page works at 375 px with the keyboard open.
