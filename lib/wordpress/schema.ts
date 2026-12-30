/**
 * Single source of truth for the WordPress content model used by CableMover.
 *
 * The export script reads this file to generate:
 *   - export/cablemover-data.json       (normalized data for the WP importer)
 *   - export/cablemover-wordpress.xml   (WXR 1.2 for Tools -> Import)
 *   - export/acf-field-groups.json      (ACF Pro Tools -> Import)
 *   - wordpress/cablemover-core/includes/acf-groups.php (PHP field registration)
 *
 * The WordPress plugin's GraphQL resolver uses the same field keys so the
 * Next.js frontend can consume WordPress through WPGraphQL without guessing
 * ACF field names.
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'url'
  | 'number'
  | 'true_false'
  | 'relationship'
  | 'repeater'

export type AcfField = {
  name: string
  label: string
  type: FieldType
  key: string
  /** For relationship fields: the target WordPress post type. */
  postType?: string
  /** For repeater fields: sub-fields (always label + value for plan features). */
  subFields?: { name: string; label: string; key: string; type: FieldType }[]
}

export type AcfGroup = {
  key: string
  title: string
  postType: string
  fields: AcfField[]
}

export type PostTypeDefinition = {
  name: string
  label: string
  singular: string
  plural: string
  graphqlSingle: string
  graphqlPlural: string
  menuIcon: string
  hasContent: boolean
  hasExcerpt: boolean
}

export type TaxonomyDefinition = {
  name: string
  label: string
  singular: string
  plural: string
  graphqlSingle: string
  graphqlPlural: string
  objectTypes: string[]
}

const fieldKey = (group: string, name: string) =>
  `field_cm_${group}_${name.replace(/([A-Z])/g, '_$1').toLowerCase()}`

export const POST_TYPES: PostTypeDefinition[] = [
  {
    name: 'cm_provider',
    label: 'Providers',
    singular: 'Provider',
    plural: 'Providers',
    graphqlSingle: 'CmProvider',
    graphqlPlural: 'CmProviders',
    menuIcon: 'dashicons-building',
    hasContent: true,
    hasExcerpt: true,
  },
  {
    name: 'cm_plan',
    label: 'Plans',
    singular: 'Plan',
    plural: 'Plans',
    graphqlSingle: 'CmPlan',
    graphqlPlural: 'CmPlans',
    menuIcon: 'dashicons-tickets-alt',
    hasContent: true,
    hasExcerpt: false,
  },
  {
    name: 'cm_state',
    label: 'States',
    singular: 'State',
    plural: 'States',
    graphqlSingle: 'CmState',
    graphqlPlural: 'CmStates',
    menuIcon: 'dashicons-location-alt',
    hasContent: false,
    hasExcerpt: false,
  },
  {
    name: 'cm_city',
    label: 'Cities',
    singular: 'City',
    plural: 'Cities',
    graphqlSingle: 'CmCity',
    graphqlPlural: 'CmCities',
    menuIcon: 'dashicons-location',
    hasContent: false,
    hasExcerpt: false,
  },
  {
    name: 'cm_zip',
    label: 'ZIP Codes',
    singular: 'ZIP Code',
    plural: 'ZIP Codes',
    graphqlSingle: 'CmZip',
    graphqlPlural: 'CmZips',
    menuIcon: 'dashicons-email-alt',
    hasContent: false,
    hasExcerpt: false,
  },
  {
    name: 'cm_coverage',
    label: 'Provider Coverage',
    singular: 'Coverage',
    plural: 'Coverage',
    graphqlSingle: 'CmCoverage',
    graphqlPlural: 'CmCoverages',
    menuIcon: 'dashicons-map',
    hasContent: false,
    hasExcerpt: false,
  },
  {
    name: 'cm_affiliate',
    label: 'Affiliate Links',
    singular: 'Affiliate Link',
    plural: 'Affiliate Links',
    graphqlSingle: 'CmAffiliate',
    graphqlPlural: 'CmAffiliates',
    menuIcon: 'dashicons-external',
    hasContent: false,
    hasExcerpt: false,
  },
  {
    name: 'cm_faq',
    label: 'FAQs',
    singular: 'FAQ',
    plural: 'FAQs',
    graphqlSingle: 'CmFaq',
    graphqlPlural: 'CmFaqs',
    menuIcon: 'dashicons-format-chat',
    hasContent: true,
    hasExcerpt: false,
  },
  {
    name: 'cm_price_history',
    label: 'Price History',
    singular: 'Price Snapshot',
    plural: 'Price History',
    graphqlSingle: 'CmPriceHistory',
    graphqlPlural: 'CmPriceHistories',
    menuIcon: 'dashicons-chart-line',
    hasContent: false,
    hasExcerpt: false,
  },
]

