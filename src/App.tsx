import { useState } from 'react'
import { ConnectionBar } from './components/ConnectionBar.tsx'
import { EventsList } from './components/EventsList.tsx'
import { FeedControls } from './components/FeedControls.tsx'
import { FeedError } from './components/FeedError.tsx'
import { KpiCards } from './components/KpiCards.tsx'
import { LiveChart } from './components/LiveChart.tsx'
import { Loading } from './components/Loading.tsx'
import { useDeskView } from './hooks/useDeskView.ts'
import { useLiveStream } from './hooks/useLiveStream.ts'
import { BUFFER_SIZES, FLUSH_OPTIONS, TIME_WINDOWS, type TypeFilter } from './utils/helpers.ts'

export default function App() {
  const [bufferSize, setBufferSize] = useState<number>(BUFFER_SIZES[2])
  const [flushMs, setFlushMs] = useState<number>(FLUSH_OPTIONS[1].ms)
  const [windowMs, setWindowMs] = useState<number>(TIME_WINDOWS[1].ms)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const stream = useLiveStream(bufferSize, flushMs)
  const view = useDeskView(stream.events, stream.now, windowMs, typeFilter)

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
          notice={stream.notice}
          onReconnect={stream.reconnect}
          onPause={stream.pause}
          onResume={stream.resume}
        />
      </header>
      <main>
        {stream.ready ? (
          <>
            <FeedControls
              windowMs={windowMs}
              typeFilter={typeFilter}
              bufferSize={bufferSize}
              flushMs={flushMs}
              onWindowChange={setWindowMs}
              onTypeChange={setTypeFilter}
              onBufferChange={setBufferSize}
              onFlushChange={setFlushMs}
            />
            <KpiCards
              throughput={view.kpis.throughput}
              volume={view.kpis.volume}
              exceptionRate={view.kpis.exceptionRate}
              activeLanes={view.kpis.activeLanes}
              windowLabel={view.rangeLabel}
            />
            <div className="split">
              <LiveChart series={view.series} caption={view.caption} />
              <EventsList key={`${windowMs}:${typeFilter}`} events={view.events} now={stream.now} />
            </div>
          </>
        ) : stream.status === 'error' ? (
          <FeedError message={stream.notice} />
        ) : (
          <Loading
            message={
              stream.status === 'reconnecting'
                ? 'Reconnecting to the lane feed…'
                : 'Connecting to the lane feed…'
            }
          />
        )}
      </main>
    </div>
  )
}
