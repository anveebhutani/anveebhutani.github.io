import type { CheckboxField, Field, NumberField, TextField } from 'payload'

export const isHttpUrl = (value: unknown) => {
  if (typeof value !== 'string') return false
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/** A text field that only accepts full web addresses. */
export const urlField = (name: string, options: Partial<TextField> = {}): Field =>
  ({
    name,
    type: 'text',
    ...options,
    validate: (value: unknown) => {
      if (!value) return options.required ? 'Paste the full web address.' : true
      return isHttpUrl(value) || 'Use a full web address that starts with https://'
    },
  }) as TextField

export const categoriesField = (description?: string): Field => ({
  name: 'categories',
  type: 'relationship',
  relationTo: 'categories',
  hasMany: true,
  index: true,
  admin: { description },
})

export const publishedAtField: Field = {
  name: 'publishedAt',
  label: 'Publication date',
  type: 'date',
  required: true,
  index: true,
  admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
}

export const orderField: NumberField = {
  name: 'order',
  type: 'number',
  defaultValue: 100,
  admin: { description: 'Lower numbers come first.' },
}

export const showInNavField: CheckboxField = {
  name: 'showInNav',
  label: 'Show in the main menu',
  type: 'checkbox',
  defaultValue: true,
}
