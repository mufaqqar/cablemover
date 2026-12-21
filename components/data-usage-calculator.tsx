'use client'

import Link from 'next/link'
import { type ReactNode, useState } from 'react'
import {
  ArrowRight,
  Download,
  Gamepad2,
  HardDrive,
  Info,
  Play,
  RotateCcw,
  UsersRound,
  Video,
} from 'lucide-react'
import { cn } from '@/lib/utilities/cn'
import {
  calculateUsage,
  clampNumber,
  DATA_USAGE,
  STREAMING_QUALITIES,
  type StreamingQuality,
  type UsageCategory,
} from '@/lib/data-usage'

const numberFormatter = new Intl.NumberFormat('en-US')

const defaults = {
  streamingHours: 2,
  streamingQuality: 'hd' as StreamingQuality,
  gamingHours: 1,
  videoCallHours: 1,
  downloadsGb: 50,
  users: 2,
}

const categoryIcons: Record<UsageCategory['id'], ReactNode> = {
  streaming: <Play className="size-4" />,
  gaming: <Gamepad2 className="size-4" />,
  calls: <Video className="size-4" />,
  downloads: <Download className="size-4" />,
}

const categoryColors: Record<UsageCategory['id'], string> = {
  streaming: 'bg-brand-600',
  gaming: 'bg-accent-500',
  calls: 'bg-ink-500',
  downloads: 'bg-brand-300',
}

function formatNumber(value: number) {
  return numberFormatter.format(value)
}

