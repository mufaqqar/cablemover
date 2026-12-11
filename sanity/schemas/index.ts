import { planFeature } from './objects/planFeature'
import { adminUser } from './documents/adminUser'
import { affiliateClick } from './documents/affiliateClick'
import { affiliateLink } from './documents/affiliateLink'
import { city } from './documents/city'
import { faq } from './documents/faq'
import { plan } from './documents/plan'
import { priceHistory } from './documents/priceHistory'
import { provider } from './documents/provider'
import { providerCoverage } from './documents/providerCoverage'
import { state } from './documents/state'
import { zipCode } from './documents/zipCode'

export const schemaTypes = [
  provider,
  plan,
  planFeature,
  state,
  city,
  zipCode,
  providerCoverage,
  affiliateLink,
  affiliateClick,
  priceHistory,
  faq,
  adminUser,
]
