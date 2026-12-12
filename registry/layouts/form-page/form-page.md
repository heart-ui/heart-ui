# Form page

A screen to create or edit one record: a header, the form in one narrow
column, then its actions. `steps` turns it into a wizard.

## Use when

Users create or edit one record with more than about eight fields, or one
that needs its own URL. Pass `steps` when the form is longer than about
twelve fields and splits into steps users take in order.

## Avoid when

A quick edit that keeps the list in view: use a `drawer`. Independent
options grouped by topic: use `settings`. Signing in: use `auth`.

## Regions

| Region | Belongs here |
| --- | --- |
| `header` | One `page-header`: the title and an optional description; the form's primary action goes in the footer |
| `default` | The form's fields, one column, grouped under `form-section`s |
| `footer` | The form's actions, the primary one last in reading order; a `wizard-footer` in a wizard |

## Props

```ts
interface FormPageProps {
  /** The wizard's step titles, in order; without them the page is one form. */
  steps?: string[]
  /** The current step, from 1. */
  step?: number
  /** Names the list of steps for screen readers. */
  stepsLabel?: string
  /** The record is loading: sets aria-busy on the default region. */
  loading?: boolean
  class?: ClassValue
}
```

`stepsLabel` defaults to `Steps`. A `step` outside the list marks the
nearest end, and `NaN` the first step; the layout never changes `step`
itself.

## Data

The layout takes no data. Wrap it in `Form`, which owns the state, the
schema and the submit, so the footer's submit button belongs to the form.

## Steps

With `steps`, an ordered list sits between the header and the form: one bar
and title per step, the current one marked `aria-current="step"`. It shows
progress only, with no links: the page moves between steps from its
footer, after the step validates. Validate only the steps up to the
current one (a step's `validate` function, or a schema per step), and make
every step's primary button a submit button, so Enter and Next both move on
and the last step saves.

## States

- `loading`: skeletons shaped like the fields (a label, then a control),
  and `loading` set so the region is `aria-busy`.
- `error`: an `alert` saying the record couldn't load, with a Retry button,
  in place of the fields.
- `long`: long values wrap inside the column; the page scrolls.

A create form has no empty state: its blank fields are its normal view.

## Responsive

One column at every width, capped at `content-narrow` and aligned to the
start. The header, steps, form and footer sit `section-gap` apart. At
375 px step titles wrap under their bars.

## Keyboard

When `step` changes after Next or Back in the footer, or when the focused
field went away with the old step (Enter in a text field), focus moves to
the current step in the list, so a screen reader names the new step; Tab
goes on into its fields. Focus in a field that stays, or outside the
layout, as when a URL or a loaded draft sets the step, is left where it is.

## Built from

Layout containers only: the regions take blocks or components. It renders
no `form`; put it inside a `Form`. Inside `app-shell`'s `default` slot it
renders no landmark, since the shell's `main` is the page's. On its own, as
a screen without the shell, its root is the page's `main`: leave the `Form`
around it unnamed there (no `aria-label`), since a named form is a landmark
and a `main` can't sit inside one. Update `app-shell` to 0.2.0 or later
with it, or an older shell and the layout each render a `main`.

## Usage

```vue
<Form :state="customer" :validate="check" @submit="next">
  <FormPage :steps="['Contact', 'Company', 'Review']" :step="step">
    <template #header>
      <h1 class="text-2xl font-semibold">New customer</h1>
    </template>
    <FormField name="name">
      <FormLabel required>Name</FormLabel>
      <Input v-model="customer.name" autocomplete="name" />
      <FormMessage />
    </FormField>
    <template #footer>
      <div class="flex justify-end gap-gap-md">
        <Button v-if="step > 1" variant="outline" @click="step -= 1">Back</Button>
        <Button type="submit" variant="primary">Next</Button>
      </div>
    </template>
  </FormPage>
</Form>
```

## Do

```vue
<!-- One Form around the page, so the footer's button submits it. -->
<Form :state="customer" :schema="schema" @submit="save">
  <FormPage>
    <template #header>
      <h1 class="text-2xl font-semibold">Edit customer</h1>
    </template>
    <FormField name="email">
      <FormLabel required>Email</FormLabel>
      <Input v-model="customer.email" type="email" />
      <FormMessage />
    </FormField>
    <template #footer>
      <Button type="submit" variant="primary">Save customer</Button>
    </template>
  </FormPage>
</Form>
```

## Do not

```vue
<!-- The Form ends before the footer, so its button submits nothing. -->
<FormPage>
  <Form :state="customer" :schema="schema" @submit="save">
    <FormField name="email">
      <Input v-model="customer.email" type="email" />
    </FormField>
  </Form>
  <template #footer>
    <Button type="submit" variant="primary">Save customer</Button>
  </template>
</FormPage>
```
