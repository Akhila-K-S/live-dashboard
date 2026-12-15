import { EVENT_TYPES, type EventType, type LiveEvent } from '../types/event.ts'

export function isEventType(value: unknown): value is EventType {
  return typeof value === 'string' && (EVENT_TYPES as readonly string[]).includes(value)
}

export function parseEvent(raw: unknown): LiveEvent | null {
  if (!raw || typeof raw !== 'object') return null

  const record = raw as Record<string, unknown>
  if (typeof record.id !== 'string' || record.id.trim().length === 0) return null
  if (!isEventType(record.type)) return null
  if (typeof record.timestamp !== 'number' || !Number.isFinite(record.timestamp)) return null
  if (typeof record.lane !== 'string' || record.lane.trim().length === 0) return null
  if (typeof record.amount !== 'number' || !Number.isFinite(record.amount) || record.amount < 0) {
    return null
  }
  if (typeof record.message !== 'string' || record.message.trim().length === 0) return null

  return {
    id: record.id,
    type: record.type,
    timestamp: record.timestamp,
    lane: record.lane,
    amount: record.amount,
    message: record.message,
  }
}
