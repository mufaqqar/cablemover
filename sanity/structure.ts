import type { StructureResolver } from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('CableMover content')
    .items([
      S.listItem()
        .title('Providers')
        .child(S.documentTypeList('provider').title('Providers')),
      S.listItem()
        .title('Plans')
        .child(S.documentTypeList('plan').title('Plans')),
      S.divider(),
      S.listItem()
        .title('States')
        .child(S.documentTypeList('state').title('States')),
      S.listItem()
        .title('Cities')
        .child(S.documentTypeList('city').title('Cities')),
      S.listItem()
        .title('ZIP codes')
        .child(S.documentTypeList('zipCode').title('ZIP codes')),
      S.listItem()
        .title('Provider coverage')
        .child(S.documentTypeList('providerCoverage').title('Provider coverage')),
      S.divider(),
      S.listItem()
        .title('Affiliate links')
        .child(S.documentTypeList('affiliateLink').title('Affiliate links')),
      S.listItem()
        .title('Affiliate clicks')
        .child(S.documentTypeList('affiliateClick').title('Affiliate clicks')),
      S.listItem()
        .title('Price history')
        .child(S.documentTypeList('priceHistory').title('Price history')),
      S.listItem()
        .title('FAQs')
        .child(S.documentTypeList('faq').title('FAQs')),
      S.divider(),
      S.listItem()
        .title('Admin users')
        .child(S.documentTypeList('adminUser').title('Admin users')),
    ])
