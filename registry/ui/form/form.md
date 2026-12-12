# Form

Validates the page's state through any Standard Schema library (Zod,
Valibot, ArkType) and shows each error under its field. Use it for every
form with checks; a single search box or filter needs only `input`.

## Usage

```vue
<Form :state="account" :schema="schema" @submit="save">
  <FormField name="email">
    <FormLabel required>Email</FormLabel>
    <Input v-model="account.email" type="email" autocomplete="email" />
    <FormDescription>We send the receipt here.</FormDescription>
    <FormMessage />
  </FormField>
  <Button type="submit" variant="primary">Create account</Button>
</Form>
```

`schema` is any [Standard Schema](https://standardschema.dev) object, such as
`z.object({ email: z.email() })` or `v.object({ email: v.pipe(v.string(),
v.email()) })`. The page owns `state` and binds each control to it with
`v-model`; the form only reads it. `save` receives `{ data }`, the
schema's output, so its transforms and defaults apply.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `Form` | `state` | `T` | none | Required. The page's reactive state |
| `Form` | `schema` | `StandardSchemaV1<unknown, O>` | none | Validates the whole state; each issue's path joined with dots is its error's `name` |
| `Form` | `validate` | `(state: T) => FormError[] \| Promise<FormError[]>` | none | Extra checks (cross-field, server); their errors come first, then the schema's |
| `Form` | `validateOn` | `FormValidateOn[]` | `["blur", "change", "input"]` | When a field validates itself; submit always validates everything. Input counts only after the field's first blur |
| `Form` | `onSubmit` | `(event: FormSubmitEvent<O>) => void \| Promise<void>` | none | Bind it as `@submit`. Runs after a valid submit with `{ data }`; awaited, and a second submit is ignored until it settles |
| `FormField` | `name` | `string` | none | The state key or dotted path (`address.city`) whose errors it shows. Without it the field only wires ids |
| `FormField` | `errorPattern` | `RegExp` | none | Also shows errors whose name matches, for one control over an array (`/^items\.\d+\.qty$/`) |
| `FormField` | `eagerValidation` | `boolean` | `false` | Validates on input before the first blur |
| `FormField` | `validateOnInputDelay` | `number` | `300` | Milliseconds input waits before it validates |
| `FormLabel` | `required` | `boolean` | `false` | Shows the required marker |
| `FormLabel` | `requiredLabel` | `string` | `required` | Read by screen readers in place of the marker |

Every part takes `class`, merged last. `Form` passes other attributes
(`aria-label`, `autocomplete`) to its `form` element.

A template ref on `Form` (type it `FormExposed<typeof state>`) has
`submit()`, `validate(name?)`, `setErrors(errors, name?)`,
`getErrors(name?)`, `clear(name?)`, and the read-only `errors`, `dirty`,
`touched`, `blurred` (sets of field names) and `loading`. Error names are
typed by the state's keys, so a misspelled name is a type error.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `Form` | `default` | Fields and the submit button. Gets `errors` and `loading` |
| `FormField` | `default` | A label, one control, a description and a message. Gets `field`, the `id`, `aria-invalid` and `aria-describedby` to bind on a control that doesn't read the field itself (a native element), and `error`, the shown message |
| `FormLabel` | `default` | The label text |
| `FormDescription` | `default` | Help text, read with the control |
| `FormMessage` | `default` | Replaces the error text. Gets `message` |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `Form` | `error` | `FormError[]` | A submit found errors; each has `name`, `message` and its control's `id` |

## Tokens

| Token | Falls back to | Controls |
| --- | --- | --- |
| `gap-lg` | none | Space between fields |
| `gap-sm` | none | Space between a field's label, control and text |
| `muted-foreground` | none | Description text |
| `danger-subtle-foreground` | none | Error text |

## States

- untouched: no messages, even while the user types into a field never left.
- blurred with an error: leaving a field validates it and shows its first
  error; other fields keep theirs.
- fixing an error: after the first blur, input validates again 300 ms
  after the last keystroke, so the message goes once the value is right.
- submit with errors: every field's first error shows, `error` fires, and
  focus moves to the first invalid control on the page.
- submitting: `loading` is true while `@submit` runs; the button shows it.
- server errors: `setErrors` shows errors from the server under their
  fields.
- a stale check: an async check that finishes after a newer one is ignored.

## Keyboard

| Key | Action |
| --- | --- |
| `Enter` | In a text field, submits the form |
| `Tab` | Leaves a field, which validates it |

## Accessibility

`FormField` is Reka UI's Field. Inside it, `input`, `textarea`, `select`
and `combobox` take the field's id, so `FormLabel` names them; a caller's
own `id` is kept and the label follows it. A `checkbox` is named by its
own text: give it the slot's `field.id` (`:id="field.id"`) and no
`FormLabel`, which Reka would copy into an `aria-label` over the
checkbox's text. Each control's `aria-describedby` lists the description
and the shown error, and it gets `aria-invalid` and its invalid look while
the field has an error (`checkbox` gets the attributes, not the look). A
`switch`, `radio-group` or native element binds the slot's `field`
instead. Outside a `FormField`, `FormLabel` is a plain `label` and
`FormDescription` plain text: neither names nor describes a control.
Messages are not live regions: they appear on blur, when focus has moved
on, and the control reads its message when focus returns. Submit moves focus
to the first invalid control. Native checks (`required`, `type="email"`) run
before the schema.

## Do

```vue
<!-- Name the field after the state key, and give it one control. -->
<Form :state="profile" :schema="schema" @submit="save">
  <FormField name="address.city">
    <FormLabel required>City</FormLabel>
    <Input v-model="profile.address.city" autocomplete="address-level2" />
    <FormMessage />
  </FormField>
</Form>
```

A checkbox in a field takes the slot's id and keeps its own text as its name.

```vue
<FormField v-slot="{ field }" name="terms">
  <Checkbox :id="field.id" v-model="account.terms" name="terms">
    I accept the terms of service
  </Checkbox>
  <FormMessage />
</FormField>
```

## Do not

```vue
<!-- The field has no name, so its errors never show, and the text below the input
     isn't tied to it, so screen readers don't read it. -->
<Form :state="profile" :schema="schema" @submit="save">
  <FormField>
    <FormLabel>City</FormLabel>
    <Input v-model="profile.address.city" />
    <p class="text-sm text-danger-subtle-foreground">{{ cityError }}</p>
  </FormField>
</Form>
```