export const TAXONOMIES: TaxonomyDefinition[] = [
  {
    name: 'cm_service_category',
    label: 'Service Categories',
    singular: 'Service Category',
    plural: 'Service Categories',
    graphqlSingle: 'CmServiceCategory',
    graphqlPlural: 'CmServiceCategories',
    objectTypes: ['cm_provider', 'cm_plan', 'cm_affiliate', 'cm_faq'],
  },
  {
    name: 'cm_technology',
    label: 'Internet Technologies',
    singular: 'Internet Technology',
    plural: 'Internet Technologies',
    graphqlSingle: 'CmTechnology',
    graphqlPlural: 'CmTechnologies',
    objectTypes: ['cm_provider', 'cm_plan'],
  },
]

export const SERVICE_CATEGORIES = [
  { slug: 'internet', name: 'Internet' },
  { slug: 'tv', name: 'TV' },
  { slug: 'home_phone', name: 'Home Phone' },
  { slug: 'home_security', name: 'Home Security' },
]

export const TECHNOLOGIES = [
  { slug: 'fiber', name: 'Fiber' },
  { slug: 'cable', name: 'Cable' },
  { slug: 'dsl', name: 'DSL' },
  { slug: 'fixed_wireless', name: 'Fixed Wireless' },
  { slug: 'five_g_home', name: '5G Home' },
  { slug: 'satellite', name: 'Satellite' },
]

export const PRICING_STATUSES = [
  'VERIFIED',
  'NEEDS_REVIEW',
  'EXPIRED',
  'UNAVAILABLE',
]

function makeFields(
  group: string,
  defs: Array<
    Omit<AcfField, 'key'> & { key?: string }
  >,
): AcfField[] {
  return defs.map((def) => ({ ...def, key: def.key ?? fieldKey(group, def.name) }))
}

