import { defineField, defineType } from 'sanity'

export const zipCode = defineType({
  name: 'zipCode',
  title: 'ZIP code',
  type: 'document',
  fields: [
    defineField({
      name: 'code',
      title: 'ZIP code',
      type: 'string',
      description: 'Five-digit ZIP code.',
      validation: (rule) => rule.required().regex(/^\d{5}$/, { name: 'five digit ZIP code' }),
    }),
    defineField({ name: 'city', title: 'City', type: 'reference', to: [{ type: 'city' }] }),
    defineField({
      name: 'state',
      title: 'State',
      type: 'reference',
      to: [{ type: 'state' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'county', title: 'County', type: 'string' }),
    defineField({ name: 'latitude', title: 'Latitude', type: 'number' }),
    defineField({ name: 'longitude', title: 'Longitude', type: 'number' }),
    defineField({ name: 'timezone', title: 'Timezone', type: 'string' }),
    defineField({ name: 'population', title: 'Population', type: 'number' }),
    defineField({ name: 'isActive', title: 'Active', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'code', subtitle: 'city.name' },
  },
})
