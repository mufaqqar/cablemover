import { defineField, defineType } from 'sanity'
import { pricingStatuses } from '../constants'

export const priceHistory = defineType({
  name: 'priceHistory',
  title: 'Price history',
  type: 'document',
  fields: [
    defineField({
      name: 'plan',
      title: 'Plan',
      type: 'reference',
      to: [{ type: 'plan' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'provider',
      title: 'Provider',
      type: 'reference',
      to: [{ type: 'provider' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'promotionalPrice', title: 'Promotional price', type: 'number' }),
    defineField({ name: 'regularPrice', title: 'Regular price', type: 'number' }),
    defineField({ name: 'equipmentFee', title: 'Equipment fee', type: 'number' }),
    defineField({
      name: 'pricingStatus',
      title: 'Pricing status',
      type: 'string',
      options: { list: [...pricingStatuses] },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'sourceUrl', title: 'Source URL', type: 'url' }),
    defineField({ name: 'note', title: 'Note', type: 'text', rows: 3 }),
    defineField({
      name: 'recordedAt',
      title: 'Recorded at',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { plan: 'plan.name', price: 'promotionalPrice', recordedAt: 'recordedAt' },
    prepare({ plan, price, recordedAt }) {
      return {
        title: plan || 'Price snapshot',
        subtitle: [typeof price === 'number' ? `$${price}` : null, recordedAt].filter(Boolean).join(' · '),
      }
    },
  },
})
