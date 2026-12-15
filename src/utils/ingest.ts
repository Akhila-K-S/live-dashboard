import type { LiveEvent } from '../types/event.ts'
import { parseEvent } from './validate.ts'

export interface IngestResult {
  events: LiveEvent[]
  received: number
  dropped: number
}

export function capEvents(events: LiveEvent[], bufferSize: number): LiveEvent[] {
  return events.length > bufferSize ? events.slice(0, bufferSize) : events
}

export function ingestBatch(
  current: LiveEvent[],
  batch: readonly unknown[],
  overflow: number,
  bufferSize: number,
): IngestResult {
  const accepted: LiveEvent[] = []
  let dropped = overflow

  for (const raw of batch) {
    const event = parseEvent(raw)
    if (event) accepted.push(event)
    else dropped += 1
  }

  const newestFirst = accepted.reverse()
  return {
    events: newestFirst.length === 0 ? current : [...newestFirst, ...current].slice(0, bufferSize),
    received: batch.length + overflow,
    dropped,
  }
}
