import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { feedLabel, openStream, type StreamHandle } from '../services/streamClient.ts'
import type { ChartPoint, ConnectionStatus, KpiSnapshot, LiveEvent } from '../types/event.ts'
import { buildSeries, deriveKpis } from '../utils/helpers.ts'
import { parseEvent } from '../utils/validate.ts'

const MAX_EVENTS = 80

export interface LiveStream {
  status: ConnectionStatus
  events: LiveEvent[]
  kpis: KpiSnapshot
  series: ChartPoint[]
  received: number
  dropped: number
  feed: string
  ready: boolean
  reconnect: () => void
}

export function useLiveStream(): LiveStream {
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [events, setEvents] = useState<LiveEvent[]>([])
  const [received, setReceived] = useState(0)
  const [dropped, setDropped] = useState(0)
  const [ready, setReady] = useState(false)
  const handleRef = useRef<StreamHandle | null>(null)

  useEffect(() => {
    const handle = openStream({
      onStatus: (next) => {
        setStatus(next)
        if (next === 'live') setReady(true)
      },
      onMessage: (raw) => {
        setReceived((count) => count + 1)
        const event = parseEvent(raw)
        if (!event) {
          setDropped((count) => count + 1)
          return
        }
        setEvents((current) => [event, ...current].slice(0, MAX_EVENTS))
      },
    })

    handleRef.current = handle
    return () => {
      handle.close()
      handleRef.current = null
    }
  }, [])

  const kpis = useMemo(() => deriveKpis(events), [events])
  const series = useMemo(() => buildSeries(events), [events])

  const reconnect = useCallback(() => {
    handleRef.current?.reconnect()
  }, [])

  return {
    status,
    events,
    kpis,
    series,
    received,
    dropped,
    feed: feedLabel(),
    ready,
    reconnect,
  }
}
