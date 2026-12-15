import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ConnectionBar } from '../components/ConnectionBar.tsx'
import { EventsList } from '../components/EventsList.tsx'
import { FeedError } from '../components/FeedError.tsx'
import { KpiCards } from '../components/KpiCards.tsx'
import { LiveChart } from '../components/LiveChart.tsx'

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

  it('shows an error panel without the feed address', () => {
    render(<FeedError message="Feed address was rejected." />)
    expect(screen.getByRole('alert')).toHaveTextContent('Feed unavailable')
    expect(screen.getByRole('alert')).not.toHaveTextContent('http')
  })

  it('renders KPI values and a chart summary from props', () => {
    render(
      <KpiCards throughput={3} volume={80} exceptionRate={0} activeLanes={1} windowLabel="1m" />,
    )
    expect(screen.getByText('3')).toBeInTheDocument()
    render(
      <LiveChart
        caption="All types over the last 1m"
        series={[{ t: Date.UTC(2026, 0, 1), count: 2 }]}
      />,
    )
    expect(screen.getByRole('img')).toHaveAttribute(
      'aria-label',
      'All types over the last 1m. Latest bucket: 2 events.',
    )
  })
})
