export const magClass = m => (m >= 5 ? "m5" : m >= 4 ? "m4" : m >= 3 ? "m3" : "m2");
export const magLabel = m => (m >= 5 ? "Strong" : m >= 4 ? "Moderate" : m >= 3 ? "Light" : "Minor");
// "12 km SW of Town, Alaska" -> "Alaska". Rough grouping on USGS's place text, not a real boundary.
export const region = p => (p.includes(", ") ? p.split(", ").pop() : p);
export const fmtTime = t => new Date(t).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" });
export const dayKey = t => new Date(t).toISOString().slice(0, 10);
export function summarize(q) {
  const strongest = q.reduce((a, b) => (b.mag > (a?.mag ?? -1) ? b : a), null);
  const byRegion = {};
  q.forEach(x => { const r = region(x.place); byRegion[r] = (byRegion[r] || 0) + 1; });
  const top = Object.entries(byRegion).sort((a, b) => b[1] - a[1])[0];
  return { strongest, topRegion: top && { name: top[0], count: top[1] } };
}
