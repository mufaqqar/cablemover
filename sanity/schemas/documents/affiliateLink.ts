import { defineField, defineType } from 'sanity'
import { serviceCategories } from '../constants'

export const affiliateLink = defineType({
  name: 'affiliateLink',
  title: 'Affiliate link',
  type: 'document',
  fields: [
    defineField({
      name: 'provider',
      title: 'Provider',
      type: 'reference',
      to: [{ type: 'provider' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: { list: [...serviceCategories] },
    }),
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      initialValue: 'Check Availability',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'affiliateUrl', title: 'Affiliate URL', type: 'url' }),
    defineField({ name: 'directUrl', title: 'Direct URL', type: 'url' }),
    defineField({ name: 'trackingId', title: 'Tracking ID', type: 'string' }),
    defineField({ name: 'campaignId', title: 'Campaign ID', type: 'string' }),
    defineField({ name: 'isActive', title: 'Active', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'label', provider: 'provider.name', category: 'category' },
    prepare({ title, provider, category }) {
      return { title, subtitle: [provider, category].filter(Boolean).join(' · ') }
    },
  },
})
