import { afterEach, describe, expect, it, vi } from 'vitest'
import { openStream } from '../services/streamClient.ts'
import type { ConnectionStatus } from '../types/event.ts'

class FakeEventSource {
  static latest: FakeEventSource | null = null
  onopen: (() => void) | null = null
  onerror: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  closed = false

  constructor(url: string) {
    this.url = url
    FakeEventSource.latest = this
  }

  url: string

  close() {
    this.closed = true
  }
}

describe('remote stream', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('opens an SSE connection and surfaces live, then reconnecting', () => {
    vi.stubGlobal('EventSource', FakeEventSource)
    vi.stubEnv('VITE_STREAM_URL', 'https://feeds.example/lane')
    const statuses: ConnectionStatus[] = []
    const messages: unknown[] = []
    openStream({
      onStatus: (status) => statuses.push(status),
      onMessage: (raw) => messages.push(raw),
    })

    const source = FakeEventSource.latest
    expect(source?.url).toBe('https://feeds.example/lane')
    source?.onopen?.()
    source?.onmessage?.({ data: JSON.stringify({ id: '1', type: 'scan' }) })
    source?.onerror?.()

    expect(statuses).toEqual(['connecting', 'live', 'reconnecting'])
    expect(messages).toEqual([{ id: '1', type: 'scan' }])
    expect(source?.closed).toBe(true)
  })
})
