import {
  EVENT_TYPES,
  type ConnectionDetail,
  type ConnectionStatus,
  type EventType,
} from '../types/event.ts'

export interface StreamHandlers {
  onStatus: (status: ConnectionStatus, detail: ConnectionDetail) => void
  onMessage: (raw: unknown) => void
}

export interface StreamHandle {
  close: () => void
  reconnect: () => void
  pause: () => void
  resume: () => void
}

const LANES = ['Dock 4', 'Gate B', 'Cold 2', 'Yard 1', 'Airside'] as const
const MAX_ATTEMPTS = 4
const BASE_BACKOFF_MS = 700
const MAX_BACKOFF_MS = 8_000

const COPY: Record<EventType, readonly string[]> = {
  order: ['Pallet released to the dock', 'Priority order accepted', 'Cold-chain booking confirmed'],
  scan: ['Barcode confirmed at the gate', 'Weight check passed', 'Trailer scan complete'],
  delay: ['Gate queue passed 12 minutes', 'Dock assignment slipped', 'Carrier ETA moved back'],
  exception: ['Seal mismatch on the trailer', 'Temperature band exceeded', 'Outbound scan missing'],
}

const IDLE: ConnectionDetail = { attempt: 0, retryInMs: null, message: '' }
const MAX_FRAME_CHARS = 8_000
const SECRET_QUERY_KEYS = new Set([
  'token',
  'access_token',
  'id_token',
  'api_key',
  'apikey',
  'key',
  'secret',
  'password',
  'auth',
  'signature',
])

const REJECTED_ADDRESS: ConnectionDetail = {
  attempt: 0,
  retryInMs: null,
  message: 'Feed address was rejected.',
}

function configuredUrl(): string | null {
  const url = import.meta.env.VITE_STREAM_URL
  return typeof url === 'string' && url.trim().length > 0 ? url.trim() : null
}

export function safeStreamUrl(raw: string): string | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (url.username || url.password) return null
  for (const key of url.searchParams.keys()) {
    if (SECRET_QUERY_KEYS.has(key.toLowerCase())) return null
  }
  return url.toString()
}

export function feedLabel(): string {
  return configuredUrl() ? 'Remote stream' : 'Simulated feed'
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export function retryDelay(attempt: number): number {
  return Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** (attempt - 1))
}

function retryDetail(attempt: number, wait: number): ConnectionDetail {
  const seconds = Math.max(1, Math.round(wait / 1000))
  return {
    attempt,
    retryInMs: wait,
    message: `Attempt ${attempt} of ${MAX_ATTEMPTS} failed. Retrying in ${seconds}s.`,
  }
}

const ERROR_DETAIL: ConnectionDetail = {
  attempt: MAX_ATTEMPTS,
  retryInMs: null,
  message: 'Feed unavailable. Reconnect to try again.',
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
  let paused = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let generation = 0
  let attempt = 0
  let delivered = 0
  let hardFailure = false

  const clear = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  const scheduleEmit = (gen: number) => {
    timer = setTimeout(() => {
      if (closed || paused || gen !== generation) return

      delivered += 1
      if (delivered % 8 === 0) {
        hardFailure = delivered % 24 === 0
        attempt = 0
        retry(gen)
        return
      }

      handlers.onMessage(makePayload())
      scheduleEmit(gen)
    }, 700 + Math.random() * 800)
  }

  const goLive = (gen: number) => {
    attempt = 0
    handlers.onStatus('live', IDLE)
    scheduleEmit(gen)
  }

  const retry = (gen: number) => {
    attempt += 1
    if (attempt > MAX_ATTEMPTS) {
      handlers.onStatus('error', ERROR_DETAIL)
      return
    }

    const wait = retryDelay(attempt)
    handlers.onStatus('reconnecting', retryDetail(attempt, wait))
    timer = setTimeout(() => {
      if (closed || paused || gen !== generation) return
      const recovered = !hardFailure && attempt >= 2
      if (recovered) {
        goLive(gen)
        return
      }
      retry(gen)
    }, wait)
  }

  const begin = () => {
    generation += 1
    const gen = generation
    paused = false
    attempt = 0
    clear()
    handlers.onStatus('connecting', { ...IDLE, message: 'Opening the lane feed' })
    timer = setTimeout(() => {
      if (closed || paused || gen !== generation) return
      goLive(gen)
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
    pause() {
      if (closed || paused) return
      paused = true
      clear()
      generation += 1
      handlers.onStatus('paused', {
        ...IDLE,
        message: 'Feed paused. Last events stay on screen.',
      })
    },
    resume() {
      if (!closed && paused) begin()
    },
  }
}

function openRemoteStream(url: string, handlers: StreamHandlers): StreamHandle {
  let closed = false
  let paused = false
  let source: EventSource | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let generation = 0
  let attempt = 0

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  const stopSource = () => {
    source?.close()
    source = null
  }

  const connect = (gen: number) => {
    stopSource()
    clearTimer()
    if (attempt === 0) {
      handlers.onStatus('connecting', { ...IDLE, message: 'Opening the remote feed' })
    }

    source = new EventSource(url)
    source.onopen = () => {
      if (closed || paused || gen !== generation) return
      attempt = 0
      handlers.onStatus('live', IDLE)
    }
    source.onerror = () => {
      if (closed || paused || gen !== generation) return
      stopSource()
      attempt += 1
      if (attempt > MAX_ATTEMPTS) {
        handlers.onStatus('error', ERROR_DETAIL)
        return
      }
      const wait = retryDelay(attempt)
      handlers.onStatus('reconnecting', retryDetail(attempt, wait))
      timer = setTimeout(() => {
        if (closed || paused || gen !== generation) return
        connect(gen)
      }, wait)
    }
    source.onmessage = (event) => {
      if (closed || paused || gen !== generation) return
      if (typeof event.data !== 'string' || event.data.length > MAX_FRAME_CHARS) {
        handlers.onMessage(null)
        return
      }
      try {
        handlers.onMessage(JSON.parse(event.data) as unknown)
      } catch {
        handlers.onMessage(null)
      }
    }
  }

  const begin = () => {
    generation += 1
    paused = false
    attempt = 0
    clearTimer()
    connect(generation)
  }

  begin()

  return {
    close() {
      closed = true
      generation += 1
      clearTimer()
      stopSource()
    },
    reconnect() {
      if (!closed) begin()
    },
    pause() {
      if (closed || paused) return
      paused = true
      generation += 1
      clearTimer()
      stopSource()
      handlers.onStatus('paused', {
        ...IDLE,
        message: 'Feed paused. Last events stay on screen.',
      })
    },
    resume() {
      if (!closed && paused) begin()
    },
  }
}

function rejectedStream(handlers: StreamHandlers): StreamHandle {
  const report = () => handlers.onStatus('error', REJECTED_ADDRESS)
  report()
  return {
    close() {},
    reconnect: report,
    pause() {},
    resume() {},
  }
}

export function openStream(handlers: StreamHandlers): StreamHandle {
  const configured = configuredUrl()
  if (!configured) return openSimulatedStream(handlers)
  const url = safeStreamUrl(configured)
  return url ? openRemoteStream(url, handlers) : rejectedStream(handlers)
}