export const ACF_GROUPS: AcfGroup[] = [
  {
    key: 'group_cm_provider',
    title: 'Provider Details',
    postType: 'cm_provider',
    fields: makeFields('provider', [
      { name: 'shortDescription', label: 'Short Description', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'logoUrl', label: 'Logo URL', type: 'text' },
      { name: 'officialWebsite', label: 'Official Website', type: 'url' },
      { name: 'supportPhone', label: 'Support Phone', type: 'text' },
      { name: 'supportUrl', label: 'Support URL', type: 'url' },
      { name: 'serviceTypes', label: 'Service Types (one per line)', type: 'textarea' },
      { name: 'features', label: 'Features (one per line)', type: 'textarea' },
      { name: 'pros', label: 'Pros (one per line)', type: 'textarea' },
      { name: 'cons', label: 'Cons (one per line)', type: 'textarea' },
      { name: 'coverageStates', label: 'Coverage States (one per line)', type: 'textarea' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
    ]),
  },
  {
    key: 'group_cm_plan',
    title: 'Plan Details',
    postType: 'cm_plan',
    fields: makeFields('plan', [
      { name: 'provider', label: 'Provider', type: 'relationship', postType: 'cm_provider' },
      { name: 'category', label: 'Service Category', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'downloadSpeedMbps', label: 'Download Speed (Mbps)', type: 'number' },
      { name: 'uploadSpeedMbps', label: 'Upload Speed (Mbps)', type: 'number' },
      { name: 'technology', label: 'Technology', type: 'text' },
      { name: 'dataCapGb', label: 'Data Cap (GB)', type: 'number' },
      { name: 'isUnlimitedData', label: 'Unlimited Data', type: 'true_false' },
      { name: 'channelCount', label: 'Channel Count', type: 'number' },
      { name: 'hasSports', label: 'Sports Channels', type: 'true_false' },
      { name: 'hasLocalChannels', label: 'Local Channels', type: 'true_false' },
      { name: 'hasPremiumChannels', label: 'Premium Channels', type: 'true_false' },
      { name: 'hasDvr', label: 'DVR Included', type: 'true_false' },
      { name: 'dvrStorageHours', label: 'DVR Storage (Hours)', type: 'number' },
      { name: 'simultaneousStreams', label: 'Simultaneous Streams', type: 'number' },
      { name: 'streamingAvailable', label: 'Streaming Available', type: 'true_false' },
      { name: 'hasUnlimitedCalling', label: 'Unlimited Calling', type: 'true_false' },
      { name: 'hasInternationalCalling', label: 'International Calling', type: 'true_false' },
      { name: 'phoneType', label: 'Phone Type', type: 'text' },
      { name: 'monitoringPrice', label: 'Monitoring Price', type: 'number' },
      { name: 'equipmentCost', label: 'Equipment Cost', type: 'number' },
      { name: 'installationCost', label: 'Installation Cost', type: 'number' },
      { name: 'hasProfessionalMonitoring', label: 'Professional Monitoring', type: 'true_false' },
      { name: 'hasSelfMonitoring', label: 'Self Monitoring', type: 'true_false' },
      { name: 'hasCameras', label: 'Cameras', type: 'true_false' },
      { name: 'hasDoorSensors', label: 'Door Sensors', type: 'true_false' },
      { name: 'hasMotionSensors', label: 'Motion Sensors', type: 'true_false' },
      { name: 'hasSmartHomeIntegration', label: 'Smart Home Integration', type: 'true_false' },
      { name: 'hasMobileApp', label: 'Mobile App', type: 'true_false' },
      { name: 'contractMonths', label: 'Contract Length (Months)', type: 'number' },
      { name: 'cancellationTerms', label: 'Cancellation Terms', type: 'textarea' },
      { name: 'trialPeriodDays', label: 'Trial Period (Days)', type: 'number' },
      { name: 'promotionalPrice', label: 'Promotional Price', type: 'number' },
      { name: 'regularPrice', label: 'Regular Price', type: 'number' },
      { name: 'priceAfterPromo', label: 'Price After Promo', type: 'number' },
      { name: 'promotionDurationMonths', label: 'Promotion Duration (Months)', type: 'number' },
      { name: 'equipmentFee', label: 'Equipment Fee', type: 'number' },
      { name: 'equipmentFeeNote', label: 'Equipment Fee Note', type: 'text' },
      { name: 'installationFee', label: 'Installation Fee', type: 'number' },
      { name: 'installationFeeNote', label: 'Installation Fee Note', type: 'text' },
      { name: 'earlyTerminationFee', label: 'Early Termination Fee', type: 'number' },
      { name: 'taxesAndFeesNote', label: 'Taxes and Fees Note', type: 'text' },
      { name: 'autopayDiscount', label: 'Autopay Discount', type: 'number' },
      { name: 'bundleDiscountNote', label: 'Bundle Discount Note', type: 'text' },
      { name: 'newCustomerOnly', label: 'New Customers Only', type: 'true_false' },
      { name: 'contractRequired', label: 'Contract Required', type: 'true_false' },
      { name: 'pricingStatus', label: 'Pricing Status', type: 'text' },
      { name: 'lastVerifiedAt', label: 'Last Verified At', type: 'text' },
      { name: 'sourceUrl', label: 'Source URL', type: 'url' },
      { name: 'availabilityNote', label: 'Availability Note', type: 'textarea' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
      { name: 'sortOrder', label: 'Sort Order', type: 'number' },
      {
        name: 'features',
        label: 'Features',
        type: 'repeater',
        key: 'field_cm_plan_features',
        subFields: [
          { name: 'label', label: 'Label', key: 'field_cm_plan_features_label', type: 'text' },
          { name: 'value', label: 'Value', key: 'field_cm_plan_features_value', type: 'text' },
        ],
      },
    ]),
  },
  {
    key: 'group_cm_state',
    title: 'State Details',
    postType: 'cm_state',
    fields: makeFields('state', [
      { name: 'code', label: 'State Code', type: 'text' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
    ]),
  },
  {
    key: 'group_cm_city',
    title: 'City Details',
    postType: 'cm_city',
    fields: makeFields('city', [
      { name: 'state', label: 'State', type: 'relationship', postType: 'cm_state' },
      { name: 'county', label: 'County', type: 'text' },
      { name: 'population', label: 'Population', type: 'number' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
    ]),
  },
  {
    key: 'group_cm_zip',
    title: 'ZIP Code Details',
    postType: 'cm_zip',
    fields: makeFields('zip', [
      { name: 'code', label: 'ZIP Code', type: 'text' },
      { name: 'city', label: 'City', type: 'relationship', postType: 'cm_city' },
      { name: 'state', label: 'State', type: 'relationship', postType: 'cm_state' },
      { name: 'county', label: 'County', type: 'text' },
      { name: 'latitude', label: 'Latitude', type: 'number' },
      { name: 'longitude', label: 'Longitude', type: 'number' },
      { name: 'timezone', label: 'Timezone', type: 'text' },
      { name: 'population', label: 'Population', type: 'number' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
    ]),
  },
  {
    key: 'group_cm_coverage',
    title: 'Coverage Details',
    postType: 'cm_coverage',
    fields: makeFields('coverage', [
      { name: 'provider', label: 'Provider', type: 'relationship', postType: 'cm_provider' },
      { name: 'state', label: 'State', type: 'relationship', postType: 'cm_state' },
      { name: 'city', label: 'City', type: 'relationship', postType: 'cm_city' },
      { name: 'zipCode', label: 'ZIP Code', type: 'relationship', postType: 'cm_zip' },
      { name: 'level', label: 'Level', type: 'text' },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
      { name: 'sourceUrl', label: 'Source URL', type: 'url' },
      { name: 'lastVerifiedAt', label: 'Last Verified At', type: 'text' },
    ]),
  },
  {
    key: 'group_cm_affiliate',
    title: 'Affiliate Link Details',
    postType: 'cm_affiliate',
    fields: makeFields('affiliate', [
      { name: 'provider', label: 'Provider', type: 'relationship', postType: 'cm_provider' },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'label', label: 'Label', type: 'text' },
      { name: 'affiliateUrl', label: 'Affiliate URL', type: 'url' },
      { name: 'directUrl', label: 'Direct URL', type: 'url' },
      { name: 'trackingId', label: 'Tracking ID', type: 'text' },
      { name: 'campaignId', label: 'Campaign ID', type: 'text' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
    ]),
  },
  {
    key: 'group_cm_faq',
    title: 'FAQ Details',
    postType: 'cm_faq',
    fields: makeFields('faq', [
      { name: 'question', label: 'Question', type: 'text' },
      { name: 'answer', label: 'Answer', type: 'textarea' },
      { name: 'provider', label: 'Provider', type: 'relationship', postType: 'cm_provider' },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'scope', label: 'Scope', type: 'text' },
      { name: 'scopeRef', label: 'Scope Reference', type: 'text' },
      { name: 'sortOrder', label: 'Sort Order', type: 'number' },
      { name: 'isActive', label: 'Active', type: 'true_false' },
    ]),
  },
  {
    key: 'group_cm_price_history',
    title: 'Price History Details',
    postType: 'cm_price_history',
    fields: makeFields('price_history', [
      { name: 'plan', label: 'Plan', type: 'relationship', postType: 'cm_plan' },
      { name: 'provider', label: 'Provider', type: 'relationship', postType: 'cm_provider' },
      { name: 'promotionalPrice', label: 'Promotional Price', type: 'number' },
      { name: 'regularPrice', label: 'Regular Price', type: 'number' },
      { name: 'equipmentFee', label: 'Equipment Fee', type: 'number' },
      { name: 'pricingStatus', label: 'Pricing Status', type: 'text' },
      { name: 'sourceUrl', label: 'Source URL', type: 'url' },
      { name: 'note', label: 'Note', type: 'textarea' },
      { name: 'recordedAt', label: 'Recorded At', type: 'text' },
    ]),
  },
  {
    key: 'group_cm_article',
    title: 'Article Details',
    postType: 'post',
    fields: makeFields('article', [
      { name: 'articleImage', label: 'Hero Image URL', type: 'text' },
      { name: 'sourceUrl', label: 'Original Source URL', type: 'url' },
      { name: 'readingTime', label: 'Reading Time (Minutes)', type: 'number' },
      { name: 'wordCount', label: 'Word Count', type: 'number' },
      { name: 'headingsJson', label: 'Headings (JSON)', type: 'textarea' },
    ]),
  },
]

export function acfField(group: string, name: string): string {
  const found = ACF_GROUPS.find((g) => g.postType === group || g.key === `group_cm_${group}`)?.fields.find(
    (f) => f.name === name,
  )
  if (!found) throw new Error(`Unknown ACF field: ${group}.${name}`)
  return found.key
}
