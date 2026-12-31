import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import {
  Boxes,
  House,
  Layers,
  Network,
  Router,
  ShieldCheck,
  Wifi,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CtaBand } from '@/components/cta-band'
import { FaqAccordion, type FaqItem } from '@/components/faq-accordion'
import { PageHero } from '@/components/page-hero'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { WifiCoverageCalculator } from '@/components/wifi-coverage-calculator'
import { absoluteUrl } from '@/config/site'
import {
  breadcrumbSchema,
  faqSchema,
  howToSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { WIFI_COVERAGE } from '@/lib/wifi-coverage'

const path = '/wifi-coverage-calculator'

export const metadata: Metadata = {
  title: 'Wi-Fi Coverage Calculator',
  description:
    'Estimate how many mesh Wi-Fi nodes your home needs. Enter your square footage, number of floors and router placement for a plain-English coverage recommendation.',
  alternates: { canonical: path },
  keywords: [
    'Wi-Fi coverage calculator',
    'how many mesh nodes do I need',
    'mesh Wi-Fi recommendation',
    'home Wi-Fi coverage estimator',
    'Wi-Fi dead zones',
    'router placement guide',
  ],
  openGraph: {
    title: 'Wi-Fi Coverage Calculator | CableMover',
    description:
      'Find the right number of mesh Wi-Fi nodes from your home size, floors and current router placement.',
    url: absoluteUrl(path),
    type: 'website',
  
      images: socialImages(),
    },
  twitter: {
    card: 'summary_large_image',
    title: 'Wi-Fi Coverage Calculator | CableMover',
    description:
      'See how much Wi-Fi your home really needs, and where mesh nodes should go.',
  
      images: [defaultSocialImage],
    },
}

const steps = [
  {
    icon: House,
    number: '01',
    title: 'Enter your home size',
    body: 'Use the finished living area in square feet. We anchor the estimate around realistic indoor reach, not the optimistic range printed on a box.',
  },
  {
    icon: Layers,
    number: '02',
    title: 'Add your floors',
    body: 'Each floor adds obstruction. Multi-level homes usually need one node per occupied floor rather than one powerful router fighting through the ceiling.',
  },
  {
    icon: Router,
    number: '03',
    title: 'Set the router spot',
    body: 'Central and open is the best case. A side wall, closet, basement or garage cuts the useful reach of every node and changes where the gaps appear.',
  },
  {
    icon: Network,
    number: '04',
    title: 'Place your mesh',
    body: 'We turn those inputs into a node count, a placement sketch and the likely weak spots to check first. Use wired backhaul when the system grows.',
  },
]

const faqs: FaqItem[] = [
  {
    question: 'How accurate is this Wi-Fi estimate?',
    answer:
      'It is a planning estimate, not a site survey. Square footage, floors and router placement get you close, but wall materials, furniture, interference and antenna design can move the result either way. Treat the number of nodes as a starting point and verify the farthest rooms after setup.',
  },
  {
    question: 'How many mesh Wi-Fi nodes do I actually need?',
    answer:
      'Most single-floor homes under about 2,000 square feet are fine with one well-placed router. Two or three floors, a poor router location or a home above 3,000 square feet usually calls for a two- to four-unit mesh. Very large or heavily obstructed homes are better served by wired access points.',
  },
  {
    question: 'Where should I put mesh nodes?',
    answer:
      'Put each node roughly halfway between the main router and the dead zone, in an open spot with a power outlet. Avoid closets, cabinets, bathrooms and the far corner of the house. On multiple floors, aim for one node per floor instead of stacking them vertically.',
  },
  {
    question: 'Does mesh Wi-Fi make my internet plan faster?',
    answer:
      'No. Mesh spreads the Wi-Fi signal farther, but it does not raise the speed your provider delivers. If you are seeing slow speeds everywhere, run our internet speed test first. If speeds are good near the router and poor in one room, that is a coverage problem.',
  },
  {
    question: 'Do I need wired backhaul for a mesh system?',
    answer:
      'Wireless backhaul is fine for two or three nodes in an open home. For four or more nodes, multiple floors, brick walls or a busy neighborhood, Ethernet or MoCA backhaul keeps the extra hops from eating into your throughput.',
  },
  {
    question: 'Can I use this calculator before moving?',
    answer:
      'Yes. It is built for exactly that. Enter the new home’s details, note the suggested node count, then compare internet plans at the new address. You will know whether the plan and the Wi-Fi setup both fit the household.',
  },
]

const pageSchema = schemaGraph([
  webPageSchema({
    path,
    name: 'Wi-Fi Coverage Calculator',
    description:
      'Estimate home Wi-Fi coverage from square footage, floors and router placement, with a mesh Wi-Fi node recommendation.',
    breadcrumb: [{ name: 'Wi-Fi coverage calculator', path }],
    keywords: [
      'Wi-Fi coverage calculator',
      'mesh Wi-Fi recommendation',
      'router placement',
    ],
    speakable: ['[data-speakable]'],
  }),
  breadcrumbSchema(path, [{ name: 'Wi-Fi coverage calculator', path }]),
  howToSchema({
    path,
    name: 'How to estimate your home Wi-Fi coverage',
    description:
      'Use home size, floors and router placement to choose a mesh Wi-Fi setup.',
    steps: steps.map((step) => ({ name: step.title, text: step.body })),
  }),
  faqSchema(path, faqs),
])

export default function WifiCoverageCalculatorPage() {
  return (
    <>
      <StructuredData data={pageSchema} />

      <PageHero
        eyebrow="Free home tool"
        title={
          <>
            Find the Wi-Fi setup your home{' '}
            <span className="text-gradient">actually needs.</span>
          </>
        }
        description="Enter your home size, floors and current router placement. Get a plain-English mesh recommendation, a placement sketch and the weak spots to check first."
        breadcrumbs={[{ label: 'Wi-Fi coverage calculator' }]}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-soft backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
              What you get
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { icon: House, value: '3', label: 'Quick inputs' },
                { icon: Network, value: 'Live', label: 'Node plan' },
                { icon: ShieldCheck, value: 'Free', label: 'No sign-up' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <stat.icon className="mx-auto size-5 text-brand-300" />
                  <p className="mt-2 text-xl font-semibold text-white">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-300">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-5 text-ink-300">
              A rough planning estimate based on indoor reach, floors and
              placement — not a replacement for a site survey.
            </p>
          </div>
        }
      />

      <section className="relative z-10 -mt-8 pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WifiCoverageCalculator />
        </div>
      </section>

      <section className="border-y border-ink-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="How it works"
            title="Three inputs, one practical plan"
            description="We keep the inputs simple because the goal is a setup you can actually buy and place, not a networking exam."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.06}>
                <div className="card-hover h-full rounded-3xl border border-ink-200/70 bg-sand-50/60 p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-2xl bg-ink-950 text-brand-300">
                      <step.icon className="size-5" />
                    </span>
                    <span className="font-mono text-xs text-ink-400">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-ink-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-600">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sand-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div data-speakable>
              <SectionHeading
                eyebrow="What moves the number"
                title="Placement matters as much as square footage"
                description="A router in the right spot can cover far more home than the same router in a closet. We build that reality into every recommendation."
              />
              <div className="mt-8 space-y-4">
                <div className="rounded-3xl border border-ink-200/70 bg-white p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                    Best case
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
                    Central & open
                  </p>
                  <p className="mt-3 text-sm leading-6 text-ink-600">
                    A modern router can usually reach about{' '}
                    {WIFI_COVERAGE.baseCoverageSqFt.toLocaleString('en-US')}{' '}
                    square feet in a realistic open layout. Elevate it and keep
                    it clear of thick walls.
                  </p>
                </div>
                <div className="rounded-3xl border border-brand-200 bg-brand-50/70 p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                    Harder cases
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-brand-900">
                    Floors, walls & corners
                  </p>
                  <p className="mt-3 text-sm leading-6 text-ink-700">
                    Each floor and each obstruction reduces useful reach. That
                    is why a home with a basement router often needs twice the
                    hardware of the same home with a central one.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-4xl border border-ink-200/70 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="text-lg font-semibold text-ink-950">
                Rules of thumb worth keeping
              </h2>
              <div className="mt-5 divide-y divide-ink-200/70">
                {[
                  {
                    label: 'One router',
                    text: 'Enough for a compact, single-floor home when the router is central and open.',
                  },
                  {
                    label: 'Two or three nodes',
                    text: 'The common answer for two floors or a mid-size home with one weak end.',
                  },
                  {
                    label: 'Four or more nodes',
                    text: 'Plan wired backhaul. Wireless hops start to cost throughput at this size.',
                  },
                  {
                    label: 'Still slow everywhere',
                    text: 'That is a plan or modem issue, not a Wi-Fi coverage issue. Test the connection itself.',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-4"
                  >
                    <p className="text-sm font-semibold text-ink-900">
                      {row.label}
                    </p>
                    <p className="text-sm leading-6 text-ink-600">{row.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-sand-100 p-4">
                <Wifi className="mt-0.5 size-5 shrink-0 text-brand-700" />
                <p className="text-xs leading-5 text-ink-600">
                  After setup, walk the home with a Wi-Fi analyzer. The goal is
                  not full bars everywhere — it is stable signal in the rooms
                  where people actually use devices.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Next step"
            title="Coverage is only half the picture"
            description="Once the signal reaches every room, make sure the internet plan feeding it is fast enough for the household."
            align="center"
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/speed-test"
              className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
            >
              <Wifi className="size-4 text-brand-300" />
              Run the internet speed test
            </Link>
            <Link
              href="/providers"
              className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-5 py-3 text-sm font-semibold text-ink-800 transition-colors hover:bg-sand-50"
            >
              Compare providers
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-sand-50 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Good to know"
            title="Wi-Fi coverage questions, answered"
            align="center"
          />
          <div className="mt-10">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Ready for a better setup?"
        title="Match the plan to the whole home."
        description="See which providers serve your address, then pair a good plan with the mesh setup this calculator recommends."
      />
    </>
  )
}
