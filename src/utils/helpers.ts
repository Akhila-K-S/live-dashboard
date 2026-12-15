import type { ChartPoint, KpiSnapshot, LiveEvent } from '../types/event.ts'

const WINDOW_MS = 60_000
const BUCKET_MS = 5_000
const BUCKETS = 12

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

export function deriveKpis(events: LiveEvent[], now = Date.now()): KpiSnapshot {
  const recent = events.filter((event) => now - event.timestamp <= WINDOW_MS)
  const exceptions = recent.filter((event) => event.type === 'exception').length
  const volume = recent.reduce((sum, event) => {
    return event.type === 'order' ? sum + event.amount : sum
  }, 0)
  const lanes = new Set(recent.map((event) => event.lane))

  return {
    throughput: recent.length,
    volume,
    exceptionRate: recent.length === 0 ? 0 : exceptions / recent.length,
    activeLanes: lanes.size,
  }
}

export function buildSeries(events: LiveEvent[], now = Date.now()): ChartPoint[] {
  const start = now - BUCKETS * BUCKET_MS
  const points: ChartPoint[] = []

  for (let index = 0; index < BUCKETS; index += 1) {
    const from = start + index * BUCKET_MS
    const to = from + BUCKET_MS
    let orders = 0
    let exceptions = 0

    for (const event of events) {
      if (event.timestamp < from || event.timestamp >= to) continue
      if (event.type === 'order') orders += 1
      if (event.type === 'exception') exceptions += 1
    }

    points.push({ t: to, orders, exceptions })
  }

  return points
}
