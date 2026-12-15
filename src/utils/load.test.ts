import { describe, expect, it } from 'vitest'
import type { LiveEvent } from '../types/event.ts'
import { ingestBatch } from '../utils/ingest.ts'

function message(id: number): LiveEvent {
  return {
    id: `evt-${id}`,
    type: 'order',
    timestamp: Date.UTC(2026, 0, 1) + id,
    lane: 'Dock 4',
    amount: 100,
    message: 'Priority order accepted',
  }
}

function elapsed(run: () => void): number {
  const start = performance.now()
  run()
  return performance.now() - start
}

describe('ingest under load', () => {
  it('caps memory and applies a burst faster than one render per message', () => {
    const count = 8_000
    const bufferSize = 360
    const messages = Array.from({ length: count }, (_, index) => message(index))

    const perMessageMs = elapsed(() => {
      let events: LiveEvent[] = []
      for (const raw of messages) {
        events = ingestBatch(events, [raw], 0, bufferSize).events
      }
    })

    let batchedLength = 0
    const batchedMs = elapsed(() => {
      batchedLength = ingestBatch([], messages, 0, bufferSize).events.length
    })

    expect(batchedLength).toBe(bufferSize)
    expect(batchedMs).toBeLessThan(perMessageMs)
    expect(perMessageMs / batchedMs).toBeGreaterThan(2)
  })
})
