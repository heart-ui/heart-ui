import type { ClassValue } from 'clsx'
import type { InjectionKey, Ref } from 'vue'

/**
 * The Standard Schema v1 interface (standardschema.dev), copied as the spec intends, so any
 * library's schema (Zod, Valibot, ArkType) fits with no dependency.
 */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1.Props<Input, Output>
}
// eslint-disable-next-line @typescript-eslint/no-namespace -- the spec's own shape, kept so its types match by name
export declare namespace StandardSchemaV1 {
  interface Props<Input = unknown, Output = Input> {
    readonly version: 1
    readonly vendor: string
    readonly validate: (value: unknown) => Result<Output> | Promise<Result<Output>>
    readonly types?: { readonly input: Input; readonly output: Output } | undefined
  }
  type Result<Output> =
    | { readonly value: Output; readonly issues?: undefined }
    | { readonly issues: ReadonlyArray<Issue> }
  interface Issue {
    readonly message: string
    readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined
  }
}

/** A field name: a key of the state, or a dotted path under one (`address.city`, `items.0.qty`). */
export type FormErrorName<T> = Extract<keyof T, string> | `${Extract<keyof T, string>}.${string}`

export interface FormError<N extends string = string> {
  name: N
  message: string
  /** The `id` of the control the error belongs to, when a field on the page matches it. */
  id?: string
}

export interface FormSubmitEvent<O> {
  /** The schema's output: its transforms and defaults applied. */
  data: O
}

export type FormValidateOn = 'blur' | 'change' | 'input'

export interface FormProps<T extends object, O = T> {
  /** The page's reactive state; the form reads it and never writes it. */
  state: T
  schema?: StandardSchemaV1<unknown, O>
  /** Extra checks (cross-field, server); their errors join the schema's. */
  validate?: (state: T) => FormError<FormErrorName<T>>[] | Promise<FormError<FormErrorName<T>>[]>
  validateOn?: FormValidateOn[]
  /** Bound as `@submit`; awaited, so `loading` stays true while it runs. */
  onSubmit?: (event: FormSubmitEvent<O>) => void | Promise<void>
  class?: ClassValue
}

/** What a template ref on `Form` exposes. */
export interface FormExposed<T extends object> {
  /** Runs native checks, then validates and submits as the submit button does. */
  submit: () => Promise<void>
  /** Validates the named fields, or all; resolves `true` when they have no errors. */
  validate: (name?: FormErrorName<T> | FormErrorName<T>[]) => Promise<boolean>
  /** Replaces every error, or with `name` only that field's. */
  setErrors: (errors: FormError<FormErrorName<T>>[], name?: FormErrorName<T>) => void
  getErrors: (name?: FormErrorName<T>) => FormError<FormErrorName<T>>[]
  clear: (name?: FormErrorName<T>) => void
  readonly errors: FormError<FormErrorName<T>>[]
  readonly dirty: ReadonlySet<string>
  readonly touched: ReadonlySet<string>
  readonly blurred: ReadonlySet<string>
  readonly loading: boolean
}

export interface FormFieldEntry {
  name: () => string | undefined
  pattern: () => RegExp | undefined
  id: () => string | undefined
}

export interface FormContext {
  errors: Ref<FormError[]>
  validateOn: Ref<FormValidateOn[]>
  dirty: Set<string>
  touched: Set<string>
  blurred: Set<string>
  register: (field: FormFieldEntry) => () => void
  validateField: (name: string, pattern?: RegExp) => Promise<boolean>
  edited: (name: string) => void
}

export const formKey: InjectionKey<FormContext> = Symbol('form')
/** The first error a field shows, for its message. */
export const formFieldErrorKey: InjectionKey<Ref<FormError | undefined>> =
  Symbol('form-field-error')

export function matchesField(field: string, error: string, pattern?: RegExp) {
  if (error === field) return true
  if (!pattern) return false
  // A `g` or `y` pattern keeps its place between calls; every match starts from the beginning.
  pattern.lastIndex = 0
  return pattern.test(error)
}

export function issueName(path: StandardSchemaV1.Issue['path']) {
  return (path ?? [])
    .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
    .join('.')
}
