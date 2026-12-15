import { describe, expect, it } from 'vitest'
import type { LiveEvent } from '../types/event.ts'
import { buildSeries, chartClock, deriveKpis, visibleEvents } from '../utils/helpers.ts'

const now = Date.UTC(2026, 5, 1, 12, 0, 0)

function event(id: string, type: LiveEvent['type'], ageMs: number): LiveEvent {
  return {
    id,
    type,
    timestamp: now - ageMs,
    lane: 'Dock 4',
    amount: type === 'order' ? 50 : 0,
    message: 'Lane update',
  }
}

describe('desk filters', () => {
  const source = [
    event('new', 'order', 1_000),
    event('old', 'exception', 50_000),
    event('scan', 'scan', 2_000),
  ]

  it('keeps only the selected type inside the window', () => {
    const visible = visibleEvents(source, now, 30_000, 'order')
    expect(visible.map((item) => item.id)).toEqual(['new'])
  })

  it('derives totals from the visible events only', () => {
    const kpis = deriveKpis(visibleEvents(source, now, 60_000, 'all'))
    expect(kpis.throughput).toBe(3)
    expect(kpis.volume).toBe(50)
    expect(kpis.exceptionRate).toBeCloseTo(1 / 3)
    expect(kpis.activeLanes).toBe(1)
  })

  it('holds the chart clock steady inside one bucket', () => {
    const windowMs = 60_000
    expect(chartClock(now, windowMs)).toBe(chartClock(now + 1_000, windowMs))
    const series = buildSeries(visibleEvents(source, now, windowMs, 'all'), chartClock(now, windowMs), windowMs)
    expect(series).toHaveLength(12)
    expect(series.reduce((sum, point) => sum + point.count, 0)).toBe(3)
  })
})
