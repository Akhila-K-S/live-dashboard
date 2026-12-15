import { describe, expect, it } from 'vitest'
import { safeStreamUrl } from '../services/streamClient.ts'

describe('safeStreamUrl', () => {
  it('accepts a plain http or https endpoint', () => {
    expect(safeStreamUrl('https://feeds.example/lane')).toBe('https://feeds.example/lane')
  })

  it('rejects credentials, token query params, and other protocols', () => {
    expect(safeStreamUrl('https://user:secret@feeds.example/lane')).toBeNull()
    expect(safeStreamUrl('https://feeds.example/lane?token=abc')).toBeNull()
    expect(safeStreamUrl('ftp://feeds.example/lane')).toBeNull()
    expect(safeStreamUrl('not a url')).toBeNull()
  })
})
