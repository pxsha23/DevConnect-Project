import { useMemo, useState } from "react";
import useQuakes from "./useQuakes.js";
import { summarize } from "./lib.js";
import Controls from "./components/Controls.jsx";
import Charts from "./components/Charts.jsx";
import QuakeList from "./components/QuakeList.jsx";
import QuakeDialog from "./components/QuakeDialog.jsx";
import { Loading, ErrorState, EmptyState, StaleBanner } from "./components/States.jsx";

export default function App() {
  const [win, setWindow] = useState("week");
  const [minMag, setMinMag] = useState(2.5);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("time");
  const [simulate, setSimulate] = useState(new URLSearchParams(location.search).get("simulate") || "");
  const [open, setOpen] = useState(null);
  const { status, data, error, retry } = useQuakes(win, simulate);

  const quakes = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.quakes
      .filter(x => x.mag >= minMag && (!q || x.place.toLowerCase().includes(q)))
      .sort((a, b) => (sort === "mag" ? b.mag - a.mag : b.time - a.time));
  }, [data, minMag, query, sort]);

  const clear = () => { setMinMag(2.5); setQuery(""); };
  const filteredText = [minMag > 2.5 && `Magnitude ${minMag}+`, query && `place “${query}”`].filter(Boolean).join(" and ");
  const { strongest, topRegion } = useMemo(() => summarize(quakes), [quakes]);
  const sourceState = status === "loading" ? "loading"
    : status === "error" ? "error"
      : data?.stale ? "stale" : "ready";
  const sourceLabel = {
    loading: "Checking USGS",
    error: "Feed unavailable",
    stale: "Saved data",
    ready: "USGS feed",
  }[sourceState];

  return (
    <>
      <a className="skip" href="#results">Skip to results</a>
      <header className="topbar">
        <div className="wrap nav-shell">
          <a className="brand" href="#overview" aria-label="Quake home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32"><path d="M4 17h6l3-8 5 15 3-9 2 2h5" /></svg>
            </span>
            <span>Quake</span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#overview">Overview</a>
            <a href="#events">Earthquakes</a>
            <a href="#about">About data</a>
          </nav>
          <div className={`source-status source-status--${sourceState}`} role="status" aria-live="polite">
            <span aria-hidden="true" />{sourceLabel}
          </div>
        </div>
      </header>

      <main className="wrap dashboard">
        <section className="page-heading" id="overview">
          <div>
            <p className="eyebrow">GLOBAL SEISMIC ACTIVITY</p>
            <h1>Earthquake activity</h1>
            <p className="page-intro">A clearer view of where earthquakes are happening, how strong they are, and how activity shifts over time.</p>
          </div>
          <div className="coverage" aria-label="Showing USGS earthquakes magnitude 2.5 and above">
            <span className="coverage-mark" aria-hidden="true">M</span>
            <span>
              <strong>Magnitude 2.5+</strong>
              <small>USGS global feed</small>
              {status === "ready" && !data.stale && (
                <small className="coverage-update">
                  Updated {new Date(data.fetchedAt).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit", timeZoneName: "short" })}
                </small>
              )}
            </span>
          </div>
        </section>
        <Controls v={{ window: win, minMag, query, sort }} set={{ window: setWindow, minMag: setMinMag, query: setQuery, sort: setSort }}
          simulate={simulate} setSimulate={setSimulate} onClear={clear} hasFilters={minMag > 2.5 || Boolean(query)} />

        <div id="results" tabIndex={-1} aria-live="polite" aria-busy={status === "loading"}>
          {status === "loading" && <Loading />}
          {status === "error" && <ErrorState error={error} onRetry={retry} />}
          {status === "ready" && (
            <>
              {data.stale && <StaleBanner fetchedAt={data.fetchedAt} />}
              {quakes.length === 0 ? <EmptyState onClear={clear} filtered={filteredText ? `${filteredText} is narrowing it down.` : ""} /> : (
                <>
                  <section className="stats" aria-label="Summary of the earthquakes shown">
                    <article className="stat-card stat-total">
                      <span className="stat-label">EVENTS SHOWN</span>
                      <b>{quakes.length.toLocaleString("en")}</b>
                      <p>Detected in this time window</p>
                    </article>
                    <article className="stat-card">
                      <span className="stat-label">STRONGEST EVENT</span>
                      <b>{strongest.mag.toFixed(1)}<small>mag</small></b>
                      <p>{strongest.place}</p>
                    </article>
                    <article className="stat-card">
                      <span className="stat-label">MOST LISTED REGION</span>
                      <b>{topRegion.count.toLocaleString("en")}<small>events</small></b>
                      <p>{topRegion.name} <span className="stat-note">· grouped by place name</span></p>
                    </article>
                  </section>
                  <section className="panel-section" aria-labelledby="patterns-title">
                    <div className="section-heading">
                      <div><p className="section-kicker">THE BIG PICTURE</p><h2 id="patterns-title">Activity patterns</h2></div>
                      <p>Magnitude and frequency in your selected window</p>
                    </div>
                    <Charts quakes={quakes} />
                    <aside className="data-note">
                      <span className="data-note-icon" aria-hidden="true">i</span>
                      <div>
                        <p className="section-kicker">READING THE DATA</p>
                        <p><strong>These are reported events, not a forecast.</strong> USGS coverage varies by region; counts describe what was detected at magnitude 2.5 and above, not total seismic activity or local risk.</p>
                      </div>
                    </aside>
                  </section>
                  <section className="panel-section event-section" id="events" aria-labelledby="events-title">
                    <div className="section-heading">
                      <div><p className="section-kicker">LATEST REPORTS</p><h2 id="events-title">Earthquake list</h2></div>
                      <p>{quakes.length.toLocaleString("en")} matching events</p>
                    </div>
                    <QuakeList key={`${win}${minMag}${query}${sort}`} quakes={quakes} onOpen={setOpen} />
                  </section>
                </>
              )}
            </>
          )}
        </div>
      </main>

      <footer className="site-footer" id="about">
        <div className="wrap footer-grid">
          <section className="footer-about" aria-labelledby="footer-brand-name">
            <a className="footer-brand" href="#overview" id="footer-brand-name">
              <span className="footer-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32"><path d="M4 17h6l3-8 5 15 3-9 2 2h5" /></svg>
              </span>
              <span>Quake</span>
            </a>
            <p className="footer-tagline">Earthquake data, made easier to understand.</p>
            <span className="footer-coverage">USGS global feed <span aria-hidden="true">·</span> magnitude 2.5+</span>
          </section>

          <nav className="footer-nav" aria-label="Footer navigation">
            <h2>Explore</h2>
            <a href="#overview">Overview</a>
            <a href="#filters">Filters</a>
            <a href="#results">Earthquake results</a>
          </nav>

          <section className="footer-data" aria-labelledby="footer-data-title">
            <h2 id="footer-data-title">About the data</h2>
            <p>Events are detected and reported by the USGS. Coverage varies by region and values may be revised. These counts are not a forecast or a measure of local risk.</p>
            <a href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">
              Visit the USGS Earthquake Hazards Program <span aria-hidden="true">↗</span>
            </a>
          </section>
        </div>
        <div className="footer-bottom">
          <div className="wrap footer-bottom-inner">
            <span>© {new Date().getFullYear()} Quake</span>
            <span className="footer-disclaimer">An independent learning project · not affiliated with the USGS</span>
            <a href="#overview">Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
      <QuakeDialog quake={open} onClose={() => setOpen(null)} />
    </>
  );
}
