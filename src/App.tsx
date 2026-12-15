import { ConnectionBar } from './components/ConnectionBar.tsx'
import { EventsList } from './components/EventsList.tsx'
import { KpiCards } from './components/KpiCards.tsx'
import { LiveChart } from './components/LiveChart.tsx'
import { Loading } from './components/Loading.tsx'
import { useLiveStream } from './hooks/useLiveStream.ts'

export default function App() {
  const stream = useLiveStream()

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="mark" aria-hidden="true" />
          <div>
            <p className="eyebrow">Northline</p>
            <h1>Live lane desk</h1>
          </div>
        </div>
        <ConnectionBar
          status={stream.status}
          received={stream.received}
          dropped={stream.dropped}
          feed={stream.feed}
          onReconnect={stream.reconnect}
        />
      </header>
      <main>
        {stream.ready ? (
          <>
            <KpiCards kpis={stream.kpis} />
            <div className="split">
              <LiveChart series={stream.series} />
              <EventsList events={stream.events} />
            </div>
          </>
        ) : (
          <Loading />
        )}
      </main>
    </div>
  )
}
