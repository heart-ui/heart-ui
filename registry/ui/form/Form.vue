<script setup lang="ts" generic="T extends object, O = T">
import { computed, nextTick, provide, reactive, ref, toRaw } from 'vue'
import { cn } from '@/lib/utils/utils'
import {
  formKey,
  issueName,
  matchesField,
  type FormError,
  type FormErrorName,
  type FormFieldEntry,
  type FormProps,
  type FormValidateOn,
} from './form'

defineOptions({ name: 'HForm' })

const props = withDefaults(defineProps<FormProps<T, O>>(), {
  schema: undefined,
  validate: undefined,
  validateOn: () => ['blur', 'change', 'input'],
  onSubmit: undefined,
  class: undefined,
})
const emit = defineEmits<{ error: [errors: FormError<FormErrorName<T>>[]] }>()

type Name = FormErrorName<T>
const errors = ref<FormError[]>([])
const dirty = reactive(new Set<string>())
const touched = reactive(new Set<string>())
const blurred = reactive(new Set<string>())
const loading = ref(false)
const element = ref<HTMLFormElement>()
const fields = new Set<FormFieldEntry>()
// A result older than what a field shows never replaces it: `epoch` counts full runs and
// whole-form writes, `fieldRuns` each field's runs and writes, so a slow async check can't
// overwrite a newer result or errors set while it ran.
let epoch = 0
const fieldRuns = new Map<string, number>()
const bump = (name: string) => fieldRuns.set(name, (fieldRuns.get(name) ?? 0) + 1)
let editedDuringSubmit: Set<string> | undefined

function fieldFor(name: string) {
  return [...fields].find((field) => {
    const own = field.name()
    return own !== undefined && matchesField(own, name, field.pattern())
  })
}
function withIds(list: FormError[]): FormError[] {
  return list.map(({ name, message, id: given }) => {
    const id = fieldFor(name)?.id() ?? given
    return id ? { name, message, id } : { name, message }
  })
}

async function collect() {
  const found: FormError[] = [...((await props.validate?.(props.state)) ?? [])]
  let output: unknown = props.state
  if (props.schema) {
    // Raw values: some libraries (Zod 4) throw on a Vue proxy.
    const result = await toRaw(props.schema)['~standard'].validate(toRaw(props.state))
    if (result.issues)
      found.push(
        ...result.issues.map((issue) => ({ name: issueName(issue.path), message: issue.message })),
      )
    else output = result.value
  }
  return { errors: withIds(found), output: output as O }
}

// Writes a run's errors within its scope, except for a name that validated or was set after the
// run started: that name keeps what it shows. Returns whether any name had moved.
function merge(
  started: Map<string, number>,
  inScope: (error: FormError) => boolean,
  found: FormError[],
) {
  const newer = [...fieldRuns.keys()].filter((name) => fieldRuns.get(name) !== started.get(name))
  const isNewer = (error: FormError) =>
    newer.some((name) => matchesField(name, error.name, fieldFor(name)?.pattern()))
  errors.value = [
    ...errors.value.filter((error) => !inScope(error) || isNewer(error)),
    ...found.filter((error) => inScope(error) && !isNewer(error)),
  ]
  return newer.length > 0
}

async function validateAll() {
  const run = ++epoch
  const started = new Map(fieldRuns)
  const result = await collect()
  const stale = run !== epoch
  const moved = !stale && merge(started, () => true, result.errors)
  return { ...result, stale, moved }
}

async function validateField(name: string, pattern?: RegExp) {
  bump(name)
  const run = fieldRuns.get(name)
  const started = new Map(fieldRuns)
  const startedEpoch = epoch
  const { errors: found } = await collect()
  const mine = (error: FormError) => matchesField(name, error.name, pattern)
  if (fieldRuns.get(name) === run && epoch === startedEpoch) merge(started, mine, found)
  return !found.some(mine)
}

async function validate(name?: Name | Name[]) {
  if (name === undefined) return (await validateAll()).errors.length === 0
  const names: string[] = Array.isArray(name) ? name : [name]
  const results = await Promise.all(
    names.map((one) => validateField(one, fieldFor(one)?.pattern())),
  )
  return results.every(Boolean)
}

function focusFirstInvalid() {
  const form = element.value
  if (!form) return
  const controls = errors.value
    .map((error) => (error.id ? form.querySelector<HTMLElement>(`#${CSS.escape(error.id)}`) : null))
    .filter((control): control is HTMLElement => !!control)
  controls.sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  )
  controls[0]?.focus()
}

async function run() {
  if (loading.value) return
  loading.value = true
  editedDuringSubmit = new Set()
  try {
    // A newer full run (an exposed `validate()`) took over the errors, or a field validated while
    // this ran and shows a newer result; check again once so the user's submit isn't lost or
    // blocked by an error that no longer shows.
    let result = await validateAll()
    if (result.stale || result.moved) result = await validateAll()
    if (result.stale) return
    if (result.errors.length) {
      emit('error', errors.value as FormError<Name>[])
      await nextTick()
      focusFirstInvalid()
      return
    }
    await props.onSubmit?.({ data: result.output })
    // Edits made while an async submit ran weren't part of it, so they stay dirty.
    for (const name of [...dirty]) if (!editedDuringSubmit.has(name)) dirty.delete(name)
  } finally {
    loading.value = false
    editedDuringSubmit = undefined
  }
}

async function submit() {
  if (element.value && !element.value.reportValidity()) return
  await run()
}

// Errors set or cleared by hand are newer than any run still pending.
function written(name?: string) {
  if (name === undefined) epoch++
  else bump(name)
}
function setErrors(list: FormError<Name>[], name?: Name) {
  written(name)
  const next = withIds(list)
  errors.value =
    name === undefined
      ? next
      : [
          ...errors.value.filter(
            (error) => !matchesField(name, error.name, fieldFor(name)?.pattern()),
          ),
          ...next,
        ]
}
function getErrors(name?: Name) {
  const list = errors.value as FormError<Name>[]
  return name === undefined
    ? list
    : list.filter((error) => matchesField(name, error.name, fieldFor(name)?.pattern()))
}
function clear(name?: Name) {
  written(name)
  errors.value =
    name === undefined
      ? []
      : errors.value.filter((error) => !matchesField(name, error.name, fieldFor(name)?.pattern()))
}

provide(formKey, {
  errors,
  validateOn: computed(() => props.validateOn as FormValidateOn[]),
  dirty,
  touched,
  blurred,
  register(field) {
    fields.add(field)
    return () => fields.delete(field)
  },
  validateField,
  edited(name) {
    dirty.add(name)
    editedDuringSubmit?.add(name)
  },
})

defineExpose({
  submit,
  validate,
  setErrors,
  getErrors,
  clear,
  errors,
  dirty,
  touched,
  blurred,
  loading,
})
</script>

<template>
  <form ref="element" :class="cn('flex flex-col gap-gap-lg', props.class)" @submit.prevent="run">
    <slot :errors="errors" :loading="loading" />
  </form>
</template>
