# Form: which validation layer `form` wraps

Status: **decided 2026-11-29**: the in-house layer (task P2-02). The agent
drafted it and the maintainer decided.

## The question

`form` (P2-19) must validate "through any Standard Schema library" and wire
`invalid`, ids and `aria-describedby` to each control
([components/index.md](../components/index.md)). Which layer does it build
on: TanStack Form, vee-validate, Regle, or a thin layer of our own on
[Standard Schema](https://standardschema.dev)?

## How it was judged

Each option built the same three-field sign-up form: name (required,
trimmed), email (format, plus an async "already registered" check), and
password (8 or more characters). All four used one valibot 1.5 schema on
Vue 3.5.46. The same tests ran against every option, plus a server render
and a type check with a misspelled field name. Sizes are esbuild,
minified and gzip -9, with Vue and valibot left out, since every option
shares them.

## Results

| | In-house on Standard Schema | vee-validate 4.15.1 | Regle 1.30.1 | TanStack Vue Form 1.33.6 |
| --- | --- | --- | --- | --- |
| Size (min+gzip) | **0.9 kB** | 9.2 kB | 20.7 kB | 15.6 kB |
| Any Standard Schema library | Yes, natively | **No**: an adapter per library (`@vee-validate/valibot`, `/zod`, …); Standard Schema only in v5, in beta since Aug 2025 | Yes (`@regle/schemas`) | Yes |
| Submits the schema's output (`trim()` applied) | Yes | Yes | Yes | **No**: `onSubmit` gets the raw input; parse again yourself |
| Async rule | Yes | Yes | Yes | Yes |
| Field-name typo is a type error | Values yes; errors need one type annotation | Yes | Yes | Yes |
| Server render | Yes | Yes | Yes | Yes |
| Maintenance (npm, GitHub) | Ours | Last stable Jun 2025; repo last pushed Mar 2026; 11k stars | Weekly releases, last 24 Nov 2026; 517 stars, one main maintainer | Last release 26 Nov 2026; v2 in alpha; 6.8k stars |
| Dependencies a user installs | None | `vee-validate` and an adapter | `@regle/core`, `@regle/schemas` (Vue ≥ 3.5) | `@tanstack/vue-form` |
| API `form` must wrap | Its own: about 40 lines | `useForm`, `defineField`, `errors`, `handleSubmit`, plus the adapter | `useRegleSchema`, `r$.$errors`, `$validate` | `useForm`, `form.Field` slot, `field.state.meta` |

All four passed the server render and the async check. TanStack failed
one test: the submitted values weren't trimmed.

## Recommendation: a thin in-house layer on Standard Schema

- **It is the only option that meets the requirement as written** without
  an adapter or a second parse. vee-validate stable needs a per-library
  adapter. TanStack hands back unparsed input, so a schema's transforms
  and defaults are silently lost.
- **It fits how Heart UI ships.** Items are source copied into the user's
  project. A 0.9 kB layer copied the same way is code the user owns and
  can read, with no new runtime dependency. A library brings its own
  release cycle, which the CLI can't upgrade (the same reason `icon` stays
  pinned).
- **The API `form` wraps is the API we design**, so `Field`, `Label`,
  `Description` and `Message` can wire ids, `invalid` and
  `aria-describedby` directly, with no adapter between them.

### Prior art: Nuxt UI's form

Nuxt UI (v4.13.1, MIT) made the same call. Its `UForm` is an in-house
layer on Standard Schema with no form library (`Form.vue`, `FormField.vue`,
`useFormField.ts`, `utils/form.ts`: about 900 lines, nested forms
included). Nuxt UI is the closest Vue precedent, so P2-19 takes these
choices from it:

