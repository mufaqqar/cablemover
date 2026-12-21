'use client'

import Link from 'next/link'
import { type ReactNode, useState } from 'react'
import {
  ArrowRight,
  Boxes,
  CircleDot,
  House,
  Info,
  Layers,
  Lightbulb,
  MapPin,
  Move,
  Router,
  Wifi,
} from 'lucide-react'
import { cn } from '@/lib/utilities/cn'
import {
  calculateCoverage,
  clampHomeSize,
  PLACEMENT_OPTIONS,
  WIFI_COVERAGE,
  type CoverageResult,
  type FloorCount,
  type PlacementId,
} from '@/lib/wifi-coverage'

const numberFormatter = new Intl.NumberFormat('en-US')

const floorOptions = [
  { value: '1', label: '1 floor', icon: <House className="size-4" /> },
  { value: '2', label: '2 floors', icon: <Layers className="size-4" /> },
  { value: '3', label: '3+ floors', icon: <Boxes className="size-4" /> },
]

const placementIcons: Record<PlacementId, ReactNode> = {
  central: <CircleDot className="size-4" />,
  side: <Move className="size-4" />,
  closet: <MapPin className="size-4" />,
  lower: <Layers className="size-4" />,
}

function formatNumber(value: number) {
  return numberFormatter.format(value)
}

function OptionCard({
  name,
  value,
  checked,
  onChange,
  icon,
  label,
  hint,
}: {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  icon: ReactNode
  label: string
  hint?: string
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2',
        checked
          ? 'border-brand-300 bg-brand-50/70'
          : 'border-ink-200/70 bg-white hover:bg-sand-50',
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-xl',
          checked ? 'bg-brand-600 text-white' : 'bg-sand-100 text-ink-600',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink-900">{label}</span>
        {hint ? (
          <span className="mt-0.5 block text-xs leading-4 text-ink-500">
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  )
}

function ResultTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink-200/70 bg-white p-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500">
        {label}
      </p>
      <p className="mt-1.5 font-mono text-lg font-semibold leading-tight text-ink-950">
        {value}
      </p>
    </div>
  )
}

function nodePoints(
  count: number,
  floors: FloorCount,
  placement: PlacementId,
) {
  const primary =
    placement === 'central'
      ? { x: 200, y: 110 }
      : placement === 'side'
        ? { x: 55, y: 110 }
        : placement === 'closet'
          ? { x: 100, y: 175 }
          : { x: 200, y: 185 }

  const points = [primary]
  const floorHeight = 220 / floors

  for (let floor = 0; floor < floors; floor += 1) {
    const y = floorHeight * (floor + 0.5)
    for (const x of [330, 80, 200]) {
      if (points.length >= count) return points
      const candidate = { x, y }
      if (Math.hypot(candidate.x - primary.x, candidate.y - primary.y) < 55) {
        continue
      }
      if (
        points.some(
          (point) => Math.hypot(point.x - candidate.x, point.y - candidate.y) < 55,
        )
      ) {
        continue
      }
      points.push(candidate)
    }
  }

  return points
}

