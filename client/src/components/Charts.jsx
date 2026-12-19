import { dayKey } from "../lib.js";

const BINS = [["2.5–3", 2.5, 3], ["3–4", 3, 4], ["4–5", 4, 5], ["5–6", 5, 6], ["6+", 6, 99]];

function Bars({ items, label, description, summary, variant }) {
  const max = Math.max(1, ...items.map(i => i.n));
  const w = 640, h = 184, left = 38, right = 12, top = 14, bottom = 40;
  const plotW = w - left - right, plotH = h - top - bottom, bw = plotW / items.length;
  const barW = Math.max(3, Math.min(34, bw * (items.length > 8 ? .62 : .52)));
  const ticks = [max, Math.ceil(max / 2), 0];
  const total = items.reduce((sum, item) => sum + item.n, 0);
  return (
    <figure className="chart">
      <figcaption className="chart-caption">
        <span><strong>{label}</strong><small>{description}</small></span>
        <span className="chart-total">{total.toLocaleString("en")} events</span>
      </figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={summary}>
        {ticks.map((tick, i) => {
          const y = top + (plotH * i) / (ticks.length - 1);
          return (
            <g key={`${tick}-${i}`}>
              <line x1={left} y1={y} x2={w - right} y2={y} className="chart-grid" />
              <text x={left - 9} y={y + 3} textAnchor="end" className="axis-label">{tick}</text>
            </g>
          );
        })}
        {items.map((it, i) => {
          const bh = (it.n / max) * plotH;
          const x = left + i * bw + (bw - barW) / 2;
          const y = top + plotH - bh;
          return (
            <g key={it.k}>
              <rect x={x} y={y} width={barW} height={bh} rx={Math.min(5, barW / 2)} className={`bar ${variant}`}
                style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }} />
              {it.n > 0 && <text x={left + i * bw + bw / 2} y={y - 5} textAnchor="middle" className="chart-value">{it.n}</text>}
              <text x={left + i * bw + bw / 2} y={h - 13} textAnchor="middle" className="chart-tick">{it.k}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export default function Charts({ quakes }) {
  const bins = BINS.map(([k, lo, hi]) => ({ k, n: quakes.filter(q => q.mag >= lo && q.mag < hi).length }));
  const days = {};
  quakes.forEach(q => { const d = dayKey(q.time); days[d] = (days[d] || 0) + 1; });
  const dayItems = Object.keys(days).sort().slice(-14).map(d => ({ k: d.slice(5), n: days[d] }));
  const binSummary = "Earthquake count by magnitude: " + bins.map(b => `${b.k}: ${b.n}`).join(", ");
  const daySummary = "Earthquake count per day in UTC: " + dayItems.map(d => `${d.k}: ${d.n}`).join(", ");
  return (
    <div className="charts">
      <Bars items={bins} label="Magnitude distribution" description="Events grouped by reported magnitude" summary={binSummary} variant="magnitude" />
      {dayItems.length > 1 && <Bars items={dayItems} label="Daily activity" description="Detected events per day · last 14 days" summary={daySummary} variant="activity" />}
    </div>
  );
}
