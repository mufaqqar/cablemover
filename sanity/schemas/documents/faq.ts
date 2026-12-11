import { defineField, defineType } from 'sanity'
import { faqScopes, serviceCategories } from '../constants'

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({ name: 'question', title: 'Question', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'answer', title: 'Answer', type: 'text', rows: 5, validation: (rule) => rule.required() }),
    defineField({
      name: 'provider',
      title: 'Provider',
      type: 'reference',
      to: [{ type: 'provider' }],
      description: 'Leave empty for a global or location-scoped FAQ.',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: { list: [...serviceCategories] },
    }),
    defineField({
      name: 'scope',
      title: 'Scope',
      type: 'string',
      options: { list: [...faqScopes] },
      initialValue: 'global',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'scopeRef',
      title: 'Scope reference',
      type: 'string',
      description: 'A state or city slug when the scope is state or city.',
    }),
    defineField({ name: 'sortOrder', title: 'Sort order', type: 'number', initialValue: 0 }),
    defineField({ name: 'isActive', title: 'Active', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'question', subtitle: 'scope' },
  },
})
