import { defineField, defineType } from 'sanity'

export const planFeature = defineType({
  name: 'planFeature',
  title: 'Plan feature',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'value',
      title: 'Value',
      type: 'string',
      description: 'Optional value, for example "Included" or "300 Mbps".',
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'value' },
  },
})
