import mongoose from "mongoose";

const FEEDS = {
  day: "2.5_day", week: "2.5_week", month: "2.5_month"
};
const TTL_MS = 5 * 60 * 1000;      // serve the cache without asking USGS again
const SOURCE_TIMEOUT_MS = 8000;    // give up on USGS after this long

const Cache = mongoose.model("Cache", new mongoose.Schema({
  _id: String, fetchedAt: Date, quakes: mongoose.Schema.Types.Mixed
}, { versionKey: false }));

const sleep = ms => new Promise(r => setTimeout(r, ms));
export const isWindow = w => w in FEEDS;

// Keep only the fields the interface uses; the raw feed is several times larger.
const trim = f => ({
  id: f.id, mag: f.properties.mag, place: f.properties.place || "Unknown location",
  time: f.properties.time, url: f.properties.url, felt: f.properties.felt,
  lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], depth: f.geometry.coordinates[2]
});

export async function getFeed(windowKey, simulate) {
  let cached = null;
  try { cached = await Cache.findById(windowKey).lean(); } catch { /* DB down: carry on without a cache */ }

  if (!simulate && cached && Date.now() - cached.fetchedAt < TTL_MS)
    return { quakes: cached.quakes, fetchedAt: cached.fetchedAt, stale: false };

  try {
    if (simulate === "slow") await sleep(5000);
    if (simulate === "down" || simulate === "stale") throw new Error("simulated outage");
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), SOURCE_TIMEOUT_MS);
    const res = await fetch(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${FEEDS[windowKey]}.geojson`, { signal: ctl.signal })
      .finally(() => clearTimeout(timer));
    if (!res.ok) throw new Error(`USGS responded ${res.status}`);
    const quakes = (await res.json()).features.filter(f => f.properties.mag != null).map(trim);
    const fetchedAt = new Date();
    try { await Cache.replaceOne({ _id: windowKey }, { _id: windowKey, fetchedAt, quakes }, { upsert: true }); } catch { /* cache write is best-effort */ }
    return { quakes, fetchedAt, stale: false };
  } catch (err) {
    // "down" simulates an outage with nothing to fall back on; every real failure falls back if it can.
    if (cached && simulate !== "down") return { quakes: cached.quakes, fetchedAt: cached.fetchedAt, stale: true };
    throw err;
  }
}
