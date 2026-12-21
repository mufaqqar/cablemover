'use client'

import { useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  Gauge as GaugeIcon,
  LoaderCircle,
  RotateCcw,
  Square,
  Timer,
  Waves,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  BENCHMARK,
  GAUGE_MAX_MBPS,
  SPEED_TEST,
  formatMbps,
  formatMs,
  verdictFor,
  type SpeedTestPhase,
} from '@/lib/speed-test'
import { cn } from '@/lib/utilities/cn'

const CHART_MAX = {
  download: 1000,
  upload: 500,
  ping: 200,
} as const

const PHASE_LABEL: Record<SpeedTestPhase, string> = {
  idle: 'Ready to test',
  ping: 'Measuring latency',
  download: 'Measuring download & ping under load',
  upload: 'Measuring upload',
  complete: 'Test complete',
  error: 'Test stopped',
}

class Cancelled extends Error {}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

function median(values: number[]): number {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

function jitterOf(values: number[]): number {
  if (values.length < 2) return 0
  let total = 0
  for (let index = 1; index < values.length; index += 1) {
    total += Math.abs(values[index] - values[index - 1])
  }
  return total / (values.length - 1)
}

function withSample(previous: number[], value: number, cap = 80): number[] {
  return previous.length >= cap
    ? [...previous.slice(previous.length - cap + 1), value]
    : [...previous, value]
}

function Dial({
  value,
  max,
  unit,
  label,
  tone,
}: {
  value: number
  max: number
  unit: string
  label: string
  tone: 'brand' | 'accent' | 'ink'
}) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))
  const stroke = {
    brand: 'text-brand-500',
    accent: 'text-accent-400',
    ink: 'text-ink-400',
  }[tone]

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[264px]">
      <svg
        viewBox="0 0 200 200"
        className="size-full -rotate-90"
        role="img"
        aria-label={`${label}: ${unit === 'Mbps' ? formatMbps(value) : formatMs(value)} ${unit}`}
      >
        <circle
          cx="100"
          cy="100"
          r="82"
          fill="none"
          strokeWidth="14"
          className="text-ink-100"
          stroke="currentColor"
        />
        <circle
          cx="100"
          cy="100"
          r="82"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - percent}
          className={cn(
            'transition-[stroke-dashoffset] duration-200 ease-out motion-reduce:transition-none',
            stroke,
          )}
          stroke="currentColor"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
          {label}
        </span>
        <span className="mt-1 font-mono text-5xl font-semibold tracking-tight text-ink-950 sm:text-6xl">
          {unit === 'Mbps' ? formatMbps(value) : formatMs(value)}
        </span>
        <span className="mt-1 text-sm font-medium text-ink-500">{unit}</span>
      </div>
    </div>
  )
}

