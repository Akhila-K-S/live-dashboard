import type { ChartPoint, EventType, KpiSnapshot, LiveEvent } from '../types/event.ts'

const BUCKETS = 12

export const TIME_WINDOWS = [
  { ms: 30_000, label: '30s' },
  { ms: 60_000, label: '1m' },
  { ms: 180_000, label: '3m' },
] as const

export const BUFFER_SIZES = [120, 240, 360] as const

export const FLUSH_OPTIONS = [
  { ms: 50, label: '50ms' },
  { ms: 150, label: '150ms' },
  { ms: 500, label: '500ms' },
] as const

export type TypeFilter = EventType | 'all'

const currency = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const percent = new Intl.NumberFormat(undefined, {
  style: 'percent',
  maximumFractionDigits: 1,
})

const clock = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

export function formatCurrency(value: number): string {
  return currency.format(value)
}

export function formatPercent(value: number): string {
  return percent.format(value)
}

export function formatClock(timestamp: number): string {
  return clock.format(timestamp)
}

export function formatAge(timestamp: number, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}m ago`
}

export function chartClock(now: number, windowMs: number): number {
  const bucketMs = windowMs / BUCKETS
  return now - (now % bucketMs)
}

export function windowLabel(windowMs: number): string {
  return TIME_WINDOWS.find((item) => item.ms === windowMs)?.label ?? '1m'
}

export function bucketLabel(windowMs: number): string {
  const seconds = windowMs / BUCKETS / 1000
  const text = Number.isInteger(seconds) ? String(seconds) : seconds.toFixed(1)
  return `${text}s buckets`
}

export function visibleEvents(
  events: LiveEvent[],
  now: number,
  windowMs: number,
  type: TypeFilter,
): LiveEvent[] {
  return events.filter((event) => {
    if (type !== 'all' && event.type !== type) return false
    return now - event.timestamp <= windowMs
  })
}

export function deriveKpis(events: LiveEvent[]): KpiSnapshot {
  const exceptions = events.filter((event) => event.type === 'exception').length
  const volume = events.reduce((sum, event) => {
    return event.type === 'order' ? sum + event.amount : sum
  }, 0)
  const lanes = new Set(events.map((event) => event.lane))

  return {
    throughput: events.length,
    volume,
    exceptionRate: events.length === 0 ? 0 : exceptions / events.length,
    activeLanes: lanes.size,
  }
}

export function buildSeries(events: LiveEvent[], now: number, windowMs: number): ChartPoint[] {
  const bucketMs = windowMs / BUCKETS
  const start = now - windowMs
  const points: ChartPoint[] = []

  for (let index = 0; index < BUCKETS; index += 1) {
    const from = start + index * bucketMs
    const to = from + bucketMs
    let count = 0

    for (const event of events) {
      if (event.timestamp >= from && event.timestamp < to) count += 1
    }

    points.push({ t: to, count })
  }

  return points
}
