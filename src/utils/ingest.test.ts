import { describe, expect, it } from 'vitest'
import type { LiveEvent } from '../types/event.ts'
import { ingestBatch } from '../utils/ingest.ts'

function message(id: number): LiveEvent {
  return {
    id: `evt-${id}`,
    type: 'scan',
    timestamp: Date.UTC(2026, 0, 1) + id,
    lane: 'Gate B',
    amount: 0,
    message: 'Weight check passed',
  }
}

describe('ingestBatch', () => {
  it('keeps only the newest events inside the buffer', () => {
    const batch = Array.from({ length: 10 }, (_, index) => message(index))
    const result = ingestBatch([], batch, 0, 4)
    expect(result.events.map((event) => event.id)).toEqual(['evt-9', 'evt-8', 'evt-7', 'evt-6'])
    expect(result.received).toBe(10)
    expect(result.dropped).toBe(0)
  })

  it('counts overflow and malformed messages as dropped without storing them', () => {
    const result = ingestBatch([], [message(1), { type: 'nope' }], 5, 120)
    expect(result.events).toHaveLength(1)
    expect(result.dropped).toBe(6)
    expect(result.received).toBe(7)
  })
})
