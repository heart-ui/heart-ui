// Type-level tests for `form` (P2-19, AC-008), checked by `vue-tsc -p tsconfig.json`: each
// `@ts-expect-error` line must be an error, or the check fails.
import type {
  FormErrorName,
  FormExposed,
  FormProps,
  StandardSchemaV1,
} from '../registry/ui/form/index.ts'

interface State {
  email: string
  address: { city: string }
}
interface Output {
  email: string
  age: number
}

declare const form: FormExposed<State>
form.setErrors([{ name: 'email', message: 'Taken' }])
form.setErrors([{ name: 'address.city', message: 'Enter a city' }], 'address.city')
// @ts-expect-error a misspelled field name is a type error
form.setErrors([{ name: 'emial', message: 'Taken' }])
// @ts-expect-error a misspelled field name is a type error
form.getErrors('adress')

declare const schema: StandardSchemaV1<State, Output>
export const typed: FormProps<State, Output> = {
  state: { email: '', address: { city: '' } },
  schema,
  validate: (state) => [{ name: 'email', message: state.email }],
  onSubmit: (event) => {
    const age: number = event.data.age
    void age
  },
}

export const misspelled: FormProps<State> = {
  state: { email: '', address: { city: '' } },
  // @ts-expect-error a field-level validate names fields by the state's keys
  validate: () => [{ name: 'emial', message: 'Taken' }],
}

export const names: FormErrorName<State>[] = ['email', 'address', 'address.city']
