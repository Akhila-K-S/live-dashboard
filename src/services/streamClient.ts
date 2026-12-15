import { EVENT_TYPES, type ConnectionStatus, type EventType } from '../types/event.ts'

export interface StreamHandlers {
  onStatus: (status: ConnectionStatus) => void
  onMessage: (raw: unknown) => void
}

export interface StreamHandle {
  close: () => void
  reconnect: () => void
}

const LANES = ['Dock 4', 'Gate B', 'Cold 2', 'Yard 1', 'Airside'] as const

const COPY: Record<EventType, readonly string[]> = {
  order: ['Pallet released to the dock', 'Priority order accepted', 'Cold-chain booking confirmed'],
  scan: ['Barcode confirmed at the gate', 'Weight check passed', 'Trailer scan complete'],
  delay: ['Gate queue passed 12 minutes', 'Dock assignment slipped', 'Carrier ETA moved back'],
  exception: ['Seal mismatch on the trailer', 'Temperature band exceeded', 'Outbound scan missing'],
}

function streamUrl(): string | null {
  const url = import.meta.env.VITE_STREAM_URL
  return typeof url === 'string' && url.trim().length > 0 ? url : null
}

export function feedLabel(): string {
  return streamUrl() ? 'Remote stream' : 'Simulated feed'
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function makePayload(): unknown {
  if (Math.random() < 0.08) {
    return { id: '', type: 'order', timestamp: 'now', lane: 'Dock 4', amount: -1, message: '' }
  }

  const type = pick(EVENT_TYPES)
  const amount = type === 'order' ? Math.round(80 + Math.random() * 2400) : 0

  return {
    id: crypto.randomUUID(),
    type,
    timestamp: Date.now(),
    lane: pick(LANES),
    amount,
    message: pick(COPY[type]),
  }
}

function openSimulatedStream(handlers: StreamHandlers): StreamHandle {
  let closed = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let generation = 0

  const clear = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  const scheduleEmit = (gen: number) => {
    timer = setTimeout(() => {
      if (closed || gen !== generation) return

      if (Math.random() < 0.05) {
        handlers.onStatus('reconnecting')
        timer = setTimeout(() => {
          if (closed || gen !== generation) return
          handlers.onStatus('live')
          scheduleEmit(gen)
        }, 900)
        return
      }

      handlers.onMessage(makePayload())
      scheduleEmit(gen)
    }, 700 + Math.random() * 800)
  }

  const begin = () => {
    generation += 1
    const gen = generation
    clear()
    handlers.onStatus('connecting')
    timer = setTimeout(() => {
      if (closed || gen !== generation) return
      handlers.onStatus('live')
      scheduleEmit(gen)
    }, 650)
  }

  begin()

  return {
    close() {
      closed = true
      clear()
    },
    reconnect() {
      if (!closed) begin()
    },
  }
}

function openRemoteStream(url: string, handlers: StreamHandlers): StreamHandle {
  let closed = false
  let source: EventSource | null = null

  const connect = () => {
    source?.close()
    handlers.onStatus('connecting')
    source = new EventSource(url)
    source.onopen = () => {
      if (!closed) handlers.onStatus('live')
    }
    source.onerror = () => {
      if (!closed) handlers.onStatus('reconnecting')
    }
    source.onmessage = (event) => {
      try {
        handlers.onMessage(JSON.parse(event.data) as unknown)
      } catch {
        handlers.onMessage(event.data)
      }
    }
  }

  connect()

  return {
    close() {
      closed = true
      source?.close()
      source = null
    },
    reconnect() {
      if (!closed) connect()
    },
  }
}

export function openStream(handlers: StreamHandlers): StreamHandle {
  const url = streamUrl()
  return url ? openRemoteStream(url, handlers) : openSimulatedStream(handlers)
}