function LiveChart({
  series,
  max,
  tone,
  label,
  marker,
}: {
  series: number[]
  max: number
  tone: 'brand' | 'accent' | 'ink'
  label: string
  marker?: { value: number; label: string }
}) {
  const width = 320
  const height = 84
  const visible = series.slice(-60)
  const step = width / 59
  const toY = (value: number) =>
    height - 4 - Math.min(1, Math.max(0, value / max)) * (height - 10)
  const coordinates = visible.map(
    (value, index) => `${(index * step).toFixed(1)},${toY(value).toFixed(1)}`,
  )
  const line = coordinates.join(' ')
  const area = coordinates.length
    ? `0,${height} ${line} ${((visible.length - 1) * step).toFixed(1)},${height}`
    : ''
  const color = {
    brand: { stroke: 'stroke-brand-500', fill: 'fill-brand-500/15' },
    accent: { stroke: 'stroke-accent-400', fill: 'fill-accent-400/15' },
    ink: { stroke: 'stroke-ink-400', fill: 'fill-ink-400/10' },
  }[tone]

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-24 w-full"
        role="img"
        aria-label={`${label} over time`}
      >
        {[0.25, 0.5, 0.75].map((fraction) => (
          <line
            key={fraction}
            x1="0"
            x2={width}
            y1={height * fraction}
            y2={height * fraction}
            stroke="currentColor"
            className="text-ink-100"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {marker ? (
          <line
            x1="0"
            x2={width}
            y1={toY(marker.value)}
            y2={toY(marker.value)}
            stroke="currentColor"
            className="text-accent-400"
            strokeWidth="1"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        {area ? <polygon points={area} className={color.fill} /> : null}
        {line ? (
          <polyline
            points={line}
            fill="none"
            className={color.stroke}
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
      </svg>
      {marker ? (
        <span className="pointer-events-none absolute right-0 top-0 text-[10px] font-medium text-accent-700">
          {marker.label}
        </span>
      ) : null}
      {!visible.length ? (
        <span className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-ink-400">
          Waiting for samples…
        </span>
      ) : null}
    </div>
  )
}

function MetricTile({
  icon,
  label,
  value,
  unit,
  active,
}: {
  icon: ReactNode
  label: string
  value: number
  unit: string
  active: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border p-3.5 transition-colors sm:p-4',
        active
          ? 'border-brand-300 bg-brand-50/70'
          : 'border-ink-200/70 bg-white',
      )}
    >
      <div className="flex items-center gap-2 text-ink-500">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-[0.1em]">
          {label}
        </span>
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-ink-950">
        {unit === 'Mbps' ? formatMbps(value) : formatMs(value)}
        <span className="ml-1 text-xs font-medium text-ink-500">{unit}</span>
      </p>
    </div>
  )
}

function ComparisonBar({
  label,
  value,
  max,
  markers,
  unit = 'Mbps',
  invert = false,
}: {
  label: string
  value: number
  max: number
  markers: { at: number; label: string }[]
  unit?: string
  invert?: boolean
}) {
  const fill = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="rounded-2xl border border-ink-200/70 bg-white p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
          {label}
        </p>
        <p className="font-mono text-lg font-semibold text-ink-950">
          {unit === 'Mbps' ? formatMbps(value) : formatMs(value)}
          <span className="ml-1 text-xs font-medium text-ink-500">{unit}</span>
        </p>
      </div>
      <div className="relative mt-4 h-2.5 rounded-full bg-ink-100">
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            invert ? 'bg-brand-500' : 'bg-brand-600',
          )}
          style={{ width: `${fill}%` }}
        />
        {markers.map((marker) => (
          <span
            key={marker.label}
            className="absolute top-[-5px] h-5 w-0.5 rounded-full bg-accent-500"
            style={{ left: `${Math.min(98, (marker.at / max) * 100)}%` }}
            title={`${marker.label}: ${marker.at} ${unit}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-500">
        {markers.map((marker) => (
          <span key={marker.label} className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-accent-500" />
            {marker.label} · {marker.at} {unit}
          </span>
        ))}
      </div>
    </div>
  )
}

export function SpeedTest() {
  const runIdRef = useRef(0)
  const abortRef = useRef<AbortController | null>(null)

  const [phase, setPhase] = useState<SpeedTestPhase>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [progress, setProgress] = useState(0)
  const [download, setDownload] = useState(0)
  const [upload, setUpload] = useState(0)
  const [ping, setPing] = useState(0)
  const [jitter, setJitter] = useState(0)
  const [loadedPing, setLoadedPing] = useState(0)
  const [downloadSeries, setDownloadSeries] = useState<number[]>([])
  const [uploadSeries, setUploadSeries] = useState<number[]>([])
  const [pingSeries, setPingSeries] = useState<number[]>([])
  const [loadedPingSeries, setLoadedPingSeries] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)

  const running = phase === 'ping' || phase === 'download' || phase === 'upload'
  const verdict = verdictFor(download, upload, ping)
  const bufferbloat = Math.max(0, loadedPing - ping)

  function clearState() {
    setPhase('idle')
    setElapsed(0)
    setProgress(0)
    setDownload(0)
    setUpload(0)
    setPing(0)
    setJitter(0)
    setLoadedPing(0)
    setDownloadSeries([])
    setUploadSeries([])
    setPingSeries([])
    setLoadedPingSeries([])
    setError(null)
  }

  function stop() {
    runIdRef.current += 1
    abortRef.current?.abort()
    abortRef.current = null
    clearState()
  }

  async function start() {
    runIdRef.current += 1
    const runId = runIdRef.current
    const controller = new AbortController()
    abortRef.current = controller
    const { signal } = controller
    clearState()
    setPhase('ping')

    const check = () => {
      if (runIdRef.current !== runId || signal.aborted) throw new Cancelled()
    }

    const measureLatency = async (
      durationMs: number,
      underLoad: boolean,
      onSample: (value: number, samples: number[]) => void,
    ) => {
      const samples: number[] = []
      const began = performance.now()
      await fetch(`/api/speed-test/ping?warmup=${Date.now()}`, {
        cache: 'no-store',
        signal,
      })
      check()

      let index = 0
      while (performance.now() - began < durationMs) {
        const sent = performance.now()
        const response = await fetch(
          `/api/speed-test/ping?t=${Date.now()}-${underLoad ? 'load' : 'idle'}-${index++}`,
          { cache: 'no-store', signal },
        )
        if (!response.ok) throw new Error('The latency check did not complete.')
        await response.arrayBuffer()
        const rtt = performance.now() - sent
        samples.push(rtt)
        onSample(rtt, samples)
        await sleep(underLoad ? 380 : 240)
        check()
      }

      const usable = samples.slice(Math.min(2, Math.max(0, samples.length - 1)))
      return { value: median(usable), jitter: jitterOf(usable) }
    }

    const measureDownload = async () => {
      const began = performance.now()
      let totalBytes = 0
      let activeMs = 0
      let windowStart = 0
      let windowBytes = 0

      while (performance.now() - began < SPEED_TEST.downloadMs) {
        const response = await fetch(
          `/api/speed-test/download?bytes=${64 * 1024 * 1024}&t=${Date.now()}`,
          { cache: 'no-store', signal },
        )
        if (!response.ok) throw new Error('The download check did not complete.')
        const reader = response.body?.getReader()
        if (!reader) throw new Error('Your browser does not support streaming.')

        let streamStart = 0
        let streamEnd = 0

        try {
          for (;;) {
            const { done, value } = await reader.read()
            if (done) break
            const now = performance.now()
            if (!streamStart) streamStart = now
            streamEnd = now
            if (!windowStart) windowStart = now

            const size = value?.byteLength ?? 0
            totalBytes += size
            windowBytes += size

            if (now - windowStart >= 180) {
              const instantaneous =
                (windowBytes * 8) / ((now - windowStart) * 1000)
              setDownload(instantaneous)
              setDownloadSeries((previous) => withSample(previous, instantaneous))
              windowBytes = 0
              windowStart = now
            }

            if (performance.now() - began >= SPEED_TEST.downloadMs) break
          }
        } finally {
          if (streamStart && streamEnd) activeMs += streamEnd - streamStart
          try {
            await reader.cancel()
          } catch {
            // The stream may already be closed.
          }
          reader.releaseLock()
        }

        check()
      }

      return activeMs > 0 ? (totalBytes * 8) / (activeMs * 1000) : 0
    }

    const measureUpload = async (idleLatency: number) => {
      const chunkBytes = 2 * 1024 * 1024
      const payload = new Uint8Array(chunkBytes)
      for (let offset = 0; offset < chunkBytes; offset += 64 * 1024) {
        crypto.getRandomValues(payload.subarray(offset, offset + 64 * 1024))
      }
      const body = payload.buffer as ArrayBuffer

      const began = performance.now()
      let totalBytes = 0
      let activeMs = 0
      const overhead = Math.min(idleLatency * 0.5, 25)

      while (performance.now() - began < SPEED_TEST.uploadMs) {
        const sent = performance.now()
        const response = await fetch(`/api/speed-test/upload?t=${Date.now()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body,
          cache: 'no-store',
          signal,
        })
        if (!response.ok) throw new Error('The upload check did not complete.')
        await response.arrayBuffer()
        const roundTrip = performance.now() - sent
        const effectiveMs = Math.max(roundTrip - overhead, 1)
        const instantaneous = (chunkBytes * 8) / (effectiveMs * 1000)

        totalBytes += chunkBytes
        activeMs += effectiveMs
        setUpload(instantaneous)
        setUploadSeries((previous) => withSample(previous, instantaneous))
        check()
      }

      return activeMs > 0 ? (totalBytes * 8) / (activeMs * 1000) : 0
    }

    const totalMs =
      (SPEED_TEST.pingMs + SPEED_TEST.downloadMs + SPEED_TEST.uploadMs) / 1000
    const beganAt = performance.now()
    const ticker = setInterval(() => {
      const seconds = (performance.now() - beganAt) / 1000
      setElapsed(Math.min(totalMs, seconds))
      setProgress(Math.min(1, seconds / totalMs))
    }, 250)

    try {
      const idle = await measureLatency(
        SPEED_TEST.pingMs,
        false,
        (value, samples) => {
          setPing(value)
          if (samples.length > 2) setJitter(jitterOf(samples.slice(2)))
          setPingSeries((previous) => withSample(previous, value))
        },
      )
      setPing(idle.value)
      setJitter(idle.jitter)
      check()

      setPhase('download')
      const [downloadResult, loadedResult] = await Promise.all([
        measureDownload(),
        measureLatency(SPEED_TEST.downloadMs, true, (value, samples) => {
          setLoadedPing(value)
          if (samples.length > 2) {
            setLoadedPingSeries((previous) => withSample(previous, value))
          }
        }),
      ])
      setDownload(downloadResult)
      setLoadedPing(loadedResult.value)
      check()

      setPhase('upload')
      const uploadResult = await measureUpload(idle.value)
      setUpload(uploadResult)
      check()

      setElapsed(totalMs)
      setProgress(1)
      setPhase('complete')
    } catch (caught) {
      // A stop (or a newer run) ends any in-flight fetch with an AbortError.
      // That is not a failure the visitor needs to see.
      if (runIdRef.current !== runId || signal.aborted) return
      if (!(caught instanceof Cancelled)) {
        controller.abort()
        setError(
          caught instanceof Error
            ? caught.message
            : 'The test could not be completed. Check your connection and try again.',
        )
        setPhase('error')
      }
    } finally {
      clearInterval(ticker)
      if (abortRef.current === controller) abortRef.current = null
    }
  }

  const dial =
    phase === 'ping'
      ? { value: ping, max: CHART_MAX.ping, unit: 'ms', label: 'Idle ping', tone: 'ink' as const }
      : phase === 'upload'
        ? { value: upload, max: CHART_MAX.upload, unit: 'Mbps', label: 'Upload speed', tone: 'accent' as const }
        : phase === 'download'
          ? { value: download, max: CHART_MAX.download, unit: 'Mbps', label: 'Download speed', tone: 'brand' as const }
          : {
              value: download,
              max: CHART_MAX.download,
              unit: 'Mbps',
              label: phase === 'complete' ? 'Download speed' : 'Ready to test',
              tone: 'brand' as const,
            }

  const activeChart =
    phase === 'ping'
      ? {
          series: pingSeries,
          max: CHART_MAX.ping,
          tone: 'ink' as const,
          label: 'Idle ping',
          marker: undefined,
        }
      : phase === 'upload'
        ? {
            series: uploadSeries,
            max: CHART_MAX.upload,
            tone: 'accent' as const,
            label: 'Upload speed',
            marker: { value: BENCHMARK.fccUpload, label: 'FCC 20' },
          }
        : {
            series: downloadSeries,
            max: CHART_MAX.download,
            tone: 'brand' as const,
            label: 'Download speed',
            marker: { value: BENCHMARK.fccDownload, label: 'FCC 100' },
          }

  return (
    <div className="rounded-4xl border border-ink-200/70 bg-white p-5 shadow-soft sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold',
              running
                ? 'bg-brand-50 text-brand-800'
                : phase === 'complete'
                  ? 'bg-brand-600 text-white'
                  : phase === 'error'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-sand-100 text-ink-700',
            )}
          >
            {running ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : phase === 'complete' ? (
              <Check className="size-3.5" />
            ) : (
              <GaugeIcon className="size-3.5" />
            )}
            <span aria-live="polite">{PHASE_LABEL[phase]}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
            <Timer className="size-3.5" />
            <span className="font-mono">
              {elapsed.toFixed(0)}s / {SPEED_TEST.totalSeconds}s
            </span>
          </span>
        </div>
        <p className="text-xs text-ink-500">
          Measured against CableMover servers · no account needed
        </p>
      </div>

      <div
        className="mt-5 h-1.5 overflow-hidden rounded-full bg-ink-100"
        role="progressbar"
        aria-label="Speed test progress"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400 transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0">
          <Dial {...dial} />
          <div className="mt-5 rounded-2xl border border-ink-200/70 bg-sand-50/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-600">
                Live trace
              </p>
              <p className="text-[11px] text-ink-500">
                {running ? 'Updating as data arrives' : 'Start a test to draw'}
              </p>
            </div>
            <LiveChart {...activeChart} />
          </div>

          {loadedPingSeries.length > 0 &&
          (phase === 'download' || phase === 'complete') ? (
            <div className="mt-4 rounded-2xl border border-ink-200/70 bg-sand-50/60 p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-600">
                  Ping under load trace
                </p>
                <p className="text-[11px] text-ink-500">
                  Latency while data is streaming
                </p>
              </div>
              <LiveChart
                series={loadedPingSeries}
                max={CHART_MAX.ping}
                tone="ink"
                label="Ping under load"
                marker={{ value: 50, label: '50 ms' }}
              />
            </div>
          ) : null}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
            Test stages
          </p>
          <ol className="mt-4 space-y-2">
            {[
              { key: 'ping', label: 'Idle ping & jitter', icon: Activity },
              { key: 'download', label: 'Download + ping under load', icon: ArrowDownToLine },
              { key: 'upload', label: 'Upload speed', icon: ArrowUpFromLine },
              { key: 'complete', label: 'Your result', icon: Check },
            ].map((step) => {
              const order = ['ping', 'download', 'upload', 'complete']
              const currentIndex = order.indexOf(phase === 'error' ? 'idle' : phase)
              const stepIndex = order.indexOf(step.key)
              const done = currentIndex > stepIndex || phase === 'complete'
              const active = currentIndex === stepIndex && running
              return (
                <li
                  key={step.key}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm transition-colors',
                    active
                      ? 'bg-brand-50 text-brand-900 ring-1 ring-inset ring-brand-200'
                      : done
                        ? 'bg-sand-50 text-ink-800'
                        : 'text-ink-500',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full',
                      active
                        ? 'bg-brand-600 text-white'
                        : done
                          ? 'bg-ink-900 text-white'
                          : 'bg-ink-100 text-ink-400',
                    )}
                  >
                    {active ? (
                      <LoaderCircle className="size-3.5 animate-spin" />
                    ) : done ? (
                      <Check className="size-3.5" />
                    ) : (
                      <step.icon className="size-3.5" />
                    )}
                  </span>
                  <span className="font-medium">{step.label}</span>
                </li>
              )
            })}
          </ol>

          <div className="mt-5 rounded-2xl border border-ink-200/70 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
              All readings
            </p>
            <div className="mt-3 grid gap-2.5">
              <MetricTile
                icon={<ArrowDownToLine className="size-3.5" />}
                label="Download"
                value={download}
                unit="Mbps"
                active={phase === 'download' || phase === 'complete'}
              />
              <MetricTile
                icon={<ArrowUpFromLine className="size-3.5" />}
                label="Upload"
                value={upload}
                unit="Mbps"
                active={phase === 'upload' || phase === 'complete'}
              />
              <MetricTile
                icon={<Activity className="size-3.5" />}
                label="Idle ping"
                value={ping}
                unit="ms"
                active={phase === 'ping' || phase === 'complete'}
              />
              <MetricTile
                icon={<Waves className="size-3.5" />}
                label="Jitter"
                value={jitter}
                unit="ms"
                active={phase === 'complete'}
              />
              <MetricTile
                icon={<Zap className="size-3.5" />}
                label="Ping under load"
                value={loadedPing}
                unit="ms"
                active={phase === 'download' || phase === 'complete'}
              />
            </div>
          </div>
        </div>
      </div>

      {phase === 'complete' ? (
        <div className="mt-8 rounded-3xl border border-brand-200 bg-brand-50/60 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="dark" size="lg" onClick={start}>
              <RotateCcw className="size-4" />
              Test again
            </Button>
            <p className="text-xs text-brand-800">
              Want a second reading? Run it again any time.
            </p>
          </div>
          <div className="mt-5 border-t border-brand-200/70 pt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
              Your result
            </p>
            <h3
              className={cn(
                'mt-2 text-xl font-semibold tracking-tight sm:text-2xl',
                verdict.tone === 'positive'
                  ? 'text-brand-900'
                  : verdict.tone === 'warning'
                    ? 'text-accent-700'
                    : 'text-red-700',
              )}
            >
              {verdict.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-700">
              {verdict.description}
            </p>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <ComparisonBar
              label="Download"
              value={download}
              max={GAUGE_MAX_MBPS}
              markers={[
                { at: BENCHMARK.fccDownload, label: 'FCC benchmark' },
                { at: BENCHMARK.cableDownload, label: 'Our minimum' },
              ]}
            />
            <ComparisonBar
              label="Upload"
              value={upload}
              max={CHART_MAX.upload}
              markers={[{ at: BENCHMARK.fccUpload, label: 'FCC benchmark' }]}
            />
            <ComparisonBar
              label="Added latency under load"
              value={bufferbloat}
              max={100}
              unit="ms"
              markers={[{ at: 30, label: 'Good limit' }]}
              invert
            />
          </div>
        </div>
      ) : null}

      {phase === 'error' && error ? (
        <p
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {running ? (
          <Button variant="dark" size="lg" onClick={stop}>
            <Square className="size-4" />
            Stop test
          </Button>
        ) : (
          <Button variant="primary" size="lg" onClick={start}>
            <GaugeIcon className="size-4" />
            {phase === 'complete' ? 'Run another test' : 'Start speed test'}
          </Button>
        )}
        <p className="text-xs leading-5 text-ink-500">
          Keep this tab open while the test runs. VPNs, other downloads and Wi-Fi
          interference can change your result.
        </p>
      </div>
    </div>
  )
}
