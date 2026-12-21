/**
 * Shared rules for the CableMover speed test.
 *
 * The browser widget and the route handlers stay deliberately small: this file
 * holds the timings, the published benchmarks and the display helpers so the
 * numbers mean the same thing everywhere on the page.
 */

export const SPEED_TEST = {
  /** Idle latency sampling window. */
  pingMs: 3000,
  /** Streaming download window (ping under load runs alongside it). */
  downloadMs: 11000,
  /** Chunked upload window. */
  uploadMs: 11000,
  /** Headline used in the UI — the three windows below add up to this. */
  totalSeconds: 25,
} as const

export const BENCHMARK = {
  /** FCC's current broadband benchmark: 100 Mbps down / 20 Mbps up. */
  fccDownload: 100,
  fccUpload: 20,
  /** CableMover's own floor for a plan we would recommend. */
  cableDownload: 300,
} as const

/** Full-scale value of the live dial. Faster connections simply pin it. */
export const GAUGE_MAX_MBPS = 1000

export type SpeedTestPhase =
  | 'idle'
  | 'ping'
  | 'download'
  | 'upload'
  | 'complete'
  | 'error'

export type VerdictTone = 'positive' | 'warning' | 'critical'

export type Verdict = {
  title: string
  description: string
  tone: VerdictTone
}

export function formatMbps(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0'
  if (value >= 100) return Math.round(value).toLocaleString('en-US')
  return value.toFixed(1)
}

export function formatMs(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0'
  return value < 10 ? value.toFixed(1) : Math.round(value).toString()
}

export function verdictFor(
  download: number,
  upload: number,
  ping: number,
): Verdict {
  if (download >= BENCHMARK.cableDownload && upload >= BENCHMARK.fccUpload) {
    return {
      title: 'Clears our 300 Mbps minimum',
      description:
        'Your download and upload speeds both clear the bars we use when recommending a plan. You are in good shape for a busy household, 4K streaming and video calls.',
      tone: 'positive',
    }
  }

  if (download >= BENCHMARK.fccDownload) {
    return {
      title:
        ping > 100
          ? 'Fast enough, but latency is holding it back'
          : 'Above the FCC benchmark, below our minimum',
      description:
        'You are past the FCC broadband benchmark of 100 Mbps down and 20 Mbps up, but under the 300 Mbps floor we use for a future-proof plan. A faster tier may be worth it if several people share the connection.',
      tone: 'warning',
    }
  }

  return {
    title: 'Below the FCC broadband benchmark',
    description:
      'This result is under 100 Mbps down. Before you shop for a new plan, try a wired connection and a second test — Wi-Fi and peak-hour congestion are common causes.',
    tone: 'critical',
  }
}
