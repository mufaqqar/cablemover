import { defineField, defineType } from 'sanity'
import { slugField } from '../constants'

export const state = defineType({
  name: 'state',
  title: 'State',
  type: 'document',
  fields: [
    defineField({
      name: 'code',
      title: 'State code',
      type: 'string',
      description: 'Two-letter code, for example TX.',
      validation: (rule) => rule.required().min(2).max(2).uppercase(),
    }),
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    slugField(),
    defineField({ name: 'isActive', title: 'Active', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'code' },
  },
})
