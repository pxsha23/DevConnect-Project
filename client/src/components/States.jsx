const WHY = {
  timeout: ["took too long to answer", "The server did not respond within 15 seconds. Try again."],
  source: ["could not reach the USGS earthquake feed", "The source is down or slow and we have no saved copy of this time window yet. Try again in a minute."],
  server: ["hit a problem on its own side", "This is not caused by your filters. Try again in a moment."],
  network: ["could not be reached", "Check your internet connection, then try again."]
};

export function Loading() {
  return (
    <section className="state loading" aria-label="Loading">
      <h2><span className="spin" aria-hidden="true" />Loading earthquakes</h2>
      <p>Asking the USGS feed. This can take a few seconds.</p>
      <div className="skeleton" aria-hidden="true"><span /><span /><span /><span /></div>
    </section>
  );
}

export function ErrorState({ error, onRetry }) {
  const [what, todo] = WHY[error.kind] || WHY.network;
  return (
    <section className="state error" role="alert">
      <h2>Earthquakes did not load</h2>
      <p><strong>The server {what}.</strong> No earthquakes are shown, which does not mean there were none.</p>
      <p>{todo}</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </section>
  );
}

export function EmptyState({ onClear, filtered }) {
  return (
    <section className="state empty">
      <h2>No earthquakes match</h2>
      <p>The data loaded fine. {filtered} Nothing in this time window fits.</p>
      <button type="button" onClick={onClear}>Clear filters</button>
    </section>
  );
}

export function StaleBanner({ fetchedAt }) {
  return (
    <p className="stale" role="status">
      <strong>Showing saved data.</strong> The USGS feed is not responding, so this is the copy from {new Date(fetchedAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}. Newer earthquakes may be missing.
    </p>
  );
}
