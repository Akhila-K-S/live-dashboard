import type { LiveEvent } from '../types/event.ts'
import { formatAge, formatCurrency } from '../utils/helpers.ts'

interface EventsListProps {
  events: LiveEvent[]
}

export function EventsList({ events }: EventsListProps) {
  return (
    <section className="panel events-panel" aria-labelledby="events-title">
      <header className="panel-head">
        <div>
          <h2 id="events-title">Recent events</h2>
          <p>Newest lane messages, invalid payloads excluded</p>
        </div>
      </header>
      {events.length === 0 ? (
        <p className="empty">Waiting for the next lane event.</p>
      ) : (
        <ol className="events">
          {events.map((event) => (
            <li key={event.id}>
              <div className="event-top">
                <span className={`pill pill-${event.type}`}>{event.type}</span>
                <span className="lane">{event.lane}</span>
                <time dateTime={new Date(event.timestamp).toISOString()}>{formatAge(event.timestamp)}</time>
              </div>
              <p>{event.message}</p>
              {event.type === 'order' ? <p className="amount">{formatCurrency(event.amount)}</p> : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
