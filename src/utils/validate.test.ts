import { describe, expect, it } from 'vitest'
import { parseEvent } from '../utils/validate.ts'

const valid = {
  id: 'evt-1',
  type: 'order',
  timestamp: Date.UTC(2026, 0, 1),
  lane: 'Dock 4',
  amount: 120,
  message: 'Pallet released',
}

describe('parseEvent', () => {
  it('accepts a well-shaped message and trims text', () => {
    const event = parseEvent({ ...valid, lane: '  Dock 4  ' })
    expect(event?.lane).toBe('Dock 4')
    expect(event?.type).toBe('order')
  })

  it('drops malformed, oversized, and secret-looking payloads', () => {
    expect(parseEvent(null)).toBeNull()
    expect(parseEvent({ ...valid, type: 'script' })).toBeNull()
    expect(parseEvent({ ...valid, amount: -5 })).toBeNull()
    expect(parseEvent({ ...valid, message: 'x'.repeat(241) })).toBeNull()
    expect(parseEvent({ ...valid, timestamp: 'now' })).toBeNull()
    expect(parseEvent('<img src=x onerror=alert(1)>')).toBeNull()
  })
})
