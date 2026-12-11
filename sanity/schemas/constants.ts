import { defineField } from 'sanity'

export const serviceCategories = [
  { title: 'Internet', value: 'INTERNET' },
  { title: 'TV', value: 'TV' },
  { title: 'Home Phone', value: 'HOME_PHONE' },
  { title: 'Home Security', value: 'HOME_SECURITY' },
] as const

export const internetTechnologies = [
  { title: 'Fiber', value: 'FIBER' },
  { title: 'Cable', value: 'CABLE' },
  { title: 'DSL', value: 'DSL' },
  { title: 'Fixed Wireless', value: 'FIXED_WIRELESS' },
  { title: '5G Home', value: 'FIVE_G_HOME' },
  { title: 'Satellite', value: 'SATELLITE' },
] as const

export const pricingStatuses = [
  { title: 'Verified', value: 'VERIFIED' },
  { title: 'Needs review', value: 'NEEDS_REVIEW' },
  { title: 'Expired', value: 'EXPIRED' },
  { title: 'Unavailable', value: 'UNAVAILABLE' },
] as const

export const availabilityLevels = [
  { title: 'ZIP code', value: 'ZIP' },
  { title: 'City', value: 'CITY' },
  { title: 'State', value: 'STATE' },
  { title: 'Address required', value: 'ADDRESS_REQUIRED' },
] as const

export const adminRoles = [
  { title: 'Admin', value: 'ADMIN' },
  { title: 'Editor', value: 'EDITOR' },
] as const

export const faqScopes = [
  { title: 'Global', value: 'global' },
  { title: 'Provider', value: 'provider' },
  { title: 'Category', value: 'category' },
  { title: 'State', value: 'state' },
  { title: 'City', value: 'city' },
] as const

export const slugField = (source = 'name', group?: string) =>
  defineField({
    name: 'slug',
    title: 'Slug',
    type: 'slug',
    options: { source, maxLength: 96 },
    group,
    validation: (rule) => rule.required(),
  })
