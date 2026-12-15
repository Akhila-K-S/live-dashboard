import { memo, useState, type UIEvent } from 'react'
import type { LiveEvent } from '../types/event.ts'
import { formatAge, formatCurrency } from '../utils/helpers.ts'

interface EventsListProps {
  events: LiveEvent[]
  now: number
}

interface EventRowProps {
  event: LiveEvent
  age: string
  offset?: number
}

const ROW_HEIGHT = 84
const VIEWPORT_HEIGHT = 460
const OVERSCAN = 4

const EventRow = memo(function EventRow({ event, age, offset }: EventRowProps) {
  const style = offset === undefined ? undefined : { transform: `translateY(${offset}px)` }
  return (
    <li className={offset === undefined ? undefined : 'event-row'} style={style}>
      <div className="event-top">
        <span className={`pill pill-${event.type}`}>{event.type}</span>
        <span className="lane">{event.lane}</span>
        <time dateTime={new Date(event.timestamp).toISOString()}>{age}</time>
      </div>
      <p>{event.message}</p>
      {event.type === 'order' ? <p className="amount">{formatCurrency(event.amount)}</p> : null}
    </li>
  )
})

export const EventsList = memo(function EventsList({ events, now }: EventsListProps) {
  const [startIndex, setStartIndex] = useState(0)
  const virtual = events.length * ROW_HEIGHT > VIEWPORT_HEIGHT
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + OVERSCAN * 2
  const start = Math.min(startIndex, Math.max(0, events.length - 1))
  const end = Math.min(events.length, start + visibleCount)
  const rows = virtual ? events.slice(start, end) : events

  const onScroll = (event: UIEvent<HTMLOListElement>) => {
    const next = Math.max(0, Math.floor(event.currentTarget.scrollTop / ROW_HEIGHT) - OVERSCAN)
    setStartIndex((current) => (current === next ? current : next))
  }

  return (
    <section className="panel events-panel" aria-labelledby="events-title">
      <header className="panel-head">
        <div>
          <h2 id="events-title">Recent events</h2>
          <p>Newest messages in the selected window and type</p>
        </div>
      </header>
      {events.length === 0 ? (
        <p className="empty">Nothing in this window.</p>
      ) : (
        <ol className={virtual ? 'events events-virtual' : 'events'} onScroll={virtual ? onScroll : undefined}>
          {virtual ? <li className="events-spacer" style={{ height: events.length * ROW_HEIGHT }} aria-hidden="true" /> : null}
          {rows.map((event, index) => (
            <EventRow
              key={event.id}
              event={event}
              age={formatAge(event.timestamp, now)}
              offset={virtual ? (start + index) * ROW_HEIGHT : undefined}
            />
          ))}
        </ol>
      )}
    </section>
  )
})
