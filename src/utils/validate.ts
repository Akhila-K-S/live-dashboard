import { EVENT_TYPES, type EventType, type LiveEvent } from '../types/event.ts'

const MAX_ID = 80
const MAX_LANE = 40
const MAX_MESSAGE = 240
const MAX_AMOUNT = 1_000_000_000
const MIN_TIMESTAMP = Date.UTC(2000, 0, 1)
const MAX_TIMESTAMP = Date.UTC(2100, 0, 1)

export function isEventType(value: unknown): value is EventType {
  return typeof value === 'string' && (EVENT_TYPES as readonly string[]).includes(value)
}

function boundedText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > max) return null
  return trimmed
}

export function parseEvent(raw: unknown): LiveEvent | null {
  if (!raw || typeof raw !== 'object') return null

  const record = raw as Record<string, unknown>
  const id = boundedText(record.id, MAX_ID)
  const lane = boundedText(record.lane, MAX_LANE)
  const message = boundedText(record.message, MAX_MESSAGE)
  if (!id || !isEventType(record.type) || !lane || !message) return null
  if (typeof record.timestamp !== 'number' || !Number.isFinite(record.timestamp)) return null
  if (record.timestamp < MIN_TIMESTAMP || record.timestamp > MAX_TIMESTAMP) return null
  if (typeof record.amount !== 'number' || !Number.isFinite(record.amount)) return null
  if (record.amount < 0 || record.amount > MAX_AMOUNT) return null

  return {
    id,
    type: record.type,
    timestamp: record.timestamp,
    lane,
    amount: record.amount,
    message,
  }
}
