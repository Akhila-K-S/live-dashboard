import { useCallback, useEffect, useRef, useState } from 'react'
import { feedLabel, openStream, type StreamHandle } from '../services/streamClient.ts'
import type { ConnectionDetail, ConnectionStatus, LiveEvent } from '../types/event.ts'
import { ingestBatch } from '../utils/ingest.ts'

export interface LiveStream {
  status: ConnectionStatus
  events: LiveEvent[]
  received: number
  dropped: number
  feed: string
  notice: string
  now: number
  ready: boolean
  reconnect: () => void
  pause: () => void
  resume: () => void
}

export function useLiveStream(bufferSize: number, flushMs: number): LiveStream {
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [events, setEvents] = useState<LiveEvent[]>([])
  const [bufferLimit, setBufferLimit] = useState(bufferSize)
  if (bufferSize !== bufferLimit) {
    setBufferLimit(bufferSize)
    setEvents((current) => (current.length > bufferSize ? current.slice(0, bufferSize) : current))
  }
  const [received, setReceived] = useState(0)
  const [dropped, setDropped] = useState(0)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState('Opening the lane feed')
  const [now, setNow] = useState(() => Date.now())
  const handleRef = useRef<StreamHandle | null>(null)
  const limitsRef = useRef({ bufferSize, flushMs })

  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(clock)
  }, [])

  useEffect(() => {
    limitsRef.current = { bufferSize, flushMs }
  }, [bufferSize, flushMs])

  useEffect(() => {
    let active = true
    const pending: unknown[] = []
    let overflow = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    const flush = () => {
      timer = undefined
      if (!active) return
      const batch = pending.splice(0)
      const extra = overflow
      overflow = 0
      if (batch.length === 0 && extra === 0) return
      const limit = limitsRef.current.bufferSize
      let receivedDelta = 0
      let droppedDelta = 0
      setEvents((current) => {
        const result = ingestBatch(current, batch, extra, limit)
        receivedDelta = result.received
        droppedDelta = result.dropped
        return result.events
      })
      setReceived((count) => count + receivedDelta)
      if (droppedDelta > 0) setDropped((count) => count + droppedDelta)
    }

    const handle = openStream({
      onStatus: (next, detail: ConnectionDetail) => {
        setStatus(next)
        setNotice(detail.message)
        if (next === 'live') setReady(true)
      },
      onMessage: (raw) => {
        if (pending.length >= limitsRef.current.bufferSize) overflow += 1
        else pending.push(raw)
        if (timer === undefined) timer = setTimeout(flush, limitsRef.current.flushMs)
      },
    })

    handleRef.current = handle
    return () => {
      active = false
      if (timer !== undefined) clearTimeout(timer)
      handle.close()
      handleRef.current = null
    }
  }, [])

  const reconnect = useCallback(() => {
    handleRef.current?.reconnect()
  }, [])

  const pause = useCallback(() => {
    handleRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    handleRef.current?.resume()
  }, [])

  return {
    status,
    events,
    received,
    dropped,
    feed: feedLabel(),
    notice,
    now,
    ready,
    reconnect,
    pause,
    resume,
  }
}
