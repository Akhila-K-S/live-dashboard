import { useMemo, useState } from 'react'
import type { ChartPoint, KpiSnapshot, LiveEvent } from '../types/event.ts'
import {
  bucketLabel,
  buildSeries,
  chartClock,
  deriveKpis,
  visibleEvents,
  windowLabel,
  type TypeFilter,
} from '../utils/helpers.ts'

export interface DeskView {
  events: LiveEvent[]
  kpis: KpiSnapshot
  series: ChartPoint[]
  rangeLabel: string
  caption: string
}

function sameIds(left: LiveEvent[], right: LiveEvent[]): boolean {
  if (left.length !== right.length) return false
  for (let index = 0; index < left.length; index += 1) {
    if (left[index]?.id !== right[index]?.id) return false
  }
  return true
}

export function useDeskView(
  source: LiveEvent[],
  now: number,
  windowMs: number,
  typeFilter: TypeFilter,
): DeskView {
  const filtered = visibleEvents(source, now, windowMs, typeFilter)
  const [cached, setCached] = useState(filtered)
  if (!sameIds(cached, filtered)) setCached(filtered)
  const events = sameIds(cached, filtered) ? cached : filtered
  const kpis = useMemo(() => deriveKpis(events), [events])
  const chartNow = chartClock(now, windowMs)
  const series = useMemo(() => buildSeries(events, chartNow, windowMs), [events, chartNow, windowMs])
  const rangeLabel = windowLabel(windowMs)
  const caption = `${typeFilter === 'all' ? 'All types' : typeFilter} over the last ${rangeLabel}, ${bucketLabel(windowMs)}`

  return { events, kpis, series, rangeLabel, caption }
}