| Concern | How Nuxt UI does it | For Heart UI |
| --- | --- | --- |
| State | The page owns a reactive `state` object, passed as a prop; inputs bind to it with `v-model`. The form never copies it | Same: `form` takes `state` and a `schema` |
| Error identity | Each issue's `path` joined with dots (`address.city`, `items.0.qty`) is the error `name`. A field matches by `name`, or by an `errorPattern` RegExp for array controls | Same |
| Field-level validation | Runs the whole schema, keeps only the targeted field's errors, and leaves the other fields' errors as they were | Same: one schema, no per-field rules |
| When to validate | Always on submit. On `blur` and `change` by default. On `input` only after the field has blurred once (`eagerValidation` overrides), debounced 300 ms; the input is tracked at once and only validation waits | Same timing; matches layout-rules ("validate on blur and on submit") and avoids errors while someone is still typing |
| Async races | An `epoch` counter for full validations and a run counter per field; a result that finishes after a newer run is dropped | Same: the case our spike didn't cover |
| Submit | Validates, then emits `submit` with the schema's **output** (`transform`, on by default). On failure it emits `error` with each error's input id | Same, and focus the first invalid control (an error carries its input's id) |
| Busy state | `loadingAuto` disables the form while an async `submit` handler runs | A `loading` flag the submit button reads; disabling every input drops focus, so leave that opt-in |
| Dirty after submit | `clearDirty` keeps fields edited *during* an async submit dirty | Same |
| Field wiring | `FormField` makes ids `<id>-label`, `-description`, `-hint`, `-help` and `-error`. The input gets `aria-invalid` and an `aria-describedby` listing those that render. An error replaces the help text | Same ids. Heart controls already take `invalid` and `id` (`input` reference), so `FormField` provides them through a context the controls read |
| Inputs talk to the form | Each input calls `useFormField()`. It injects the field and form, emits `blur`, `input` and `change` on a form event bus, and provides `undefined` to its children so a nested control doesn't report twice | Same, with `@vueuse/core`'s `useEventBus` and `useDebounceFn` (approved, see below), listed in the item's `dependencies` |
| Server and cross-field errors | An optional `validate(state)` beside `schema`, plus `setErrors()`, `getErrors()` and `clear()` on the exposed API | Same; server errors are the common case |
| Native checks | `submit()` calls `reportValidity()` first | Same |
| Gotcha | `toRaw(schema)` before validating: Zod 4.5 throws when its schema reaches it as a Vue proxy | Same |

`@vueuse/core` is an approved dependency (the maintainer, 2026-11-29: it
is widely used, and Nuxt UI's form builds on it). It is listed in
[conventions.md](../conventions.md#toolchain), and an item that uses it
names it in `item.json` `dependencies`, so the CLI installs it.

Left out of P2-19 on purpose: nested forms (`nested` with a `name` path,
attach and detach over the bus), which are most of Nuxt UI's extra lines.
Add them when a block needs one. The custom-validate support for
Superstruct is also left out, since Standard Schema covers it.

What P2-19 builds, each with tests:

1. `form`: `state`, `schema`, optional `validate`, submit with the
   schema's output, an `error` event, focus on the first invalid control,
   and `loading`.
2. Validation timing as above: submit, blur and change, then input after
   the first blur, debounced. Stale async results are dropped.
3. Dotted error paths and `errorPattern` for array fields.
4. `dirty`, `touched` and `blurred` per field, and `setErrors`, `getErrors`
   and `clear` for server errors.
5. `Field`, `Label`, `Description` and `Message`, which wire ids,
   `invalid` and `aria-describedby` into the controls through a context.
6. Errors typed by the schema's input keys (the spike's one type gap).

**The cost:** we own the edge cases a library has already met. Nuxt UI
shows the shape and the size. Without nested forms, expect about 400–500
lines across the parts. If P2-19 runs well past that, or keeps finding
race bugs, that is the signal to switch.

**Second choice: Regle.** It is the only library that met every check.
It costs 20.7 kB and depends mostly on one maintainer.

## The spike

The in-house layer as tested (the other three spikes are recorded in the
agent's session, not committed):

```ts
import type { StandardSchemaV1 } from '@standard-schema/spec'
import { reactive, ref } from 'vue'

export function useForm<S extends StandardSchemaV1>(
  schema: S,
  initial: StandardSchemaV1.InferInput<S>,
) {
  const values = reactive({ ...(initial as object) }) as StandardSchemaV1.InferInput<S>
  const errors = reactive<Record<string, string | undefined>>({})
  const submitting = ref(false)
  async function validate() {
    const result = await schema['~standard'].validate({ ...values })
    for (const key of Object.keys(errors)) errors[key] = undefined
    if (!result.issues) {
      return { valid: true as const, data: result.value as StandardSchemaV1.InferOutput<S> }
    }
    for (const issue of result.issues) {
      const head = issue.path?.[0]
      const key = String(typeof head === 'object' ? head.key : head)
      errors[key] ??= issue.message
    }
    return { valid: false as const }
  }
  const handleSubmit =
    (fn: (data: StandardSchemaV1.InferOutput<S>) => unknown) => async () => {
      submitting.value = true
      try {
        const result = await validate()
        if (result.valid) await fn(result.data)
      } finally {
        submitting.value = false
      }
    }
  return { values, errors, submitting, validate, handleSubmit }
}
```

It passes all four checks: an error under each empty field, the async
"already registered" rule, trimmed and typed values on a valid submit,
and a server render.

## Decision

The maintainer chose the recommendation, 2026-11-29: `form` builds on a
thin in-house layer on Standard Schema, shipped as source with the item.
P2-19 builds the six parts listed above, each with tests, following Nuxt
UI's form where it fits. Regle is the fallback if the layer runs well past
about 500 lines.
