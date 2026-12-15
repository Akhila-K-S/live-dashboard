import type { KpiSnapshot } from '../types/event.ts'
import { formatCurrency, formatPercent } from '../utils/helpers.ts'

interface KpiCardsProps {
  kpis: KpiSnapshot
}

export function KpiCards({ kpis }: KpiCardsProps) {
  const cards = [
    { label: 'Throughput', value: String(kpis.throughput), hint: 'Events in the last minute' },
    { label: 'Order value', value: formatCurrency(kpis.volume), hint: 'Booked in the last minute' },
    { label: 'Exception rate', value: formatPercent(kpis.exceptionRate), hint: 'Exceptions divided by events' },
    { label: 'Active lanes', value: String(kpis.activeLanes), hint: 'Lanes with recent traffic' },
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
}
