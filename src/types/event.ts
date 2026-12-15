export const EVENT_TYPES = ['order', 'scan', 'delay', 'exception'] as const

export type EventType = (typeof EVENT_TYPES)[number]

export type ConnectionStatus = 'connecting' | 'live' | 'reconnecting' | 'closed'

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
  orders: number
  exceptions: number
}
