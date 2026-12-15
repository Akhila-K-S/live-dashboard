import { memo } from 'react'
import type { ChartPoint } from '../types/event.ts'
import { formatClock } from '../utils/helpers.ts'

interface LiveChartProps {
  series: ChartPoint[]
  caption: string
}

const WIDTH = 640
const HEIGHT = 220
const PAD = { top: 16, right: 12, bottom: 28, left: 28 }

function pathFor(values: number[], max: number): string {
  const innerW = WIDTH - PAD.left - PAD.right
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const step = innerW / Math.max(values.length - 1, 1)

  return values
    .map((value, index) => {
      const x = PAD.left + index * step
      const y = PAD.top + innerH - (value / max) * innerH
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
}

export const LiveChart = memo(function LiveChart({ series, caption }: LiveChartProps) {
  const counts = series.map((point) => point.count)
  const max = Math.max(1, ...counts)
  const line = pathFor(counts, max)
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const baseline = PAD.top + innerH
  const lastX = WIDTH - PAD.right
  const area = `${line} L ${lastX.toFixed(1)} ${baseline} L ${PAD.left} ${baseline} Z`
  const latest = series[series.length - 1]
  const summary = latest
    ? `${caption}. Latest bucket: ${latest.count} events.`
    : caption

  const ticks = [series[0], series[Math.floor(series.length / 2)], series[series.length - 1]].filter(
    (point): point is ChartPoint => point !== undefined,
  )

  return (
    <section className="panel chart-panel" aria-labelledby="chart-title">
      <header className="panel-head">
        <div>
          <h2 id="chart-title">Lane traffic</h2>
          <p>{caption}</p>
        </div>
        <ul className="legend">
          <li>
            <span className="swatch swatch-orders" aria-hidden="true" />
            Events
          </li>
        </ul>
      </header>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={summary}>
        {[0, 0.5, 1].map((step) => {
          const y = PAD.top + innerH - step * innerH
          return (
            <g key={step}>
              <line className="grid-line" x1={PAD.left} x2={WIDTH - PAD.right} y1={y} y2={y} />
              <text className="axis" x={4} y={y + 4}>
                {Math.round(max * step)}
              </text>
            </g>
          )
        })}
        <path className="area-orders" d={area} />
        <path className="line-orders" d={line} />
      </svg>
      <div className="axis-row">
        {ticks.map((point) => (
          <span key={point.t}>{formatClock(point.t)}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th>Time</th>
            <th>Events</th>
          </tr>
        </thead>
        <tbody>
          {series.map((point) => (
            <tr key={point.t}>
              <td>{formatClock(point.t)}</td>
              <td>{point.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
})
