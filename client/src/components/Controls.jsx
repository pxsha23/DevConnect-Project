const WINDOWS = [["day", "Past day"], ["week", "Past week"], ["month", "Past month"]];

export default function Controls({ v, set, simulate, setSimulate, onClear, hasFilters }) {
  return (
    <form className="controls" onSubmit={e => e.preventDefault()} aria-label="Filter earthquakes">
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
          <label htmlFor="mag">Minimum magnitude</label>
          <select id="mag" value={v.minMag} onChange={e => set.minMag(Number(e.target.value))}>
            {[2.5, 3, 4, 5, 6].map(m => <option key={m} value={m}>{m}+</option>)}
          </select>
        </div>
        <div className="field place-field">
          <label htmlFor="q">Search a place</label>
          <input id="q" type="search" autoComplete="off" placeholder="e.g. Alaska, Japan, Chile"
            value={v.query} onChange={e => set.query(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="sort">Sort results</label>
          <select id="sort" value={v.sort} onChange={e => set.sort(e.target.value)}>
            <option value="time">Newest first</option>
            <option value="mag">Strongest first</option>
          </select>
        </div>
      </div>
      <details className="demo">
        <summary>Demo controls for reviewers</summary>
        <label htmlFor="sim">Data source behavior</label>
        <select id="sim" value={simulate} onChange={e => setSimulate(e.target.value)}>
          <option value="">Normal</option>
          <option value="slow">Slow (5 second delay)</option>
          <option value="down">Down, no saved copy (error screen)</option>
          <option value="stale">Down, saved copy exists (stale banner)</option>
        </select>
        <p>Load each window once in Normal mode first so a saved copy exists.</p>
      </details>
    </form>
  );
}
