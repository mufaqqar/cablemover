import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Gauge,
  ShieldCheck,
  Timer,
  Wifi,
} from 'lucide-react'
import type { Metadata } from 'next'
import { CtaBand } from '@/components/cta-band'
import { FaqAccordion, type FaqItem } from '@/components/faq-accordion'
import { PageHero } from '@/components/page-hero'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { SpeedTest } from '@/components/speed-test'
import { StructuredData } from '@/components/structured-data'
import { absoluteUrl } from '@/config/site'
import {
  BENCHMARK,
  SPEED_TEST,
} from '@/lib/speed-test'
import {
  breadcrumbSchema,
  faqSchema,
  howToSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'

const path = '/speed-test'

export const metadata: Metadata = {
  title: 'Internet Speed Test',
  description:
    'Test download and upload speed, ping, and jitter in about 25 seconds, then compare your result with the FCC broadband benchmark.',
  alternates: { canonical: path },
  keywords: [
    'internet speed test',
    'check download and upload speed',
    'ping and jitter test',
    'ping under load test',
    'bufferbloat test',
    'FCC broadband benchmark speed test',
    '300 Mbps internet speed test',
    'free speed test',
  ],
  openGraph: {
    title: 'Internet Speed Test | CableMover',
    description:
      'Download, upload, ping, jitter and ping under load — measured live in about 25 seconds and compared with the FCC benchmark.',
    url: absoluteUrl(path),
    type: 'website',
  
      images: socialImages(),
    },
  twitter: {
    card: 'summary_large_image',
    title: 'Internet Speed Test | CableMover',
    description:
      'See what your connection can handle in about 25 seconds, then compare it with the FCC benchmark and our 300 Mbps minimum.',
  
      images: [defaultSocialImage],
    },
}

const steps = [
  {
    icon: Activity,
    number: '01',
    title: 'Idle ping & jitter',
    body: 'We send a stream of tiny requests first. The median round trip is your ping; the average change between samples is your jitter. Both matter for calls and gaming.',
  },
  {
    icon: ArrowDownToLine,
    number: '02',
    title: 'Download + ping under load',
    body: 'Uncompressible data streams from our server while we keep taking latency samples. If ping jumps once the pipe fills, you are seeing bufferbloat.',
  },
  {
    icon: ArrowUpFromLine,
    number: '03',
    title: 'Upload speed',
    body: 'Your device sends measured chunks back to us. Upload is what keeps video calls sharp, cloud backups quick and large files moving.',
  },
  {
    icon: Gauge,
    number: '04',
    title: 'Compare & decide',
    body: 'We put your numbers next to the FCC broadband benchmark and the 300 Mbps floor we use when recommending a plan, so the next step is obvious.',
  },
]

const faqs: FaqItem[] = [
  {
    question: 'How long does the speed test take?',
    answer: `${SPEED_TEST.totalSeconds} seconds or so. We spend about ${SPEED_TEST.pingMs / 1000} second measuring idle latency, ${SPEED_TEST.downloadMs / 1000} seconds on download and ping under load, and ${SPEED_TEST.uploadMs / 1000} seconds on upload. Each phase draws its own live chart while it runs.`,
  },
  {
    question: 'What is the FCC broadband benchmark?',
    answer: `The FCC defines broadband as ${BENCHMARK.fccDownload} Mbps download and ${BENCHMARK.fccUpload} Mbps upload. It is a useful minimum for basic online life, but it is a floor, not a target for a busy modern household.`,
  },
  {
    question: 'Why do you recommend a 300 Mbps minimum?',
    answer: `Our ${BENCHMARK.cableDownload} Mbps download floor leaves room for several simultaneous 4K streams, video calls, gaming and everyday browsing without everyone competing for bandwidth. It is the speed we use when we say a plan is genuinely future-proof for a typical family.`,
  },
  {
    question: 'What does ping under load tell me?',
    answer: 'It is your latency measured while a large download is running. A small increase is normal. A big jump means your router or connection is buffering too much, which shows up as lag in games and delays on video calls even when your download speed looks fast.',
  },
  {
    question: 'Why is my result different from my advertised plan speed?',
    answer: 'Advertised speeds are maximums, usually measured near your home under ideal conditions. Your result also includes your Wi-Fi link, your device, VPNs, other devices using the connection and the distance to the test server. For the cleanest number, test over Wi-Fi near your router, pause other downloads and run it twice at different times of day.',
  },
  {
    question: 'Is the speed test free?',
    answer: 'Yes. There is no sign-up, no download and no data collected. The test runs entirely between your browser and CableMover servers, and you can run it as many times as you like.',
  },
]

const pageSchema = schemaGraph([
  webPageSchema({
    path,
    name: 'Internet Speed Test',
    description:
      'Measure download speed, upload speed, ping, jitter and ping under load in about 25 seconds and compare the result with broadband benchmarks.',
    breadcrumb: [{ name: 'Speed test', path }],
    keywords: ['internet speed test', 'ping under load', 'bufferbloat test'],
    speakable: ['[data-speakable]'],
  }),
  breadcrumbSchema(path, [{ name: 'Speed test', path }]),
  howToSchema({
    path,
    name: 'How to run a CableMover internet speed test',
    description:
      'Measure your real download, upload, latency and latency under load in about 25 seconds.',
    steps: steps.map((step) => ({ name: step.title, text: step.body })),
  }),
  faqSchema(path, faqs),
])

export default function SpeedTestPage() {
  return (
    <>
      <StructuredData data={pageSchema} />

      <PageHero
        eyebrow="Free internet tool"
        title={
          <>
            See what your connection{' '}
            <span className="text-gradient">can actually handle.</span>
          </>
        }
        description="Check download and upload speed, ping, jitter and ping under load in about 25 seconds. Watch each test draw live, then see how you compare with the FCC broadband benchmark and our 300 Mbps minimum."
        breadcrumbs={[{ label: 'Speed test' }]}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-soft backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
              What you get
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { icon: Timer, value: '25s', label: 'Total time' },
                { icon: Gauge, value: '5', label: 'Live readings' },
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
              Results are measured between your device and our servers. Wi-Fi,
              VPNs and household traffic can affect them.
            </p>
          </div>
        }
      />

      <section className="relative z-10 -mt-8 pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SpeedTest />
        </div>
      </section>

      <section className="border-y border-ink-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What we measure"
            title="Four numbers that tell the whole story"
            description="A single speed number hides a lot. These are the readings we use to decide whether a connection is genuinely good."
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
                eyebrow="How we compare"
                title="Two benchmarks, one honest answer"
                description="Passing a government minimum is not the same as having a plan that keeps up with a household. We show both so you can decide what is enough for you."
              />
              <div className="mt-8 space-y-4">
                <div className="rounded-3xl border border-ink-200/70 bg-white p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                    FCC broadband benchmark
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-ink-950">
                    {BENCHMARK.fccDownload} / {BENCHMARK.fccUpload}{' '}
                    <span className="text-base font-medium text-ink-500">
                      Mbps down / up
                    </span>
                  </p>
                  <p className="mt-3 text-sm leading-6 text-ink-600">
                    The federal definition of broadband. Enough for browsing,
                    HD streaming and a video call, but with little room to
                    spare when several people are online.
                  </p>
                </div>
                <div className="rounded-3xl border border-brand-200 bg-brand-50/70 p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                    CableMover minimum
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-brand-900">
                    {BENCHMARK.cableDownload}{' '}
                    <span className="text-base font-medium text-brand-800">
                      Mbps download
                    </span>
                  </p>
                  <p className="mt-3 text-sm leading-6 text-ink-700">
                    The floor we use before we call a plan a good fit for a
                    typical family: room for multiple 4K streams, gaming,
                    uploads and video calls at the same time.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-4xl border border-ink-200/70 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="text-lg font-semibold text-ink-950">
                Reading your result
              </h2>
              <div className="mt-5 divide-y divide-ink-200/70">
                {[
                  {
                    label: 'Above 300 Mbps down',
                    text: 'You are in great shape for a busy household. Prioritize price, reliability and upload speed when comparing plans.',
                  },
                  {
                    label: '100–300 Mbps down',
                    text: 'Workable for one or two people. Heavy households will feel the squeeze at peak times, so compare faster tiers.',
                  },
                  {
                    label: 'Under 100 Mbps down',
                    text: 'Below the FCC benchmark. Check your Wi-Fi first, then look at what other providers actually serve your address.',
                  },
                  {
                    label: 'Big jump in ping under load',
                    text: 'Bufferbloat. A better router or a lower-latency connection often helps more than extra bandwidth.',
                  },
                ].map((row) => (
                  <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-4">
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
                  For a fair comparison, test near your router with Wi-Fi turned
                  off on other devices, and run it again in the evening. Peak
                  hours tell a different story than a quiet afternoon.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Good to know"
            title="Speed test questions, answered"
            align="center"
          />
          <div className="mt-10">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Ready for a faster plan?"
        title="Put your ZIP code to work."
        description="Once you know your real speed, see which providers actually serve your address and what they charge after the promo ends."
      />
    </>
  )
}
