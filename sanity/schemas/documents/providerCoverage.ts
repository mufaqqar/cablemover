import { defineField, defineType } from 'sanity'
import { availabilityLevels, serviceCategories } from '../constants'

export const providerCoverage = defineType({
  name: 'providerCoverage',
  title: 'Provider coverage',
  type: 'document',
  fields: [
    defineField({
      name: 'provider',
      title: 'Provider',
      type: 'reference',
      to: [{ type: 'provider' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'state', title: 'State', type: 'reference', to: [{ type: 'state' }] }),
    defineField({ name: 'city', title: 'City', type: 'reference', to: [{ type: 'city' }] }),
    defineField({ name: 'zipCode', title: 'ZIP code', type: 'reference', to: [{ type: 'zipCode' }] }),
    defineField({
      name: 'level',
      title: 'Availability level',
      type: 'string',
      options: { list: [...availabilityLevels] },
      initialValue: 'STATE',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: { list: [...serviceCategories] },
      description: 'Leave empty when coverage applies to every category.',
    }),
    defineField({ name: 'notes', title: 'Notes', type: 'text', rows: 3 }),
    defineField({ name: 'sourceUrl', title: 'Source URL', type: 'url' }),
    defineField({ name: 'lastVerifiedAt', title: 'Last verified at', type: 'datetime' }),
  ],
  preview: {
    select: {
      provider: 'provider.name',
      level: 'level',
      state: 'state.code',
      city: 'city.name',
      zip: 'zipCode.code',
    },
    prepare({ provider, level, state, city, zip }) {
      return {
        title: provider || 'Coverage',
        subtitle: [level, city, state, zip].filter(Boolean).join(' · '),
      }
    },
  },
})
