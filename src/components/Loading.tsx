export function Loading() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <p>Connecting to the lane feed…</p>
      <div className="skeleton kpis" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="skeleton split" aria-hidden="true">
        <span className="block" />
        <span className="block" />
      </div>
    </div>
  )
}
