import SelectMenu from "./SelectMenu.jsx";

const WINDOWS = [["day", "Past day"], ["week", "Past week"], ["month", "Past month"]];
const MAGNITUDE_OPTIONS = [
  { value: 2.5, label: "Magnitude 2.5+", description: "Every event included in the feed" },
  { value: 3, label: "Magnitude 3.0+", description: "Filter out the smallest events" },
  { value: 4, label: "Magnitude 4.0+", description: "Moderate events and above" },
  { value: 5, label: "Magnitude 5.0+", description: "Strong events and above" },
  { value: 6, label: "Magnitude 6.0+", description: "Largest events in the feed" },
];
const SORT_OPTIONS = [
  { value: "time", label: "Newest first", description: "Most recently reported" },
  { value: "mag", label: "Strongest first", description: "Highest magnitude first" },
];
const SIMULATE_OPTIONS = [
  { value: "", label: "Normal feed", description: "Request the live USGS feed" },
  { value: "slow", label: "Slow response", description: "Add a five-second delay" },
  { value: "down", label: "Feed unavailable", description: "Show the error state" },
  { value: "stale", label: "Saved data available", description: "Show the stale-data banner" },
];

export default function Controls({ v, set, simulate, setSimulate, onClear, hasFilters }) {
  const windowLabel = WINDOWS.find(([key]) => key === v.window)?.[1] || "Past week";
  return (
    <form id="filters" className="controls" onSubmit={e => e.preventDefault()} aria-label="Filter earthquakes">
      <div className="controls-heading">
        <div><p className="section-kicker">FILTER THE FEED</p><h2>Find an earthquake</h2></div>
        {hasFilters && <button className="clear-filters" type="button" onClick={onClear}>Clear filters</button>}
      </div>
      <div className="control-grid">
        <fieldset>
          <legend>Time window</legend>
          <div className="seg">
            {WINDOWS.map(([k, label]) => (
              <label key={k}>
                <input type="radio" name="win" value={k} checked={v.window === k} onChange={() => set.window(k)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label id="mag-label" htmlFor="mag">Minimum magnitude</label>
          <SelectMenu id="mag" labelId="mag-label" value={v.minMag} options={MAGNITUDE_OPTIONS} onChange={set.minMag} />
        </div>
        <div className="field place-field">
          <label htmlFor="q">Search a place</label>
          <div className="search-shell">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.25" /><path d="m12.5 12.5 4 4" /></svg>
            <input id="q" type="search" autoComplete="off" placeholder="Try Alaska, Japan, Chile"
              value={v.query} onChange={e => set.query(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label id="sort-label" htmlFor="sort">Sort results</label>
          <SelectMenu id="sort" labelId="sort-label" value={v.sort} options={SORT_OPTIONS} onChange={set.sort} />
        </div>
      </div>
      <div className="selection-summary" aria-live="polite">
        <span className="summary-label">CURRENT VIEW</span>
        <span className="summary-chip">{windowLabel}</span>
        <span className="summary-chip">Magnitude {Number(v.minMag).toFixed(1)}+</span>
        {v.query.trim() && <span className="summary-chip">Place: {v.query.trim()}</span>}
        <span className="sort-summary">Sorted by {v.sort === "mag" ? "strongest" : "newest"}</span>
      </div>
      <details className="demo">
        <summary>Demo controls for reviewers</summary>
        <label id="sim-label" htmlFor="sim">Data source behavior</label>
        <div className="demo-select">
          <SelectMenu id="sim" labelId="sim-label" value={simulate} options={SIMULATE_OPTIONS} onChange={setSimulate} />
        </div>
        <p>Load each window once in Normal mode first so a saved copy exists.</p>
      </details>
    </form>
  );
}