function UsageSlider({
  id,
  label,
  icon,
  value,
  min,
  max,
  step = 1,
  unit,
  hint,
  onChange,
}: {
  id: string
  label: string
  icon: ReactNode
  value: number
  min: number
  max: number
  step?: number
  unit: string
  hint?: string
  onChange: (value: number) => void
}) {
  function update(raw: number) {
    onChange(clampNumber(raw, min, max))
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-900"
        >
          <span className="grid size-8 place-items-center rounded-xl bg-sand-100 text-ink-700">
            {icon}
          </span>
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(event) => update(Number(event.target.value))}
            aria-describedby={hint ? `${id}-hint` : undefined}
            className="h-11 w-24 rounded-xl border border-ink-200 bg-white px-3 text-right font-mono text-base font-semibold text-ink-950 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none"
          />
          <span className="text-xs font-medium text-ink-500">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => update(Number(event.target.value))}
        aria-label={`${label} in ${unit}`}
        className="mt-3 w-full accent-brand-600"
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function DataUsageCalculator() {
  const [streamingHours, setStreamingHours] = useState(defaults.streamingHours)
  const [streamingQuality, setStreamingQuality] =
    useState<StreamingQuality>(defaults.streamingQuality)
  const [gamingHours, setGamingHours] = useState(defaults.gamingHours)
  const [videoCallHours, setVideoCallHours] = useState(defaults.videoCallHours)
  const [downloadsGb, setDownloadsGb] = useState(defaults.downloadsGb)
  const [users, setUsers] = useState(defaults.users)

  const result = calculateUsage({
    streamingHours,
    streamingQuality,
    gamingHours,
    videoCallHours,
    downloadsGb,
    users,
  })

  function reset() {
    setStreamingHours(defaults.streamingHours)
    setStreamingQuality(defaults.streamingQuality)
    setGamingHours(defaults.gamingHours)
    setVideoCallHours(defaults.videoCallHours)
    setDownloadsGb(defaults.downloadsGb)
    setUsers(defaults.users)
  }

  return (
    <div className="overflow-hidden rounded-4xl border border-ink-200/70 bg-white shadow-soft">
      <div className="grid lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
        <div className="border-b border-ink-200/70 p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-ink-950 text-brand-300">
                <HardDrive className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                  Your habits
                </p>
                <h2 className="text-xl font-semibold tracking-tight text-ink-950">
                  Estimate a typical month
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-600 transition-colors hover:bg-sand-50 hover:text-ink-950"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <p className="mt-4 rounded-2xl bg-sand-100 p-3 text-xs leading-5 text-ink-600">
            Enter hours for one person on an average day. We multiply them by
            the number of users. Downloads are a household total for the month.
          </p>

          <div className="mt-7 space-y-6">
            <div>
              <UsageSlider
                id="streaming-hours"
                label="Streaming"
                icon={<Play className="size-4" />}
                value={streamingHours}
                min={DATA_USAGE.limits.hours.min}
                max={DATA_USAGE.limits.hours.max}
                unit="hr/day"
                hint="Movies, shows and live TV for one person."
                onChange={setStreamingHours}
              />
              <div className="mt-3 pl-10">
                <label
                  htmlFor="streaming-quality"
                  className="text-xs font-semibold text-ink-700"
                >
                  Typical quality
                </label>
                <select
                  id="streaming-quality"
                  value={streamingQuality}
                  onChange={(event) =>
                    setStreamingQuality(event.target.value as StreamingQuality)
                  }
                  className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm font-medium text-ink-800 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none"
                >
                  {STREAMING_QUALITIES.map((quality) => (
                    <option key={quality.id} value={quality.id}>
                      {quality.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <UsageSlider
              id="gaming-hours"
              label="Gaming"
              icon={<Gamepad2 className="size-4" />}
              value={gamingHours}
              min={DATA_USAGE.limits.hours.min}
              max={DATA_USAGE.limits.hours.max}
              unit="hr/day"
              hint="Online multiplayer is light; cloud gaming uses much more."
              onChange={setGamingHours}
            />

            <UsageSlider
              id="call-hours"
              label="Video calls"
              icon={<Video className="size-4" />}
              value={videoCallHours}
              min={DATA_USAGE.limits.hours.min}
              max={DATA_USAGE.limits.hours.max}
              unit="hr/day"
              hint="Zoom, FaceTime, Teams and similar HD calls."
              onChange={setVideoCallHours}
            />

            <UsageSlider
              id="downloads"
              label="Downloads"
              icon={<Download className="size-4" />}
              value={downloadsGb}
              min={DATA_USAGE.limits.downloadsGb.min}
              max={DATA_USAGE.limits.downloadsGb.max}
              step={50}
              unit="GB/month"
              hint="A 50 GB game or movie counts as 50 GB."
              onChange={setDownloadsGb}
            />

            <UsageSlider
              id="users"
              label="People in household"
              icon={<UsersRound className="size-4" />}
              value={users}
              min={DATA_USAGE.limits.users.min}
              max={DATA_USAGE.limits.users.max}
              unit="users"
              hint="Everyone who regularly uses the connection."
              onChange={setUsers}
            />
          </div>
        </div>

        <div className="bg-sand-50/60 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
            Estimated monthly usage
          </p>
          <p
            aria-live="polite"
            aria-atomic="true"
            className="mt-2 font-mono text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl"
          >
            {formatNumber(result.monthlyGb)}
            <span className="ml-2 text-base font-medium text-ink-500">GB</span>
          </p>
          <p className="mt-2 text-sm text-ink-600">
            {result.planFit} · about {formatNumber(result.dailyGb)} GB per day
          </p>

          <div className="mt-5 rounded-2xl border border-ink-200/70 bg-white p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                Against a 1 TB cap
              </p>
              <p className="font-mono text-lg font-semibold text-ink-950">
                {result.capPercent}%
              </p>
            </div>
            <div className="relative mt-3 h-2.5 rounded-full bg-ink-100">
              <div
                className={cn(
                  'h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none',
                  result.monthlyGb > DATA_USAGE.capGb
                    ? 'bg-accent-500'
                    : 'bg-brand-600',
                )}
                style={{ width: `${Math.min(100, result.capPercent)}%` }}
              />
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs font-medium text-ink-600">
              <Info className="size-4 shrink-0 text-accent-600" aria-hidden="true" />
              {result.capLabel}
            </p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-ink-950">
              Where the data goes
            </h3>
            <div className="mt-3 space-y-3">
              {result.breakdown.map((category) => (
                <div
                  key={category.id}
                  className="rounded-2xl border border-ink-200/70 bg-white p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink-900">
                      <span className="text-ink-500" aria-hidden="true">
                        {categoryIcons[category.id]}
                      </span>
                      {category.label}
                    </p>
                    <p className="font-mono text-sm font-semibold text-ink-950">
                      {formatNumber(category.gb)} GB
                      <span className="ml-1.5 text-xs font-medium text-ink-500">
                        {category.share}%
                      </span>
                    </p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-ink-100">
                    <div
                      className={cn(
                        'h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none',
                        categoryColors[category.id],
                      )}
                      style={{ width: `${category.share}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-ink-500">
                    {category.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-ink-950 p-4">
            <p className="text-sm font-semibold text-white">What this means</p>
            <p className="mt-1 text-xs leading-5 text-ink-300">
              {result.advice}
            </p>
            <Link
              href="/providers"
              className="group mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition-colors hover:text-brand-200"
            >
              Compare unlimited plans
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
