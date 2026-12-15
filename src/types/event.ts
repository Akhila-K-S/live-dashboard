export const EVENT_TYPES = ['order', 'scan', 'delay', 'exception'] as const

export type EventType = (typeof EVENT_TYPES)[number]

export type ConnectionStatus = 'connecting' | 'live' | 'paused' | 'reconnecting' | 'error'

export interface ConnectionDetail {
  attempt: number
  retryInMs: number | null
  message: string
}

export interface LiveEvent {
  id: string
  type: EventType
  timestamp: number
  lane: string
  amount: number
  message: string
}

export interface KpiSnapshot {
  throughput: number
  volume: number
  exceptionRate: number
  activeLanes: number
}

export interface ChartPoint {
  t: number
  count: number
}
