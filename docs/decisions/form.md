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

What P2-19 then has to build on top of the spike, each with tests:

1. Field-level validation on blur and on submit (the layout rules ask for
   both): run the schema and keep only issues whose path starts with the
   field.
2. Nested and array paths: join `issue.path` keys (`address.city`,
   `items.0.qty`).
3. `touched` and `dirty` per field, `reset()`, and focus on the first
   invalid field after a failed submit.
4. Errors typed by the schema's input keys (the spike's one type gap).
5. A pending flag while an async check runs, so the submit button can
   show it.

**The cost:** we own the edge cases a library has already met: race
conditions between overlapping async checks, deep paths and field arrays.
If P2-19 finds that growing past about 200 lines, that is the signal to
switch.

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
P2-19 builds the five additions listed above, each with tests. Regle is
the fallback if the layer outgrows about 200 lines.
