# Profile summary

One person on a card: their picture or initials, their name, a line such
as their role, a few labelled fields, and actions such as Edit.

## Use when

A person's key facts on a record: a contact or a team member in the
`summary` region of `detail-page`, or a related person, such as an
account owner, in its `aside`.

## Avoid when

The signed-in person's account menu: `user-menu`. A record that isn't a
person: a card with a description list, or `stats-row` for figures.
Editing the fields: `form-section` or `inline-edit-row`.

## Data

```ts
interface ProfileSummaryPerson {
  name: string
  subtitle?: string // a role or a team
  avatarUrl?: string
  initials?: string // default: from the name's first and last words
}

interface ProfileSummaryField {
  id: string // unique among the fields
  label: string
  value: string
}

interface ProfileSummaryProps {
  person?: ProfileSummaryPerson // without one, no heading or avatar
  fields?: ProfileSummaryField[]
  loading?: boolean
  error?: boolean
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 // default 2
  emptyLabel?: string // default 'No details yet.'
  loadingLabel?: string // default 'Loading profile'
  errorLabel?: string // default "Profile couldn't load"
  retryLabel?: string // default 'Try again'
}
// Event retry: the person chose Try again.
// Slot actions: actions on the person, beside the name.
// Slot value ({ field }): a field's value in place of its text, such as a mailto link.
```

## States

- `empty`: no fields. `emptyLabel` shows under the name, and the
  `actions` slot offers the next step, such as Add details.
- `loading`: a skeleton shaped like the card (a round avatar, two lines,
  an action's place when the `actions` slot is set, then a label and value
  per field, or four), hidden from screen readers. A status says
  `loadingLabel`. Each value keeps one line of text: a taller `value` slot,
  such as a link that is a touch target on small screens, makes the loaded
  card a little taller.
- `error`: a `danger` alert reading `errorLabel` and a Try again button
  that emits `retry`. When the button goes away while it has focus, focus
  moves to the card.
- `long`: a long name, subtitle, label or value wraps inside the card.

## Responsive

The fields' columns follow the card's width, not the window's: one
column in a narrow card, two from the container's `sm` size, four from
its `3xl` size. So the same block is four columns wide in `summary` and
one column in `aside` on one screen. The actions wrap below the name when
there is no room beside it.

## Accessibility

- The name is a heading at `headingLevel`, 2 by default, under
  `page-header`'s `h1`.
- The avatar is hidden from screen readers, since the name follows it.
  Its image has empty alternative text.
- The fields are a description list: each label is a term and each value
  its description.

## Built from

`card`, `avatar`, `button`, `alert` and `skeleton`. Attributes and
`class` go to the card, whose `data-slot` is `profile-summary`. The
initials follow the same rule as `user-menu`'s, so one person gets the
same initials in both.

## Usage

```vue
<DetailPage>
  <template #summary>
    <ProfileSummary :person="contact" :fields="fields" :loading="pending" :error="failed" @retry="load">
      <template #actions>
        <Button variant="outline">Edit contact</Button>
      </template>
    </ProfileSummary>
  </template>
</DetailPage>
```

## Do

Link a value through the `value` slot, with your own link component.
Encode a value you put in a URL: an address holding `?` or `&` would
otherwise add its own query, such as a hidden Bcc.

```vue
<ProfileSummary :person="contact" :fields="fields">
  <template #value="{ field }">
    <a v-if="field.id === 'email'" :href="`mailto:${encodeURIComponent(field.value)}`">{{ field.value }}</a>
    <template v-else>{{ field.value }}</template>
  </template>
</ProfileSummary>
```

## Do not

```vue
<!-- Twelve fields turn the card into a form to read: keep the few that matter, and show the
     rest in the page's main region. -->
<ProfileSummary :person="contact" :fields="everyField" />
```
