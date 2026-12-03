# Form section

A card that groups related form fields under a heading and a line on
what they are for, with an optional footer for the section's own actions.

## Use when

A form's related fields need a heading: in the `default` region of
`form-page` or `settings`, one section per group, such as a workspace's
details or its notifications.

## Avoid when

The screen's own title: use `page-header`. A form of two or three fields
with one subject: the fields alone. One field edited in place on a
summary: `inline-edit-row`. A short blocking decision: a `dialog`.

## Data

```ts
interface FormSectionProps {
  /** Names the group of fields. */
  title: string
  /** One or two lines on what the fields are for; screen readers read it with the group. */
  description?: string
  /** The heading level of the title. Default 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}
// Slots: default, the fields (a FormField each), one column; footer, the section's own actions,
// such as its save button, the primary one last.
```

## States

- `long`: a long title and description wrap inside the card; long field
  labels and values wrap in their fields.

The section loads nothing itself. A page waiting on its record keeps the
section's title and puts skeletons shaped like the fields (a label, then
a control) in its slot, and sets its layout's `loading`; a record that
couldn't load shows an `alert` with a retry in place of the sections.

## Responsive

- One column at every width, inside its layout's narrow column; nothing
  scrolls sideways.
- The footer's actions sit on the trailing side and wrap onto more lines
  when they don't fit. Keep its buttons the default `md` size, so they are
  `control-md` tall below 768 px.

The fields sit `gap-lg` apart, as `form` spaces them; stack sections
`gap-lg` apart.

## Accessibility

The card is a `group` named by its title and described by its
description, so screen readers name the group as focus enters one of its
fields, as with a `fieldset`; the title is also a heading for heading
navigation. It is not a landmark, so a long form doesn't fill the
landmark list.

## Built from

`card` for the frame. Attributes go to the root; a caller's
`aria-labelledby` or `aria-describedby` joins the section's own ids.

## Usage

```vue
<FormSection title="Workspace" description="Shown on invoices and in emails to customers.">
  <FormField name="name">
    <FormLabel required>Name</FormLabel>
    <Input v-model="workspace.name" autocomplete="organization" />
    <FormMessage />
  </FormField>
  <FormField name="email">
    <FormLabel required>Billing email</FormLabel>
    <Input v-model="workspace.email" type="email" autocomplete="email" />
    <FormMessage />
  </FormField>
</FormSection>
```

## Do

When a section saves on its own, wrap it in its `Form`, so the footer's
submit button belongs to the form. Leave that form unnamed: the section
already names the group, and a named form would add a landmark per
section.
Keep one primary button per view: a second section that saves on its own
uses `outline`, or applies each change at once.

```vue
<Form :state="workspace" :schema="schema" @submit="save">
  <FormSection title="Workspace">
    <FormField name="name">
      <FormLabel required>Name</FormLabel>
      <Input v-model="workspace.name" autocomplete="organization" />
      <FormMessage />
    </FormField>
    <template #footer>
      <Button type="submit" variant="primary">Save workspace</Button>
    </template>
  </FormSection>
</Form>
```

## Do not

Don't nest sections, or put a whole form's actions in one section's
footer: a form-page's actions go in its `footer` region.
