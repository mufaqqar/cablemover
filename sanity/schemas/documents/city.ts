import { defineField, defineType } from 'sanity'
import { slugField } from '../constants'

export const city = defineType({
  name: 'city',
  title: 'City',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    slugField(),
    defineField({
      name: 'state',
      title: 'State',
      type: 'reference',
      to: [{ type: 'state' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'county', title: 'County', type: 'string' }),
    defineField({ name: 'population', title: 'Population', type: 'number' }),
    defineField({ name: 'isActive', title: 'Active', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'state.code' },
    prepare({ title, subtitle }) {
      return { title, subtitle: subtitle ? `${title}, ${subtitle}` : title }
    },
  },
})
