export type PlanSeed = {
  name: string; slug: string; category: 'INTERNET'|'TV'|'HOME_PHONE'|'HOME_SECURITY';
  description?: string;
  downloadSpeedMbps?: number; uploadSpeedMbps?: number; technology?: 'FIBER'|'CABLE'|'DSL'|'FIXED_WIRELESS'|'FIVE_G_HOME'|'SATELLITE';
  dataCapGb?: number | null; isUnlimitedData?: boolean;
  channelCount?: number; hasSports?: boolean; hasLocalChannels?: boolean; hasPremiumChannels?: boolean; hasDvr?: boolean; dvrStorageHours?: number; simultaneousStreams?: number; streamingAvailable?: boolean;
  hasUnlimitedCalling?: boolean; hasInternationalCalling?: boolean; phoneType?: string;
  monitoringPrice?: number; equipmentCost?: number; installationCost?: number; hasProfessionalMonitoring?: boolean; hasSelfMonitoring?: boolean; hasCameras?: boolean; hasDoorSensors?: boolean; hasMotionSensors?: boolean; hasSmartHomeIntegration?: boolean; hasMobileApp?: boolean; contractMonths?: number; cancellationTerms?: string; trialPeriodDays?: number;
  promotionalPrice?: number | null; regularPrice?: number | null; priceAfterPromo?: number | null; promotionDurationMonths?: number | null;
  equipmentFee?: number | null; equipmentFeeNote?: string; installationFee?: number | null; installationFeeNote?: string;
  contractRequired?: boolean; earlyTerminationFee?: number | null; taxesAndFeesNote?: string; autopayDiscount?: number | null; bundleDiscountNote?: string; newCustomerOnly?: boolean;
  availabilityNote?: string; pricingStatus?: 'VERIFIED'|'NEEDS_REVIEW'|'EXPIRED'|'UNAVAILABLE'; lastVerifiedAt?: string | null; sourceUrl?: string;
}
export type ProviderSeed = {
  name: string; slug: string; description: string; shortDescription: string; logoUrl: string; officialWebsite: string; supportPhone?: string;
  serviceTypes: string[]; internetTechnologies: ('FIBER'|'CABLE'|'DSL'|'FIXED_WIRELESS'|'FIVE_G_HOME'|'SATELLITE')[];
  categories: ('INTERNET'|'TV'|'HOME_PHONE'|'HOME_SECURITY')[]; features: string[]; pros: string[]; cons: string[];
  coverageStates: string[]; // state codes
  plans: PlanSeed[];
}

