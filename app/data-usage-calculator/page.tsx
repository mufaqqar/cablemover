import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import {
  Download,
  Gamepad2,
  Gauge,
  HardDrive,
  Info,
  Play,
  ShieldCheck,
  UsersRound,
  Video,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CtaBand } from '@/components/cta-band'
import { DataUsageCalculator } from '@/components/data-usage-calculator'
import { FaqAccordion, type FaqItem } from '@/components/faq-accordion'
import { PageHero } from '@/components/page-hero'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { absoluteUrl } from '@/config/site'
import {
  breadcrumbSchema,
  faqSchema,
  howToSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { DATA_USAGE } from '@/lib/data-usage'

const path = '/data-usage-calculator'

export const metadata: Metadata = {
  title: 'Internet Data Usage Calculator',
  description:
    'Estimate monthly internet data usage from streaming, gaming, video calls and downloads to see whether a capped plan fits your household.',
  alternates: { canonical: path },
  keywords: [
    'internet data usage calculator',
    'monthly data usage estimator',
    'how much data do I use',
    'streaming data usage calculator',
    'gaming data usage',
    'video call data usage',
    '1 TB data cap calculator',
  ],
  openGraph: {
    title: 'Internet Data Usage Calculator | CableMover',
    description:
      'Find out how many gigabytes your household uses each month and which plan fit makes sense.',
    url: absoluteUrl(path),
    type: 'website',
  
      images: socialImages(),
    },
  twitter: {
    card: 'summary_large_image',
    title: 'Internet Data Usage Calculator | CableMover',
    description:
      'Streaming, gaming, calls, downloads and users — estimate your monthly data in seconds.',
  
      images: [defaultSocialImage],
    },
}

const steps = [
  {
    icon: Play,
    number: '01',
    title: 'Add daily habits',
    body: 'Enter typical hours per person for streaming, gaming and video calls. Pick the quality you usually watch at so the estimate matches real life.',
  },
  {
    icon: Download,
    number: '02',
    title: 'Include downloads',
    body: 'Add the monthly size of games, movies, software updates and backups. These one-time downloads often matter more than daily browsing.',
  },
  {
    icon: UsersRound,
    number: '03',
    title: 'Count the household',
    body: 'We multiply daily hours by the number of people online. Downloads stay a household total so the same activity is not counted twice.',
  },
  {
    icon: Gauge,
    number: '04',
    title: 'Check the cap',
    body: 'See the monthly total, a 30-day average and how close you are to a common 1 TB cap before you choose between capped and unlimited plans.',
  },
]

const faqs: FaqItem[] = [
  {
    question: 'How accurate is this data usage calculator?',
    answer:
      'It is a practical estimate based on average bitrates. Streaming services, call quality, game updates and background syncing all vary, so treat the result as a planning range. If your estimate lands near a cap, leave some headroom.',
  },
  {
    question: 'How much data does HD streaming use?',
    answer: `Around ${DATA_USAGE.streamingRatesGbPerHour.hd} GB per hour for HD and about ${DATA_USAGE.streamingRatesGbPerHour.uhd} GB per hour for 4K. SD is closer to ${DATA_USAGE.streamingRatesGbPerHour.sd} GB per hour. A two-hour HD movie is therefore roughly 6 GB.`,
  },
  {
    question: 'Do online games use a lot of data?',
    answer:
      'Traditional multiplayer games are light, often around 0.1 to 0.3 GB per hour. Cloud gaming is much closer to streaming video and can use several gigabytes per hour. Large game downloads are the bigger factor.',
  },
  {
    question: 'Does a video call use more data than streaming?',
    answer:
      'An HD video call is usually around 1 to 2 GB per hour, less than 4K streaming but more than SD video. Long workdays add up quickly if several people in the house are on calls.',
  },
  {
    question: 'What happens if I go over a data cap?',
    answer:
      'It depends on the provider. Some charge overage fees, some slow your speed for the rest of the month and some roll data over. Always read the cap policy before you sign up, especially if your estimate is near the limit.',
  },
  {
    question: 'How can I reduce my monthly data usage?',
    answer:
      'Stream in HD instead of 4K, download shows over Wi-Fi only when you need them offline, pause cloud backups during the day and turn off automatic high-quality uploads on phones. Video calls can often use SD without a noticeable difference on small screens.',
  },
]

const pageSchema = schemaGraph([
  webPageSchema({
    path,
    name: 'Internet Data Usage Calculator',
    description:
      'Estimate monthly internet consumption from streaming, gaming, video calls, downloads and household size.',
    breadcrumb: [{ name: 'Data usage calculator', path }],
    keywords: [
      'internet data usage calculator',
      'monthly data usage',
      'data cap estimator',
    ],
    speakable: ['[data-speakable]'],
  }),
  breadcrumbSchema(path, [{ name: 'Data usage calculator', path }]),
  howToSchema({
    path,
    name: 'How to estimate your monthly internet data usage',
    description:
      'Use daily habits, household size and downloads to estimate monthly gigabytes.',
    steps: steps.map((step) => ({ name: step.title, text: step.body })),
  }),
  faqSchema(path, faqs),
])

export default function DataUsageCalculatorPage() {
  return (
    <>
      <StructuredData data={pageSchema} />

      <PageHero
        eyebrow="Free internet tool"
        title={
          <>
            Know how much data your home{' '}
            <span className="text-gradient">really uses.</span>
          </>
        }
        description="Add your streaming, gaming, video calls, downloads and household size. Get a monthly gigabyte estimate, a category breakdown and a clear read on whether a capped plan fits."
        breadcrumbs={[{ label: 'Data usage calculator' }]}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-soft backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
              What you get
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { icon: UsersRound, value: '5', label: 'Quick inputs' },
                { icon: HardDrive, value: 'Live', label: 'GB breakdown' },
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
              Built for ordinary households, not network engineers. Start with
              typical days and adjust from your real bills later.
            </p>
          </div>
        }
      />

      <section className="relative z-10 -mt-8 pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DataUsageCalculator />
        </div>
      </section>

      <section className="border-y border-ink-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="How it works"
            title="From everyday habits to monthly gigabytes"
            description="A few honest answers about a typical week are enough to get a useful estimate. You can refine it as you go."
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
                eyebrow="Reference rates"
                title="What the common activities actually cost"
                description="These are averages used by the calculator. Your apps and settings can move them up or down, but they are a useful starting point."
              />
              <div className="mt-8 overflow-hidden rounded-3xl border border-ink-200/70 bg-white">
                <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-ink-200/70 bg-sand-100 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                  <span>Activity</span>
                  <span>Data per hour</span>
                </div>
                {[
                  {
                    label: 'SD streaming',
                    value: `~${DATA_USAGE.streamingRatesGbPerHour.sd} GB`,
                  },
                  {
                    label: 'HD streaming',
                    value: `~${DATA_USAGE.streamingRatesGbPerHour.hd} GB`,
                  },
                  {
                    label: '4K streaming',
                    value: `~${DATA_USAGE.streamingRatesGbPerHour.uhd} GB`,
                  },
                  {
                    label: 'Online gaming',
                    value: `~${DATA_USAGE.gamingGbPerHour} GB`,
                  },
                  {
                    label: 'HD video call',
                    value: `~${DATA_USAGE.videoCallGbPerHour} GB`,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[1fr_auto] gap-4 border-b border-ink-200/70 px-5 py-4 last:border-b-0"
                  >
                    <span className="text-sm font-medium text-ink-800">
                      {row.label}
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink-950">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-4xl border border-ink-200/70 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="text-lg font-semibold text-ink-950">
                Capped or unlimited?
              </h2>
              <div className="mt-5 divide-y divide-ink-200/70">
                {[
                  {
                    label: 'Under 200 GB',
                    text: 'Light use. A smaller allowance can work, but check overage and throttling rules first.',
                  },
                  {
                    label: '200–600 GB',
                    text: 'Typical household. Most current plans will fit comfortably without thinking about the cap.',
                  },
                  {
                    label: '600 GB–1 TB',
                    text: 'Heavy use. Favor unlimited plans or confirm the cap in writing before signing.',
                  },
                  {
                    label: 'Over 1 TB',
                    text: 'Very heavy use. Unlimited is the safe choice, especially with 4K streaming or large downloads.',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 py-4 sm:grid-cols-[160px_1fr] sm:gap-4"
                  >
                    <p className="text-sm font-semibold text-ink-900">
                      {row.label}
                    </p>
                    <p className="text-sm leading-6 text-ink-600">{row.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-sand-100 p-4">
                <Info className="mt-0.5 size-5 shrink-0 text-brand-700" />
                <p className="text-xs leading-5 text-ink-600">
                  Uploads, smart-home traffic and background app syncing are
                  usually small next to video. If your estimate is close to a
                  cap, assume the real number will be a little higher.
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
            title="Data is one half. Speed is the other."
            description="A plan can have unlimited data and still feel slow if the connection or Wi-Fi is the bottleneck. Check both before you switch."
            align="center"
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/speed-test"
              className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
            >
              <Gauge className="size-4 text-brand-300" />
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
            title="Data usage questions, answered"
            align="center"
          />
          <div className="mt-10">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>
      <CtaBand
        eyebrow="Ready to pick a plan?"
        title="Find a plan that fits your real month."
        description="Compare providers by price, speed and data policy, then choose with your actual household usage in mind."
      />
    </>
  )
}
