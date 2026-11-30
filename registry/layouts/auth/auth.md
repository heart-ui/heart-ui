# Auth

A signed-out screen to sign in, sign up or reset a password: the brand,
one narrow centered column for the form, then its links.

## Use when

Signed-out screens with one short form: sign in, sign up, reset a
password, accept an invitation.

## Avoid when

Any signed-in screen: use `app-shell`. Creating or editing a record: use
`form-page`. Account settings: use `settings`.

## Regions

| Region | Belongs here |
| --- | --- |
| `brand` | The product's name or logo, linking home |
| `default` | One card with the form, such as a `sign-in-card`; the page's `main` |
| `footer` | Links to the other auth screens and to the legal pages |

## Data

The layout takes no data. The form in `default` owns its state and its
submit; wrap the fields in `Form`.

## States

- `error`: the sign-in was rejected; an `alert` above the fields says
  why and what to do, and the fields keep what was typed.
- `long`: a long workspace name and email wrap inside the column.

A sign-in form has no empty state, since its blank fields are its normal
view, and no loading state, since it loads nothing: submitting shows on
its primary button.

## Responsive

One column at every width, capped at `max-w-sm` and centered across the
page, with `page-px` on each side below that. The brand, form and footer
sit `section-gap` apart. The column is centered down the page when it
fits; when it is taller than the screen it starts at the top and the page
scrolls.

## Built from

Layout containers only: the regions take blocks or components. It is the
whole screen and renders its landmarks: `brand` is a `header`, `default`
the page's `main` and `footer` a `footer`. Don't put it in `app-shell`.
`brand` and `footer` render nothing when empty; `main` always renders.

## Usage

```vue
<Auth>
  <template #brand>
    <a href="/" class="mx-auto flex min-h-control-md w-fit items-center text-xl font-semibold">
      Acme
    </a>
  </template>
  <Card>
    <CardHeader>
      <CardTitle as="h1">Sign in</CardTitle>
    </CardHeader>
    <CardContent>
      <Form :state="credentials" :validate="check" @submit="signIn">
        <FormField name="email">
          <FormLabel required>Email</FormLabel>
          <Input v-model="credentials.email" type="email" autocomplete="email" />
          <FormMessage />
        </FormField>
        <Button type="submit" variant="primary" class="w-full">Sign in</Button>
      </Form>
    </CardContent>
  </Card>
  <template #footer>
    <p class="text-center text-sm">
      No account?
      <a href="/sign-up" class="inline-flex min-h-control-md items-center underline md:min-h-0">
        Create one
      </a>
    </p>
  </template>
</Auth>
```

## Do

Give the card's title the page's one `h1`, and use `autocomplete` on
every field so password managers fill them.

```vue
<Auth>
  <Card>
    <CardHeader>
      <CardTitle as="h1">Reset your password</CardTitle>
    </CardHeader>
    <CardContent>
      <Form :state="account" :validate="check" @submit="sendLink">
        <FormField name="email">
          <FormLabel required>Email</FormLabel>
          <Input v-model="account.email" type="email" autocomplete="email" />
          <FormMessage />
        </FormField>
        <Button type="submit" variant="primary" class="w-full">Send reset link</Button>
      </Form>
    </CardContent>
  </Card>
</Auth>
```

## Don't

Don't wrap a signed-out screen in `app-shell`: its navigation leads to
screens the user can't open yet, and the page would get two `main`s.

```vue
<AppShell>
  <Auth>
    <Card>…</Card>
  </Auth>
</AppShell>
```
