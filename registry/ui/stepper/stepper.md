# Stepper

Show where a person is in a task split into ordered steps (checkout,
onboarding, a setup wizard) and let them go back to a step. Use `tabs` for
views with no order, and `progress` for a single measure of completion.

## Usage

```vue
<Stepper v-model="step" aria-label="Checkout">
  <StepperItem :step="1">
    <StepperTrigger>
      <StepperTitle>Cart</StepperTitle>
      <StepperDescription>Review your items</StepperDescription>
    </StepperTrigger>
  </StepperItem>
  <StepperItem :step="2">
    <StepperTrigger>
      <StepperTitle>Shipping</StepperTitle>
    </StepperTrigger>
  </StepperItem>
  <StepperItem :step="3">
    <StepperTrigger>
      <StepperTitle>Payment</StepperTitle>
    </StepperTrigger>
  </StepperItem>
</Stepper>
```

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `Stepper` | `modelValue` | `number` | none | `v-model`; the active step's `step` |
| `Stepper` | `defaultValue` | `number` | `1` | The step active at first, without `v-model` |
| `Stepper` | `orientation` | `horizontal \| vertical` | `horizontal` | Layout and arrow keys |
| `Stepper` | `linear` | `boolean` | `true` | Steps are reached in order: a person can choose steps up to the one after the active step, a step marked `completed` and the one after it |
| `Stepper` | `stepLabel` | `string` | `Step {step} of {total}` | Said when the active step changes; `{step}` and `{total}` are replaced |
| `Stepper` | `completedLabel` | `string` | `Completed` | Read after a completed step's title |
| `StepperItem` | `step` | `number` | none | Required; the step's number, from 1 in order |
| `StepperItem` | `completed` | `boolean` | `false` | Marks the step done; in a linear stepper, steps before the active one are done already. The active step shows as active either way |
| `StepperItem` | `disabled` | `boolean` | `false` | The step can't be chosen |

Every part takes `class`, merged last. Name the stepper with `aria-label`
(or `aria-labelledby`).

The stepper follows the page's reading direction, in layout and arrow
keys, also when the page changes it later; a `dir` set on the stepper is
kept.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `Stepper` | `default` | The items, in order |
| `StepperItem` | `default` | The step's trigger |
| `StepperTrigger` | `default` | The step's title and description |
| `StepperTitle` | `default` | The step's name |
| `StepperDescription` | `default` | A short line under the name |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `Stepper` | `update:modelValue` | `number` | A person chooses another step |

## Tokens

None of their own. Each step's marker is a circle holding its number: a
`border` ring when it is ahead, a `primary` ring with `primary` text on
the active step, and a `primary` fill with a check icon in
`primary-foreground` once done. The line between two steps turns
`primary` once the step before it is done. A step that can't be chosen
uses `disabled-foreground`.

## States

horizontal and vertical; each step ahead, active and done; a step marked
`completed` ahead of the active one; a disabled step; steps a linear
stepper can't reach yet; hover and focus-visible on a trigger; with and
without descriptions; four steps at 375 px.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves through the steps that can be chosen, each its own stop |
| `ArrowRight`, `ArrowLeft` | Next, previous step (horizontal), in reading order; moves focus only |
| `ArrowDown`, `ArrowUp` | Next, previous step (vertical); moves focus only |
| `Enter`, `Space` | Chooses the focused step (a click alone does too, as a screen reader's browse mode sends) |

## Accessibility

- `Stepper` is a `group`, named by the caller's `aria-label`; the steps
  are an ordered list, so a screen reader says how many there are.
- Each trigger is a `button` named by its content: its title, then its
  description, so the name holds all the text it shows. The active
  step's trigger has `aria-current="step"`. A done step's title ends
  with `completedLabel`, so being done isn't shown by colour and the
  check icon alone.
- A step that can't be chosen is a disabled button, left out of the tab
  order.
- When the active step changes, a polite live region says `stepLabel`.
- The number or check in each marker is hidden from screen readers.

## Do

```vue
<!-- Next and Back outside the stepper move it through v-model. -->
<Stepper v-model="step" aria-label="Account setup">
  <StepperItem :step="1">
    <StepperTrigger>
      <StepperTitle>Profile</StepperTitle>
    </StepperTrigger>
  </StepperItem>
  <StepperItem :step="2">
    <StepperTrigger>
      <StepperTitle>Team</StepperTitle>
    </StepperTrigger>
  </StepperItem>
</Stepper>
```

## Do not

```vue
<!-- A trigger with no title has no name: screen readers say only "button". -->
<StepperItem :step="1">
  <StepperTrigger>Profile</StepperTrigger>
</StepperItem>
```
