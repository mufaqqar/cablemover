import { defineField, defineType } from 'sanity'
import { adminRoles } from '../constants'

export const adminUser = defineType({
  name: 'adminUser',
  title: 'Admin user',
  type: 'document',
  fields: [
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (rule) => rule.required().email(),
    }),
    defineField({ name: 'name', title: 'Name', type: 'string' }),
    defineField({
      name: 'passwordHash',
      title: 'Password hash',
      type: 'string',
      hidden: true,
      readOnly: true,
      description: 'Managed by the seed or admin provisioning script. Never store plaintext passwords.',
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      options: { list: [...adminRoles] },
      initialValue: 'ADMIN',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'isActive', title: 'Active', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'email', subtitle: 'role' },
  },
})
