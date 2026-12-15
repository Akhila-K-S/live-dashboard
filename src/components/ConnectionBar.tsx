import type { ConnectionStatus } from '../types/event.ts'

interface ConnectionBarProps {
  status: ConnectionStatus
  received: number
  dropped: number
  feed: string
  onReconnect: () => void
}

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  closed: 'Offline',
}

export function ConnectionBar({ status, received, dropped, feed, onReconnect }: ConnectionBarProps) {
  return (
    <div className="connection">
      <p className={`status status-${status}`} role="status" aria-live="polite">
        <span className="status-dot" aria-hidden="true" />
        {STATUS_LABEL[status]}
      </p>
      <p className="connection-meta">
        {feed}
        <span aria-hidden="true"> · </span>
        <span>{received} received</span>
        <span aria-hidden="true"> · </span>
        <span>{dropped} dropped</span>
      </p>
      <button type="button" className="reconnect" onClick={onReconnect} disabled={status === 'connecting'}>
        Reconnect
      </button>
    </div>
  )
}
