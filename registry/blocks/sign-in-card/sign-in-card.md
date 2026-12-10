# Sign-in card

The card on a sign-in screen: the page's heading, Email and Password
fields that check themselves, and a Sign in button that waits for the
page's handler and shows why a sign-in was refused.

## Use when

A signed-out screen where people sign in with an email and password, in
the `default` region of `auth`.

## Avoid when

Signing up or resetting a password: a card with that form, as `auth`'s
examples show. Single sign-on only: a card with its buttons. Any
signed-in screen: `settings` or `form-page`.

## Data

```ts
interface SignInCardProps {
  /** Signs the person in; awaited. Bind it as `@submit`. */
  onSubmit?: (credentials: { email: string; password: string }) => unknown
  /** A message shown above the fields; a changed value shows again. */
  error?: string
  /** Default 1: the page's heading in `auth`. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /** Default "Sign in". The title, which also names the form. */
  headingLabel?: string
  description?: string
  emailLabel?: string // default 'Email'
  passwordLabel?: string // default 'Password'
  submitLabel?: string // default 'Sign in'
  emailInvalidLabel?: string // default 'Enter a full email address, like name@example.com.'
  passwordRequiredLabel?: string // default 'Enter your password.'
  submitErrorLabel?: string // default "Couldn't sign in. Try again."
}
// v-model:email: prefill from an invitation; optional. The password has no v-model.
// Slot forgotPassword: a link to reset the password, beside the Password label.
```

## States

- `error`: a refused sign-in. The handler returned a message, or the page
  passed `error`. It shows in a `danger` alert above the fields, and both
  fields keep what was typed.
- `long`: a long heading, description, email and message wrap inside the
  card.

The handler is awaited. While it runs, the button shows its loading
state and another submit is ignored. A non-empty string it returns shows
in the alert. When it rejects or throws, `submitErrorLabel` shows instead
of the error, whose text may hold internals. Any other result shows
nothing, so a handler can return what its request resolved to. The next
submit clears the message.

Report a refusal by returning its message from the handler. A page that
sets `error` instead shows a changed value at any time, but must clear
`error` as each submit starts, or the same message set twice won't show
again.

A sign-in card has no empty or loading state: its blank fields are its
normal view, and it loads nothing.

## Responsive

The card fills `auth`'s column at every width. The fields and the
full-width button are `control-md` tall, and nothing scrolls sideways.
The forgot-password link wraps below the Password label when they don't
fit on one line.

## Accessibility

- The title is a heading at `headingLevel`, 1 by default, since in `auth`
  it is the page's heading. It names the form.
- Each field is named by its visible label and marked required. Its
  message sits under it, and a submit with errors moves focus to the
  first invalid field, as `form` does.
- The Email field autocompletes as `username` and the Password field as
  `current-password`, so password managers fill both.
- The alert is `danger`, so screen readers announce a refused sign-in.

## Security

- The password lives only in the block. No event, attribute or message
  carries it; only the handler's payload does.
- Messages show as text, never as HTML.
- The block checks only that the email is a full address and that the
  password isn't empty. The server decides everything else: give the same
  message whether the email or the password was wrong.
- A lockout or rate-limit message reads the same whether or not the
  account exists, such as "Too many tries. Wait a few minutes or reset
  your password.", and the server takes as long on both paths.
- Pass `error` a message your app chooses, for example from a code in the
  URL, never text taken from the URL itself: anyone can write a link.

## Built from

`card`, `form`, `input`, `button` and `alert`. Attributes and `class` go
to the card, whose `data-slot` is `sign-in-card`.

## Usage

```vue
<Auth>
  <SignInCard v-model:email="email" @submit="signIn" />
</Auth>
```

## Do

Return one message for a wrong email or a wrong password, such as
"That email and password don't match.", so the card doesn't tell anyone
which addresses have an account.

```vue
<SignInCard description="Sign in to Acme with your work email." @submit="signIn">
  <template #forgotPassword>
    <a href="/reset-password" class="text-sm underline underline-offset-4">Forgot password?</a>
  </template>
</SignInCard>
```

## Do not

```vue
<!-- This handler returns error.message from its catch, so the server's own text shows and can
     leak how it works. Let the handler reject: the card shows its fixed line. -->
<SignInCard @submit="signInShowingErrors" />
```
