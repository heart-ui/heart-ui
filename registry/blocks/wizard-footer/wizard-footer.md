# Wizard footer

A multi-step form's actions: Back, then Next, or Finish on the last step.

## Use when

A form split into steps users take in order, most often `form-page` with
`steps`, needs its Back and Next buttons in the `footer` region.

## Avoid when

A one-step form: put its submit button in the footer on its own. A long form
whose parts users fill in any order: use `form-section`s on one page, or
`settings`.

## Data

```ts
interface WizardFooterProps {
  /** The current step, from 1. */
  step: number
  /** How many steps the wizard has. */
  stepCount: number
  /** The step is being checked or saved: the primary button shows loading and Back waits. */
  loading?: boolean
  /** Back's text. */
  backLabel?: string
  /** The primary button's text before the last step. */
  nextLabel?: string
  /** The primary button's text on the last step, such as "Create customer". */
  finishLabel?: string
  class?: ClassValue
}
// Events: back, when Back is pressed. Slots: default, at the row's start, for a status.
```

Defaults: `Back`, `Next`, `Finish`. The primary button is a submit button,
so put the footer inside the `Form` whose submit validates the step and
moves on, or saves on the last step; the block emits nothing for it. Back
is a plain button that emits `back`; it is absent on the first step.

A `step` past `stepCount` shows the last step's button, and one below 1 or
`NaN` the first's; the block never changes `step` itself.

## States

- `loading`: the primary button shows its spinner and ignores clicks, and
  Back is `aria-disabled` until it ends, since a save may still land.

## Responsive

One row at every width, the buttons at the end and the default slot at the
start; the row wraps when the slot's text is long, the buttons moving to
a line of their own. Buttons are `md`, so at least `control-md` tall at
375 px. Their labels don't wrap: keep them to a few words.

## Keyboard

Back, then the primary button, in reading order. Enter in a field submits
the form, as the primary button does. A mouse press on either button keeps
focus in the field, so a message the field shows as it validates can't move
the button away before the click lands. So a field that writes its value
only when left (`v-model.lazy`) still holds its old value when a mouse press
submits: bind fields that write as they change, as every Heart control does.

The footer moves no focus itself. In `form-page`'s footer, when the step
changes after Back or Next, focus moves to the current step in its list.
Elsewhere, move focus yourself when Back goes away on the first step.

## Built from

`button`.

## Usage

```vue
<Form :state="customer" :validate="check" @submit="next">
  <FormPage :steps="steps" :step="step">
    <template #header>
      <h1 class="text-2xl font-semibold">New customer</h1>
    </template>
    <FormField name="name">
      <FormLabel required>Name</FormLabel>
      <Input v-model="customer.name" autocomplete="name" />
      <FormMessage />
    </FormField>
    <template #footer>
      <WizardFooter
        :step="step"
        :step-count="steps.length"
        finish-label="Create customer"
        @back="step -= 1"
      />
    </template>
  </FormPage>
</Form>
```

## Do

```vue
<!-- Pass the form's loading, so a slow save can't be sent twice or left behind. -->
<Form v-slot="{ loading }" :state="customer" :validate="check" @submit="next">
  <FormPage :steps="steps" :step="step">
    <FormField name="company">
      <FormLabel required>Company</FormLabel>
      <Input v-model="customer.company" autocomplete="organization" />
      <FormMessage />
    </FormField>
    <template #footer>
      <WizardFooter
        :step="step"
        :step-count="steps.length"
        :loading="loading"
        @back="step -= 1"
      >
        <p role="status" class="text-sm text-muted-foreground">{{ saved }}</p>
      </WizardFooter>
    </template>
  </FormPage>
</Form>
```

## Do not

```vue
<!-- Advancing on click as well as on submit moves two steps, and skips validation. -->
<Form :state="customer" @submit="step += 1">
  <WizardFooter :step="step" :step-count="3" @click="step += 1" />
</Form>
```
