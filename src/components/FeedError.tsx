interface FeedErrorProps {
  message: string
}

export function FeedError({ message }: FeedErrorProps) {
  return (
    <section className="panel feed-error" role="alert">
      <h2>Feed unavailable</h2>
      <p>{message || 'The lane feed could not be opened.'}</p>
      <p>Use Reconnect to try again. Nothing from the feed is shown until a connection succeeds.</p>
    </section>
  )
}
