import { describe, expect, it } from 'vitest'
import { retryDelay } from '../services/streamClient.ts'

describe('retryDelay', () => {
  it('grows exponentially and then stays capped', () => {
    expect(retryDelay(1)).toBe(700)
    expect(retryDelay(2)).toBe(1_400)
    expect(retryDelay(3)).toBe(2_800)
    expect(retryDelay(4)).toBe(5_600)
    expect(retryDelay(5)).toBe(8_000)
    expect(retryDelay(8)).toBe(8_000)
  })
})
