import { memo } from 'react'
import type { ConnectionStatus } from '../types/event.ts'

interface ConnectionBarProps {
  status: ConnectionStatus
  received: number
  dropped: number
  feed: string
  notice: string
  onReconnect: () => void
  onPause: () => void
  onResume: () => void
}

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connecting: 'Connecting',
  live: 'Live',
  paused: 'Paused',
  reconnecting: 'Reconnecting',
  error: 'Error',
}

export const ConnectionBar = memo(function ConnectionBar({
  status,
  received,
  dropped,
  feed,
  notice,
  onReconnect,
  onPause,
  onResume,
}: ConnectionBarProps) {
  const canPause = status === 'live' || status === 'reconnecting'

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
      {canPause ? (
        <button type="button" className="bar-button" onClick={onPause}>
          Pause
        </button>
      ) : null}
      {status === 'paused' ? (
        <button type="button" className="bar-button" onClick={onResume}>
          Resume
        </button>
      ) : null}
      <button type="button" className="bar-button" onClick={onReconnect} disabled={status === 'connecting'}>
        Reconnect
      </button>
      {notice ? (
        <p className={status === 'error' ? 'connection-notice is-error' : 'connection-notice'} role={status === 'error' ? 'alert' : undefined}>
          {notice}
        </p>
      ) : null}
    </div>
  )
})
