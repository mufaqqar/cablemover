import { defineField, defineType } from 'sanity'

export const affiliateClick = defineType({
  name: 'affiliateClick',
  title: 'Affiliate click',
  type: 'document',
  fields: [
    defineField({
      name: 'affiliateLink',
      title: 'Affiliate link',
      type: 'reference',
      to: [{ type: 'affiliateLink' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'providerSlug', title: 'Provider slug', type: 'string' }),
    defineField({ name: 'category', title: 'Category', type: 'string' }),
    defineField({ name: 'zipCode', title: 'ZIP code', type: 'string' }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'state', title: 'State', type: 'string' }),
    defineField({ name: 'userAgent', title: 'User agent', type: 'string', readOnly: true }),
    defineField({ name: 'referrer', title: 'Referrer', type: 'string', readOnly: true }),
    defineField({ name: 'ipHash', title: 'IP hash', type: 'string', readOnly: true }),
    defineField({ name: 'createdAt', title: 'Created at', type: 'datetime', readOnly: true }),
  ],
  preview: {
    select: { title: 'providerSlug', subtitle: 'createdAt' },
    prepare({ title, subtitle }) {
      return { title: title || 'Affiliate click', subtitle }
    },
  },
})
