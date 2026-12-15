import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ConnectionBar } from '../components/ConnectionBar.tsx'
import { EventsList } from '../components/EventsList.tsx'

describe('connection and empty states', () => {
  it('shows the live indicator and the reconnect action', () => {
    render(
      <ConnectionBar
        status="reconnecting"
        received={4}
        dropped={1}
        feed="Simulated feed"
        notice="Attempt 2 of 4 failed. Retrying in 1s."
        onReconnect={() => undefined}
        onPause={() => undefined}
        onResume={() => undefined}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Reconnecting')
    expect(screen.getByRole('button', { name: 'Reconnect' })).toBeEnabled()
    expect(screen.getByText(/Retrying in 1s/)).toBeInTheDocument()
  })

  it('shows an empty list instead of a blank panel', () => {
    render(<EventsList events={[]} now={Date.UTC(2026, 0, 1)} />)
    expect(screen.getByText('Nothing in this window.')).toBeInTheDocument()
  })
})
