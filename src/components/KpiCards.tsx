import { memo } from 'react'
import { formatCurrency, formatPercent } from '../utils/helpers.ts'

interface KpiCardsProps {
  throughput: number
  volume: number
  exceptionRate: number
  activeLanes: number
  windowLabel: string
}

export const KpiCards = memo(function KpiCards({
  throughput,
  volume,
  exceptionRate,
  activeLanes,
  windowLabel,
}: KpiCardsProps) {
  const range = `in the last ${windowLabel}`
  const cards = [
    { label: 'Throughput', value: String(throughput), hint: `Events ${range}` },
    { label: 'Order value', value: formatCurrency(volume), hint: `Booked ${range}` },
    { label: 'Exception rate', value: formatPercent(exceptionRate), hint: 'Exceptions divided by events' },
    { label: 'Active lanes', value: String(activeLanes), hint: `Lanes with traffic ${range}` },
  ]

  return (
    <section className="kpis" aria-label="Lane metrics">
      {cards.map((card) => (
        <article key={card.label} className="kpi">
          <h2>{card.label}</h2>
          <p className="kpi-value">{card.value}</p>
          <p className="kpi-hint">{card.hint}</p>
        </article>
      ))}
    </section>
  )
})