export const providers: ProviderSeed[] = [
  {
    name: 'Xfinity', slug: 'xfinity', shortDescription: 'Nationwide cable internet, TV, mobile, and home security from Comcast.',
    description: 'Xfinity, from Comcast, is one of the largest cable internet and TV providers in the United States. It offers a wide range of internet speeds, TV packages, home phone, and Xfinity Home security services across many states. Availability and pricing vary by address.',
    logoUrl: '/logos/xfinity.svg', officialWebsite: 'https://www.xfinity.com', supportPhone: '1-800-XFINITY',
    serviceTypes: ['Internet','TV','Home Phone','Home Security','Mobile'], internetTechnologies: ['CABLE','FIBER'],
    categories: ['INTERNET','TV','HOME_PHONE','HOME_SECURITY'],
    features: ['Wide availability','Fast cable speeds','xFi gateway','Peacock included with some plans','Bundle options'],
    pros: ['Large coverage footprint','Very fast top speeds in many areas','Bundling options'],
    cons: ['Prices may increase after promo period','Equipment fees may apply','Availability/pricing varies by address'],
    coverageStates: ['AL','AZ','AR','CA','CO','CT','DE','DC','FL','GA','IL','IN','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','NH','NJ','NM','NY','NC','OH','OR','PA','SC','TN','TX','UT','VA','WA','WV','WI'],
    plans: [
      { name:'Connect', slug:'xfinity-connect', category:'INTERNET', downloadSpeedMbps:150, uploadSpeedMbps:10, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:30, regularPrice:null, priceAfterPromo:null, promotionDurationMonths:12, equipmentFee:15, equipmentFeeNote:'xFi Gateway rental (optional; own modem allowed)', installationFee:null, contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/internet-service', availabilityNote:'Pricing and availability vary by address. Confirm on Xfinity.com.' },
      { name:'Connect More', slug:'xfinity-connect-more', category:'INTERNET', downloadSpeedMbps:300, uploadSpeedMbps:10, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:55, regularPrice:null, promotionDurationMonths:12, equipmentFee:15, equipmentFeeNote:'xFi Gateway rental (optional)', contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/internet-service', availabilityNote:'Pricing and availability vary by address.' },
      { name:'Fast', slug:'xfinity-fast', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:10, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:65, regularPrice:null, promotionDurationMonths:12, equipmentFee:15, equipmentFeeNote:'xFi Gateway rental (optional)', contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/internet-service', availabilityNote:'Pricing and availability vary by address.' },
      { name:'Gigabit', slug:'xfinity-gigabit', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:20, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:80, regularPrice:null, promotionDurationMonths:12, equipmentFee:15, equipmentFeeNote:'xFi Gateway rental (optional)', contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/internet-service', availabilityNote:'Pricing and availability vary by address.' },
      { name:'Gigabit Extra (Fiber areas)', slug:'xfinity-gigabit-extra', category:'INTERNET', downloadSpeedMbps:1200, uploadSpeedMbps:35, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:95, regularPrice:null, promotionDurationMonths:12, equipmentFee:15, equipmentFeeNote:'xFi Gateway rental (optional)', contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/internet-service', availabilityNote:'Availability varies by address; fiber areas may differ.' },
      { name:'Xfinity TV Popular', slug:'xfinity-tv-popular', category:'TV', channelCount:125, hasSports:true, hasLocalChannels:true, hasDvr:true, dvrStorageHours:20, streamingAvailable:true, promotionalPrice:90, regularPrice:null, promotionDurationMonths:12, equipmentFee:10, equipmentFeeNote:'TV box fee may apply', contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/digital-cable-tv', availabilityNote:'Channel lineup and pricing vary by market.' },
      { name:'Xfinity TV Ultimate', slug:'xfinity-tv-ultimate', category:'TV', channelCount:185, hasSports:true, hasLocalChannels:true, hasPremiumChannels:true, hasDvr:true, dvrStorageHours:20, streamingAvailable:true, promotionalPrice:115, regularPrice:null, promotionDurationMonths:12, equipmentFee:10, equipmentFeeNote:'TV box fee may apply', contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/digital-cable-tv', availabilityNote:'Channel lineup and pricing vary by market.' },
      { name:'Xfinity Voice Unlimited', slug:'xfinity-voice-unlimited', category:'HOME_PHONE', hasUnlimitedCalling:true, hasInternationalCalling:false, phoneType:'voip', promotionalPrice:30, regularPrice:null, contractRequired:false, equipmentFee:0, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/home-phone-services', availabilityNote:'Requires Xfinity internet in many areas.' },
      { name:'Xfinity Home Self Protection', slug:'xfinity-home-self-protection', category:'HOME_SECURITY', monitoringPrice:10, equipmentCost:null, hasProfessionalMonitoring:false, hasSelfMonitoring:true, hasCameras:true, hasDoorSensors:true, hasMotionSensors:true, hasSmartHomeIntegration:true, hasMobileApp:true, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.xfinity.com/learn/home-security', availabilityNote:'Equipment and availability vary.' },
    ]
  },
  {
    name: 'Spectrum', slug: 'spectrum', shortDescription: 'Cable internet, TV, and phone service with no contracts from Charter.',
    description: 'Spectrum (Charter Communications) provides cable internet, TV, and home phone service across 41 states. Spectrum is known for no-contract plans, unlimited data on internet plans, and wide availability.',
    logoUrl: '/logos/spectrum.svg', officialWebsite: 'https://www.spectrum.com', supportPhone: '1-855-707-7328',
    serviceTypes: ['Internet','TV','Home Phone','Mobile'], internetTechnologies: ['CABLE','FIBER'],
    categories: ['INTERNET','TV','HOME_PHONE'],
    features: ['No contracts','Unlimited data','Free modem','Wide availability','Bundle discounts'],
    pros: ['No annual contracts','Unlimited internet data','Simple plan lineup'],
    cons: ['Upload speeds lower than fiber','Promo pricing increases after term','Not available everywhere'],
    coverageStates: ['AL','AZ','CA','CO','CT','FL','GA','HI','ID','IL','IN','KS','KY','LA','ME','MD','MA','MI','MN','MO','MT','NE','NV','NH','NJ','NM','NY','NC','OH','OR','PA','SC','TN','TX','UT','VT','VA','WA','WV','WI','WY'],
    plans: [
      { name:'Internet Advantage', slug:'spectrum-internet-advantage', category:'INTERNET', downloadSpeedMbps:100, uploadSpeedMbps:10, technology:'CABLE', isUnlimitedData:true, promotionalPrice:30, regularPrice:null, promotionDurationMonths:12, equipmentFee:0, equipmentFeeNote:'Modem included; WiFi router may cost extra', installationFee:null, contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.spectrum.com/internet', availabilityNote:'Pricing varies by market; confirm on Spectrum.com.' },
      { name:'Internet Premier', slug:'spectrum-internet-premier', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:20, technology:'CABLE', isUnlimitedData:true, promotionalPrice:50, regularPrice:null, promotionDurationMonths:12, equipmentFee:0, equipmentFeeNote:'Modem included; WiFi router may cost extra', installationFee:null, contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.spectrum.com/internet', availabilityNote:'Pricing varies by market.' },
      { name:'Internet Gig', slug:'spectrum-internet-gig', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:35, technology:'CABLE', isUnlimitedData:true, promotionalPrice:70, regularPrice:null, promotionDurationMonths:12, equipmentFee:0, equipmentFeeNote:'Modem included; WiFi router may cost extra', installationFee:null, contractRequired:false, newCustomerOnly:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.spectrum.com/internet', availabilityNote:'Pricing varies by market.' },
      { name:'Spectrum TV Select Signature', slug:'spectrum-tv-select-signature', category:'TV', channelCount:150, hasSports:true, hasLocalChannels:true, hasDvr:true, streamingAvailable:true, promotionalPrice:95, regularPrice:null, promotionDurationMonths:12, contractRequired:false, equipmentFee:null, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.spectrum.com/cable-tv', availabilityNote:'Channel lineup varies by area.' },
      { name:'Spectrum TV Select Plus', slug:'spectrum-tv-select-plus', category:'TV', channelCount:160, hasSports:true, hasLocalChannels:true, hasDvr:true, streamingAvailable:true, promotionalPrice:105, regularPrice:null, promotionDurationMonths:12, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.spectrum.com/cable-tv', availabilityNote:'Channel lineup varies by area.' },
      { name:'Spectrum Voice', slug:'spectrum-voice', category:'HOME_PHONE', hasUnlimitedCalling:true, hasInternationalCalling:false, phoneType:'voip', promotionalPrice:20, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.spectrum.com/home-phone', availabilityNote:'Usually best priced as part of a bundle.' },
    ]
  },
  {
    name: 'AT&T Fiber', slug: 'att', shortDescription: 'Fiber and wireless internet plus TV/phone options from AT&T.',
    description: 'AT&T offers AT&T Fiber in many metro areas and AT&T Internet (DSL/fixed wireless) in other locations. AT&T also offers wireless home internet and bundles with DIRECTV. Fiber plans are known for symmetrical speeds and no annual contracts.',
    logoUrl: '/logos/att.svg', officialWebsite: 'https://www.att.com', supportPhone: '1-800-288-2020',
    serviceTypes: ['Internet','Home Phone','Wireless'], internetTechnologies: ['FIBER','DSL','FIXED_WIRELESS'],
    categories: ['INTERNET','HOME_PHONE'],
    features: ['Symmetrical fiber speeds','No annual contract on fiber','No data caps on fiber','Bundle with wireless'],
    pros: ['Excellent fiber performance','Straightforward pricing','No data caps on fiber plans'],
    cons: ['Fiber availability is limited by address','Legacy DSL is slower','Pricing varies by market'],
    coverageStates: ['AL','AR','AZ','CA','FL','GA','IL','IN','KS','KY','LA','MI','MO','MS','NC','NV','OH','OK','SC','TN','TX','WI'],
    plans: [
      { name:'AT&T Fiber 300', slug:'att-fiber-300', category:'INTERNET', downloadSpeedMbps:300, uploadSpeedMbps:300, technology:'FIBER', isUnlimitedData:true, promotionalPrice:55, regularPrice:null, promotionDurationMonths:12, equipmentFee:0, equipmentFeeNote:'Gateway included', installationFee:0, contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.att.com/internet/fiber/', availabilityNote:'Fiber availability is address-specific.' },
      { name:'AT&T Fiber 500', slug:'att-fiber-500', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:500, technology:'FIBER', isUnlimitedData:true, promotionalPrice:65, regularPrice:null, promotionDurationMonths:12, equipmentFee:0, equipmentFeeNote:'Gateway included', installationFee:0, contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.att.com/internet/fiber/', availabilityNote:'Fiber availability is address-specific.' },
      { name:'AT&T Fiber 1 Gig', slug:'att-fiber-1-gig', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:1000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:80, regularPrice:null, promotionDurationMonths:12, equipmentFee:0, equipmentFeeNote:'Gateway included', installationFee:0, contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.att.com/internet/fiber/', availabilityNote:'Fiber availability is address-specific.' },
      { name:'AT&T Home Phone Unlimited', slug:'att-home-phone-unlimited', category:'HOME_PHONE', hasUnlimitedCalling:true, hasInternationalCalling:false, phoneType:'landline', promotionalPrice:45, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.att.com/home-phone/', availabilityNote:'Availability varies by area.' },
    ]
  },
  {
    name: 'Verizon Fios', slug: 'verizon-fios', shortDescription: '100% fiber-optic internet and TV in the Northeast and Mid-Atlantic.',
    description: 'Verizon Fios delivers fiber-optic internet and TV service with symmetrical upload and download speeds. It is available in select Northeast and Mid-Atlantic markets.',
    logoUrl: '/logos/verizon-fios.svg', officialWebsite: 'https://www.verizon.com/home/internet/fios-fastest-internet/', supportPhone: '1-800-VERIZON',
    serviceTypes: ['Internet','TV','Home Phone'], internetTechnologies: ['FIBER'],
    categories: ['INTERNET','TV','HOME_PHONE'],
    features: ['100% fiber','Symmetrical speeds','No annual contracts','Reliable performance'],
    pros: ['Excellent upload speeds','Reliable fiber network','No annual contracts'],
    cons: ['Limited geographic footprint','Equipment/router fees may apply','Promo pricing varies'],
    coverageStates: ['CT','DE','DC','MD','MA','NJ','NY','PA','RI','VA'],
    plans: [
      { name:'Fios 300 Mbps', slug:'verizon-fios-300', category:'INTERNET', downloadSpeedMbps:300, uploadSpeedMbps:300, technology:'FIBER', isUnlimitedData:true, promotionalPrice:49.99, regularPrice:null, promotionDurationMonths:null, equipmentFee:0, equipmentFeeNote:'Router rental optional', contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/internet/fios-fastest-internet/', availabilityNote:'Address-specific availability.' },
      { name:'Fios 500 Mbps', slug:'verizon-fios-500', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:500, technology:'FIBER', isUnlimitedData:true, promotionalPrice:74.99, regularPrice:null, equipmentFee:0, contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/internet/fios-fastest-internet/', availabilityNote:'Address-specific availability.' },
      { name:'Fios 1 Gig', slug:'verizon-fios-1-gig', category:'INTERNET', downloadSpeedMbps:940, uploadSpeedMbps:880, technology:'FIBER', isUnlimitedData:true, promotionalPrice:89.99, regularPrice:null, equipmentFee:0, contractRequired:false, autopayDiscount:10, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/internet/fios-fastest-internet/', availabilityNote:'Address-specific availability.' },
      { name:'Fios TV Your Fios TV', slug:'verizon-fios-tv-your', category:'TV', channelCount:125, hasSports:true, hasLocalChannels:true, hasDvr:true, streamingAvailable:true, promotionalPrice:85, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/fios-tv/', availabilityNote:'Channel lineup varies by market.' },
      { name:'Verizon Home Phone', slug:'verizon-home-phone', category:'HOME_PHONE', hasUnlimitedCalling:true, hasInternationalCalling:false, phoneType:'landline', promotionalPrice:35, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/phone/', availabilityNote:'Availability varies by area.' },
    ]
  },
  {
    name: 'Verizon 5G Home Internet', slug: 'verizon-5g-home', shortDescription: 'Wireless 5G home internet with simple pricing from Verizon.',
    description: 'Verizon 5G Home Internet uses Verizon\'s 5G/4G LTE network to deliver home broadband without cable installation. Plans are simple with no annual contracts and equipment included.',
    logoUrl: '/logos/verizon-5g.svg', officialWebsite: 'https://www.verizon.com/home/internet/5g/', supportPhone: '1-800-VERIZON',
    serviceTypes: ['Internet'], internetTechnologies: ['FIVE_G_HOME','FIXED_WIRELESS'],
    categories: ['INTERNET'],
    features: ['No annual contract','Equipment included','Self-setup options','Mobile bundle discounts'],
    pros: ['Simple setup','No data caps advertised','Discounts with qualifying mobile plans'],
    cons: ['Speeds vary by location and signal','Not available everywhere','Upload speeds lower than fiber'],
    coverageStates: ['AL','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','NE','NV','NH','NJ','NM','NY','NC','OH','OK','OR','PA','RI','SC','TN','TX','UT','VT','VA','WA','WV','WI'],
    plans: [
      { name:'Verizon 5G Home', slug:'verizon-5g-home-plan', category:'INTERNET', downloadSpeedMbps:300, uploadSpeedMbps:20, technology:'FIVE_G_HOME', isUnlimitedData:true, promotionalPrice:50, regularPrice:60, equipmentFee:0, equipmentFeeNote:'Router included', contractRequired:false, autopayDiscount:5, bundleDiscountNote:'Discounts available with qualifying Verizon mobile plans.', pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/internet/5g/', availabilityNote:'Availability depends on 5G coverage at address.' },
      { name:'Verizon 5G Home Plus', slug:'verizon-5g-home-plus', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:75, technology:'FIVE_G_HOME', isUnlimitedData:true, promotionalPrice:70, regularPrice:80, equipmentFee:0, equipmentFeeNote:'Router included', contractRequired:false, autopayDiscount:5, bundleDiscountNote:'Discounts available with qualifying Verizon mobile plans.', pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.verizon.com/home/internet/5g/', availabilityNote:'Availability depends on 5G Ultra Wideband coverage at address.' },
    ]
  },
  {
    name: 'T-Mobile 5G Home Internet', slug: 't-mobile-home-internet', shortDescription: 'Simple 5G home internet with no annual contract from T-Mobile.',
    description: 'T-Mobile 5G Home Internet delivers home broadband over T-Mobile\'s 5G network. It features straightforward pricing, no annual contract, and easy self-installation where available.',
    logoUrl: '/logos/t-mobile.svg', officialWebsite: 'https://www.t-mobile.com/home-internet', supportPhone: '1-800-T-MOBILE',
    serviceTypes: ['Internet'], internetTechnologies: ['FIVE_G_HOME','FIXED_WIRELESS'],
    categories: ['INTERNET'],
    features: ['No annual contract','Easy setup','Price lock options on some plans','Unlimited data'],
    pros: ['Simple pricing','No annual contract','Wide 5G footprint'],
    cons: ['Speeds vary by network conditions','Not ideal for every heavy-use household','Address eligibility required'],
    coverageStates: ['AL','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'],
    plans: [
      { name:'Rely Home Internet', slug:'t-mobile-rely-home-internet', category:'INTERNET', downloadSpeedMbps:318, uploadSpeedMbps:31, technology:'FIVE_G_HOME', isUnlimitedData:true, promotionalPrice:50, regularPrice:50, equipmentFee:0, equipmentFeeNote:'Gateway included', contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.t-mobile.com/home-internet', availabilityNote:'Typical speeds vary; check address eligibility.' },
      { name:'Amplified Home Internet', slug:'t-mobile-amplified-home-internet', category:'INTERNET', downloadSpeedMbps:415, uploadSpeedMbps:56, technology:'FIVE_G_HOME', isUnlimitedData:true, promotionalPrice:60, regularPrice:60, equipmentFee:0, equipmentFeeNote:'Gateway included', contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.t-mobile.com/home-internet', availabilityNote:'Typical speeds vary; check address eligibility.' },
      { name:'All-In Home Internet', slug:'t-mobile-all-in-home-internet', category:'INTERNET', downloadSpeedMbps:415, uploadSpeedMbps:56, technology:'FIVE_G_HOME', isUnlimitedData:true, promotionalPrice:70, regularPrice:70, equipmentFee:0, equipmentFeeNote:'Gateway included', contractRequired:false, autopayDiscount:5, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.t-mobile.com/home-internet', availabilityNote:'Typical speeds vary; check address eligibility.' },
    ]
  },
  {
    name: 'Cox', slug: 'cox', shortDescription: 'Cable internet, TV, phone, and home security in Cox service areas.',
    description: 'Cox Communications provides internet, TV, home phone, and smart home/security services in 18 states. Plans and availability vary by market.',
    logoUrl: '/logos/cox.svg', officialWebsite: 'https://www.cox.com', supportPhone: '1-800-234-3993',
    serviceTypes: ['Internet','TV','Home Phone','Home Security'], internetTechnologies: ['CABLE','FIBER'],
    categories: ['INTERNET','TV','HOME_PHONE','HOME_SECURITY'],
    features: ['Panoramic WiFi','Bundle options','TV and voice bundles','Cox Homelife security'],
    pros: ['Wide plan selection','Bundle options','Available in many metro areas'],
    cons: ['Data caps on some plans','Pricing varies by market','Promo pricing can increase'],
    coverageStates: ['AZ','AR','CA','CT','FL','GA','ID','IA','KS','LA','NE','NV','NC','OH','OK','RI','VA'],
    plans: [
      { name:'Go Faster', slug:'cox-go-faster', category:'INTERNET', downloadSpeedMbps:250, uploadSpeedMbps:10, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:50, regularPrice:null, promotionDurationMonths:24, equipmentFee:15, equipmentFeeNote:'Panoramic WiFi gateway rental may apply', contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.cox.com/residential/internet.html', availabilityNote:'Pricing and speeds vary by market.' },
      { name:'Go Even Faster', slug:'cox-go-even-faster', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:10, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:80, regularPrice:null, promotionDurationMonths:24, equipmentFee:15, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.cox.com/residential/internet.html', availabilityNote:'Pricing and speeds vary by market.' },
      { name:'Go Super Fast', slug:'cox-go-super-fast', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:35, technology:'CABLE', isUnlimitedData:false, dataCapGb:1280, promotionalPrice:110, regularPrice:null, promotionDurationMonths:24, equipmentFee:15, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.cox.com/residential/internet.html', availabilityNote:'Pricing and speeds vary by market.' },
      { name:'Contour TV Preferred', slug:'cox-contour-tv-preferred', category:'TV', channelCount:140, hasSports:true, hasLocalChannels:true, hasDvr:true, streamingAvailable:true, promotionalPrice:125, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.cox.com/residential/tv.html', availabilityNote:'Channel lineup varies by market.' },
      { name:'Cox Voice Preferred', slug:'cox-voice-preferred', category:'HOME_PHONE', hasUnlimitedCalling:true, hasInternationalCalling:false, phoneType:'voip', promotionalPrice:20, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.cox.com/residential/phone.html', availabilityNote:'Availability varies.' },
      { name:'Cox Homelife', slug:'cox-homelife', category:'HOME_SECURITY', monitoringPrice:29.99, hasProfessionalMonitoring:true, hasSelfMonitoring:false, hasCameras:true, hasDoorSensors:true, hasMotionSensors:true, hasSmartHomeIntegration:true, hasMobileApp:true, contractMonths:24, contractRequired:true, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.cox.com/residential/homelife.html', availabilityNote:'Equipment and installation costs vary.' },
    ]
  },
  {
    name: 'Frontier', slug: 'frontier', shortDescription: 'Frontier Fiber internet with symmetrical speeds in select markets.',
    description: 'Frontier Communications offers Frontier Fiber with symmetrical speeds and no annual contracts in many markets, plus legacy DSL in some areas.',
    logoUrl: '/logos/frontier.svg', officialWebsite: 'https://frontier.com', supportPhone: '1-800-921-8101',
    serviceTypes: ['Internet'], internetTechnologies: ['FIBER','DSL'],
    categories: ['INTERNET'],
    features: ['Symmetrical fiber','No annual contract on fiber','Whole-home WiFi options'],
    pros: ['Simple fiber pricing','No data caps on fiber','Symmetrical upload speeds'],
    cons: ['Fiber footprint still expanding','Legacy DSL is much slower','Availability varies widely'],
    coverageStates: ['AZ','CA','CT','FL','IL','IN','IA','MI','MN','NE','NV','NY','NC','OH','PA','SC','TX','UT','WV','WI'],
    plans: [
      { name:'Frontier Fiber 500', slug:'frontier-fiber-500', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:500, technology:'FIBER', isUnlimitedData:true, promotionalPrice:44.99, regularPrice:null, equipmentFee:0, contractRequired:false, autopayDiscount:10, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://frontier.com/shop/internet', availabilityNote:'Fiber availability is address-specific.' },
      { name:'Frontier Fiber 1 Gig', slug:'frontier-fiber-1-gig', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:1000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:64.99, regularPrice:null, equipmentFee:0, contractRequired:false, autopayDiscount:10, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://frontier.com/shop/internet', availabilityNote:'Fiber availability is address-specific.' },
      { name:'Frontier Fiber 2 Gig', slug:'frontier-fiber-2-gig', category:'INTERNET', downloadSpeedMbps:2000, uploadSpeedMbps:2000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:99.99, regularPrice:null, equipmentFee:0, contractRequired:false, autopayDiscount:10, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://frontier.com/shop/internet', availabilityNote:'Fiber availability is address-specific.' },
    ]
  },
  {
    name: 'Optimum', slug: 'optimum', shortDescription: 'Cable/fiber internet and TV in NY, NJ, CT and nearby areas.',
    description: 'Optimum (Altice USA) offers internet and TV services in the New York tri-state area and other select markets, with both fiber and cable options depending on location.',
    logoUrl: '/logos/optimum.svg', officialWebsite: 'https://www.optimum.com', supportPhone: '1-866-200-7273',
    serviceTypes: ['Internet','TV','Home Phone'], internetTechnologies: ['FIBER','CABLE'],
    categories: ['INTERNET','TV','HOME_PHONE'],
    features: ['Fiber and cable options','No annual contract options','Bundle offers'],
    pros: ['Competitive fiber pricing in footprint','No annual contracts on many plans','Good speed options'],
    cons: ['Regional availability','Pricing varies by area','Promo periods apply'],
    coverageStates: ['CT','NJ','NY','NC','WV'],
    plans: [
      { name:'Optimum 300', slug:'optimum-300', category:'INTERNET', downloadSpeedMbps:300, uploadSpeedMbps:20, technology:'CABLE', isUnlimitedData:true, promotionalPrice:40, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.optimum.com/internet', availabilityNote:'Pricing varies by area.' },
      { name:'Optimum 1 Gig', slug:'optimum-1-gig', category:'INTERNET', downloadSpeedMbps:940, uploadSpeedMbps:35, technology:'CABLE', isUnlimitedData:true, promotionalPrice:60, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.optimum.com/internet', availabilityNote:'Pricing varies by area.' },
      { name:'Optimum Fiber 1 Gig', slug:'optimum-fiber-1-gig', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:1000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:65, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.optimum.com/internet', availabilityNote:'Fiber availability limited to select areas.' },
      { name:'Optimum TV Core', slug:'optimum-tv-core', category:'TV', channelCount:220, hasSports:true, hasLocalChannels:true, hasDvr:true, streamingAvailable:true, promotionalPrice:95, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.optimum.com/tv', availabilityNote:'Channel lineup varies.' },
      { name:'Optimum Home Phone', slug:'optimum-home-phone', category:'HOME_PHONE', hasUnlimitedCalling:true, phoneType:'voip', promotionalPrice:20, regularPrice:null, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.optimum.com/home-phone', availabilityNote:'Availability varies.' },
    ]
  },
  {
    name: 'Google Fiber', slug: 'google-fiber', shortDescription: 'Fast, simple fiber internet in select cities.',
    description: 'Google Fiber offers straightforward fiber internet plans with symmetrical speeds and no data caps in select cities.',
    logoUrl: '/logos/google-fiber.svg', officialWebsite: 'https://fiber.google.com', supportPhone: null,
    serviceTypes: ['Internet'], internetTechnologies: ['FIBER'],
    categories: ['INTERNET'],
    features: ['Symmetrical speeds','No data caps','Simple pricing','No annual contract'],
    pros: ['Very fast and reliable fiber','Simple plans','No data caps'],
    cons: ['Very limited city availability','No TV/phone bundles'],
    coverageStates: ['AL','AZ','CA','CO','FL','GA','IA','IL','KS','MO','NC','NE','TN','TX','UT','WA'],
    plans: [
      { name:'1 Gig', slug:'google-fiber-1-gig', category:'INTERNET', downloadSpeedMbps:1000, uploadSpeedMbps:1000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:70, regularPrice:70, equipmentFee:0, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://fiber.google.com/speed/', availabilityNote:'Only available in select cities/buildings.' },
      { name:'2 Gig', slug:'google-fiber-2-gig', category:'INTERNET', downloadSpeedMbps:2000, uploadSpeedMbps:1000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:100, regularPrice:100, equipmentFee:0, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://fiber.google.com/speed/', availabilityNote:'Only available in select cities/buildings.' },
      { name:'5 Gig', slug:'google-fiber-5-gig', category:'INTERNET', downloadSpeedMbps:5000, uploadSpeedMbps:5000, technology:'FIBER', isUnlimitedData:true, promotionalPrice:125, regularPrice:125, equipmentFee:0, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://fiber.google.com/speed/', availabilityNote:'Only available in select cities/buildings.' },
    ]
  },
  {
    name: 'Quantum Fiber', slug: 'quantum-fiber', shortDescription: 'Fiber internet from Lumen in select markets.',
    description: 'Quantum Fiber (Lumen Technologies) offers fiber internet with no annual contracts and simple pricing in select areas.',
    logoUrl: '/logos/quantum-fiber.svg', officialWebsite: 'https://www.quantumfiber.com', supportPhone: '1-833-250-6306',
    serviceTypes: ['Internet'], internetTechnologies: ['FIBER'], categories: ['INTERNET'],
    features: ['No annual contract','Unlimited data','Symmetrical speeds on fiber'], pros: ['Simple pricing','No annual contract'], cons: ['Limited availability','Mostly fiber-only footprint'],
    coverageStates: ['AZ','CO','FL','IA','ID','MN','NE','NM','NV','OR','UT','WA','WY'],
    plans: [
      { name:'Quantum Fiber 500', slug:'quantum-fiber-500', category:'INTERNET', downloadSpeedMbps:500, uploadSpeedMbps:500, technology:'FIBER', isUnlimitedData:true, promotionalPrice:50, regularPrice:null, equipmentFee:0, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.quantumfiber.com/internet-plans.html', availabilityNote:'Address-specific fiber availability.' },
      { name:'Quantum Fiber 940', slug:'quantum-fiber-940', category:'INTERNET', downloadSpeedMbps:940, uploadSpeedMbps:940, technology:'FIBER', isUnlimitedData:true, promotionalPrice:75, regularPrice:null, equipmentFee:0, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.quantumfiber.com/internet-plans.html', availabilityNote:'Address-specific fiber availability.' }
    ]
  },
  {
    name: 'CenturyLink', slug: 'centurylink', shortDescription: 'DSL and fiber internet service in select areas (Lumen).',
    description: 'CenturyLink offers internet service in many areas, including fiber in select locations and DSL elsewhere. Branding is transitioning in some areas to Quantum Fiber.',
    logoUrl: '/logos/centurylink.svg', officialWebsite: 'https://www.centurylink.com', supportPhone: '1-800-244-1111',
    serviceTypes: ['Internet'], internetTechnologies: ['DSL','FIBER'], categories: ['INTERNET'],
    features: ['Wide legacy footprint','Unlimited data on select plans'], pros: ['Available in rural/legacy areas'], cons: ['DSL speeds can be limited','Fiber not widely available'],
    coverageStates: ['AZ','CO','FL','IA','ID','MN','MT','ND','NE','NM','NV','OR','SD','UT','WA','WY'],
    plans: [
      { name:'Simply Unlimited Internet', slug:'centurylink-simply-unlimited', category:'INTERNET', downloadSpeedMbps:100, uploadSpeedMbps:10, technology:'DSL', isUnlimitedData:true, promotionalPrice:50, regularPrice:50, equipmentFee:15, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.centurylink.com/home/internet/', availabilityNote:'Speeds depend on location; DSL speeds vary.' }
    ]
  },
  {
    name: 'Starlink', slug: 'starlink', shortDescription: 'Low-earth-orbit satellite internet available across most of the US.',
    description: 'Starlink provides satellite internet using a low-earth-orbit constellation, offering broadband service in areas underserved by wired providers.',
    logoUrl: '/logos/starlink.svg', officialWebsite: 'https://www.starlink.com', supportPhone: null,
    serviceTypes: ['Internet'], internetTechnologies: ['SATELLITE'], categories: ['INTERNET'],
    features: ['Broad rural availability','No annual contract','Self-install kit'], pros: ['Available in many rural locations','Much lower latency than legacy satellite'], cons: ['Higher monthly cost than some wired options','Equipment purchase required','Speeds can vary'],
    coverageStates: ['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'],
    plans: [
      { name:'Starlink Residential', slug:'starlink-residential', category:'INTERNET', downloadSpeedMbps:150, uploadSpeedMbps:20, technology:'SATELLITE', isUnlimitedData:true, promotionalPrice:120, regularPrice:120, equipmentFee:null, equipmentFeeNote:'Starlink kit purchase required (price varies)', installationFee:0, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.starlink.com/residential', availabilityNote:'Service capacity varies by area; confirm on Starlink.com.' }
    ]
  },
  {
    name: 'Viasat', slug: 'viasat', shortDescription: 'Satellite internet for rural and underserved areas.',
    description: 'Viasat offers satellite internet service across the continental US, often used where wired broadband is unavailable.',
    logoUrl: '/logos/viasat.svg', officialWebsite: 'https://www.viasat.com', supportPhone: '1-855-463-9333',
    serviceTypes: ['Internet'], internetTechnologies: ['SATELLITE'], categories: ['INTERNET'],
    features: ['Wide rural coverage','No hard data cutoff on some plans'], pros: ['Available in many rural areas'], cons: ['High latency','Data thresholds may slow speeds','Contracts may apply'],
    coverageStates: ['AL','AZ','AR','CA','CO','CT','DE','DC','FL','GA','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'],
    plans: [
      { name:'Viasat Unleashed', slug:'viasat-unleashed', category:'INTERNET', downloadSpeedMbps:150, uploadSpeedMbps:3, technology:'SATELLITE', isUnlimitedData:true, promotionalPrice:99.99, regularPrice:null, equipmentFee:15, contractRequired:false, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.viasat.com/internet/', availabilityNote:'Speeds and pricing vary by location.' }
    ]
  },
  {
    name: 'Hughesnet', slug: 'hughesnet', shortDescription: 'Satellite internet available nationwide.',
    description: 'Hughesnet provides satellite internet across the contiguous US with plans designed for rural and remote locations.',
    logoUrl: '/logos/hughesnet.svg', officialWebsite: 'https://www.hughesnet.com', supportPhone: '1-844-737-2700',
    serviceTypes: ['Internet'], internetTechnologies: ['SATELLITE'], categories: ['INTERNET'],
    features: ['Nationwide satellite coverage','Bonus data zones on some plans'], pros: ['Available almost everywhere'], cons: ['High latency','Limited speeds compared to wired','Contracts common'],
    coverageStates: ['AL','AZ','AR','CA','CO','CT','DE','DC','FL','GA','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'],
    plans: [
      { name:'Select', slug:'hughesnet-select', category:'INTERNET', downloadSpeedMbps:50, uploadSpeedMbps:5, technology:'SATELLITE', isUnlimitedData:false, dataCapGb:100, promotionalPrice:49.99, regularPrice:null, contractRequired:true, contractMonths:24, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.hughesnet.com/plans', availabilityNote:'Pricing varies by location and promotion.' },
      { name:'Elite', slug:'hughesnet-elite', category:'INTERNET', downloadSpeedMbps:100, uploadSpeedMbps:5, technology:'SATELLITE', isUnlimitedData:false, dataCapGb:200, promotionalPrice:64.99, regularPrice:null, contractRequired:true, contractMonths:24, pricingStatus:'NEEDS_REVIEW', lastVerifiedAt:null, sourceUrl:'https://www.hughesnet.com/plans', availabilityNote:'Pricing varies by location and promotion.' }
    ]
  },
