interface LoadingProps {
  message?: string
}

export function Loading({ message = 'Connecting to the lane feed…' }: LoadingProps) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <p>{message}</p>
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