function CoverageSketch({
  result,
  floors,
  placement,
}: {
  result: CoverageResult
  floors: FloorCount
  placement: PlacementId
}) {
  const points = nodePoints(result.shownNodes, floors, placement)
  const floorHeight = 220 / floors
  const radius = Math.min(
    64,
    Math.max(
      34,
      38 +
        (result.perUnitSqFt / WIFI_COVERAGE.baseCoverageSqFt) * 22,
    ),
  )

  return (
    <div className="mt-5 rounded-3xl border border-ink-200/70 bg-white p-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
          Placement sketch
        </p>
        <p className="text-[11px] text-ink-400">Not to scale</p>
      </div>
      <svg
        viewBox="0 0 400 220"
        className="mt-2 h-44 w-full"
        role="img"
        aria-label={`${floors === 1 ? 'One floor' : `${floors} floors`}, ${result.setupLabel} placement sketch`}
      >
        <defs>
          <radialGradient id="wifi-coverage-glow">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="398"
          height="218"
          rx="18"
          className="fill-white stroke-ink-200"
          strokeWidth="2"
        />
        {Array.from({ length: floors - 1 }, (_, index) => (
          <line
            key={index}
            x1="0"
            x2="400"
            y1={(index + 1) * floorHeight}
            y2={(index + 1) * floorHeight}
            className="stroke-ink-200"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
        ))}
        {Array.from({ length: floors }, (_, index) => (
          <text
            key={index}
            x="14"
            y={index * floorHeight + 18}
            className="fill-ink-400"
            fontSize="10"
          >
            Floor {index + 1}
          </text>
        ))}
        {points.map((point, index) => (
          <g key={`${point.x}-${point.y}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r={radius}
              fill="url(#wifi-coverage-glow)"
            />
            <circle
              cx={point.x}
              cy={point.y}
              r="9"
              className={index === 0 ? 'fill-brand-600' : 'fill-accent-500'}
            />
            <circle cx={point.x} cy={point.y} r="3.5" className="fill-white" />
            <text
              x={point.x}
              y={point.y - 15}
              textAnchor="middle"
              className="fill-ink-700"
              fontSize="10"
              fontWeight="600"
            >
              {index === 0 ? 'Router' : `Node ${index + 1}`}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function WifiCoverageCalculator() {
  const [homeSizeInput, setHomeSizeInput] = useState(
    String(WIFI_COVERAGE.defaultSqFt),
  )
  const [homeSizeTouched, setHomeSizeTouched] = useState(false)
  const [floors, setFloors] = useState<FloorCount>(2)
  const [placement, setPlacement] = useState<PlacementId>('central')

  const numericHomeSize = Number(homeSizeInput)
  const validHomeSize =
    homeSizeInput.trim() !== '' &&
    Number.isFinite(numericHomeSize) &&
    numericHomeSize >= WIFI_COVERAGE.minSqFt &&
    numericHomeSize <= WIFI_COVERAGE.maxSqFt
  const showHomeSizeError = homeSizeTouched && !validHomeSize
  const homeSize = validHomeSize
    ? Math.round(numericHomeSize)
    : clampHomeSize(numericHomeSize)

  const result = calculateCoverage({ homeSize, floors, placement })
  const headroomLabel =
    result.headroom < 0 ? 'Tight' : `+${result.headroom}%`

  return (
    <div className="overflow-hidden rounded-4xl border border-ink-200/70 bg-white shadow-soft">
      <div className="grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div className="border-b border-ink-200/70 p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-ink-950 text-brand-300">
              <Router className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                Your home
              </p>
              <h2 className="text-xl font-semibold tracking-tight text-ink-950">
                Tell us about your space
              </h2>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="home-size"
                className="text-sm font-semibold text-ink-900"
              >
                Home size
              </label>
              <span className="text-xs text-ink-500">Square feet</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                id="home-size"
                type="number"
                inputMode="numeric"
                min={WIFI_COVERAGE.minSqFt}
                max={WIFI_COVERAGE.maxSqFt}
                step="50"
                value={homeSizeInput}
                onChange={(event) => setHomeSizeInput(event.target.value)}
                onBlur={() => setHomeSizeTouched(true)}
                aria-invalid={showHomeSizeError || undefined}
                aria-describedby={
                  showHomeSizeError ? 'home-size-error' : 'home-size-help'
                }
                className="h-12 w-32 rounded-2xl border border-ink-200 bg-white px-4 font-mono text-lg font-semibold text-ink-950 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none"
              />
              <span className="text-sm font-medium text-ink-500">sq ft</span>
            </div>
            <input
              type="range"
              min={WIFI_COVERAGE.minSqFt}
              max={WIFI_COVERAGE.maxSqFt}
              step="50"
              value={homeSize}
              onChange={(event) => setHomeSizeInput(event.target.value)}
              aria-label="Home size in square feet"
              className="mt-4 w-full accent-brand-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-ink-400">
              <span>{formatNumber(WIFI_COVERAGE.minSqFt)} sq ft</span>
              <span>{formatNumber(WIFI_COVERAGE.maxSqFt)} sq ft</span>
            </div>
            {showHomeSizeError ? (
              <p
                id="home-size-error"
                role="alert"
                className="mt-2 text-xs font-medium text-red-700"
              >
                Enter a home size between {WIFI_COVERAGE.minSqFt} and{' '}
                {formatNumber(WIFI_COVERAGE.maxSqFt)} square feet.
              </p>
            ) : (
              <p id="home-size-help" className="mt-2 text-xs text-ink-500">
                Use your finished living area, not the lot size.
              </p>
            )}
          </div>

          <fieldset className="mt-8">
            <legend className="text-sm font-semibold text-ink-900">
              Number of floors
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {floorOptions.map((option) => (
                <OptionCard
                  key={option.value}
                  name="floors"
                  value={option.value}
                  checked={floors === Number(option.value)}
                  onChange={(value) => setFloors(Number(value) as FloorCount)}
                  icon={option.icon}
                  label={option.label}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="text-sm font-semibold text-ink-900">
              Where is the main router?
            </legend>
            <p className="mt-1 text-xs text-ink-500">
              Think about where the router lives today, not where you wish it
              were.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {PLACEMENT_OPTIONS.map((option) => (
                <OptionCard
                  key={option.id}
                  name="placement"
                  value={option.id}
                  checked={placement === option.id}
                  onChange={(value) => setPlacement(value as PlacementId)}
                  icon={placementIcons[option.id]}
                  label={option.label}
                  hint={option.hint}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <div className="bg-sand-50/60 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                Your recommendation
              </p>
              <p
                aria-live="polite"
                aria-atomic="true"
                className="mt-2 text-3xl font-semibold tracking-tight text-ink-950"
              >
                {result.setupLabel}
              </p>
              <p className="mt-2 max-w-lg text-sm leading-6 text-ink-600">
                {result.summary}
              </p>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
              <Wifi className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <ResultTile
              label="Recommended"
              value={result.setupLabel}
            />
            <ResultTile
              label="Reach per unit"
              value={`~${formatNumber(result.perUnitSqFt)} sq ft`}
            />
            <ResultTile label="Coverage margin" value={headroomLabel} />
          </div>

          <CoverageSketch
            result={result}
            floors={floors}
            placement={placement}
          />

          <p className="mt-4 text-xs font-medium text-ink-500">
            {result.backhaul}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-200/70 bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                <Info className="size-4 text-accent-600" aria-hidden="true" />
                Likely weak spots
              </p>
              <ul className="mt-3 space-y-2">
                {result.weakZones.map((zone) => (
                  <li
                    key={zone}
                    className="flex gap-2 text-sm leading-5 text-ink-600"
                  >
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-500" />
                    {zone}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-ink-200/70 bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                <Lightbulb
                  className="size-4 text-brand-600"
                  aria-hidden="true"
                />
                Setup notes
              </p>
              <ul className="mt-3 space-y-2">
                {result.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex gap-2 text-sm leading-5 text-ink-600"
                  >
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink-950 p-4">
            <div>
              <p className="text-sm font-semibold text-white">
                Want to check the plan itself?
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-300">
                Mesh extends Wi-Fi. Your internet plan still sets the speed
                ceiling.
              </p>
            </div>
            <Link
              href="/speed-test"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition-colors hover:text-brand-200"
            >
              Run a speed test
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
