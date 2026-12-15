# Northline live dashboard

A React + TypeScript desk for a live warehouse lane feed. It shows throughput, order value, exception rate, active lanes, a rolling traffic chart, and the latest events.

The app runs against a simulated feed so it works with no backend. Set `VITE_STREAM_URL` to an SSE endpoint and the same service reads that stream instead. Each SSE message should be JSON with `id`, `type` (`order` | `scan` | `delay` | `exception`), `timestamp`, `lane`, `amount`, and `message`. Text fields are length-capped, and payloads that fail validation are counted as dropped and left out of the desk. Do not put a token or password in `VITE_STREAM_URL`; an address with embedded credentials is rejected and is not shown on screen. The Buffer control (120, 240, or 360) caps both the waiting queue and the retained events. The Throttle control (50ms, 150ms, or 500ms) sets how often a burst is applied.

The feed reports `connecting`, `live`, `paused`, `reconnecting`, and `error`. A drop retries with backoff (0.7s, 1.4s, 2.8s, then 5.6s). After four failed attempts the desk shows an error and keeps the last events until you reconnect. Pause holds the feed without clearing the screen.

Applying 8,000 messages one at a time took 74.3ms and still ended at 360 stored events. Applying that same burst in one throttled batch took 1.7ms, about 44 times faster, with the same cap of 360. `npm test` checks that the batched path stays faster. The chart is drawn with SVG across twelve buckets, so a chart library would not add much. A one-second clock keeps the selected window moving during pauses and reconnect gaps. Window buttons (30s, 1m, 3m) and type buttons (all, order, scan, delay, exception) filter the cards, the chart, and the list together, including while the feed is paused.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm test
```

## Layout

```text
src/
├── components/   KpiCards, LiveChart, EventsList, ConnectionBar, FeedControls, Loading, FeedError
├── hooks/        useLiveStream.ts, useDeskView.ts
├── services/     streamClient.ts
├── types/        event.ts
├── utils/        validate.ts, helpers.ts
├── App.tsx
└── main.tsx
```

`streamClient` owns the socket (or the simulator), including exponential reconnect delays shown on the connection bar. `useLiveStream` validates messages and flushes them on the selected throttle. The chart keeps 12 points. The event list virtualizes once it is taller than the panel. Memoized panels skip a render when their own values did not change.
