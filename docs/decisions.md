# Architecture decision record

This record explains three choices that shape how Quake gets, caches, and serves earthquake data.

## 1. Keep USGS access behind the Express API

**Decision:** The React client requests `/api/quakes`; the Express server fetches the public USGS GeoJSON feeds, applies an eight-second source timeout, and returns only the fields the interface needs.

**Alternatives considered:**

- Fetch USGS directly from the browser. This removes a server hop, but moves source handling into the client and makes timeouts and error behavior harder to centralize.
- Use a different provider or add an API that requires a key. The current USGS feeds are public and provide the recent-event data this project needs.

**Costs and consequences:** The app needs a running API service and every data request passes through it. In return, the client uses one small API contract and the server can handle slow and failed source responses consistently. The API does not make the underlying data more complete or predictive than USGS reports.

## 2. Use MongoDB as a five-minute cache, not as the source of truth

**Decision:** When MongoDB is configured, keep the last successful feed for each time window in MongoDB. Reuse a fresh copy for up to five minutes and use the saved copy when USGS fails. MongoDB remains optional for normal live-feed requests.

**Alternatives considered:**

- No persistence. This avoids database setup, but an outage at USGS leaves the app without saved results.
- An in-memory cache. This is simpler for one process, but cached results disappear when the service restarts and are not shared across instances.

**Costs and consequences:** Atlas adds a database account, network access rules, a secret, and an external service dependency. Cached data can be up to five minutes old, and stale results must be clearly identified. Without a working database, live requests still work but saved-data fallback does not.

## 3. Host the frontend on Vercel and the API on Render

**Decision:** Build the Vite client as a static site on Vercel and run Express on Render. A Vercel rewrite forwards `/api/*` to Render so the browser continues to use same-origin API paths.

**Alternatives considered:**

- Serve both the built frontend and API from one Render service. This is simpler to configure and remains a valid fallback.
- Move the Express API to Vercel functions. That would require adapting the current server entry point and deployment layout.

**Costs and consequences:** The split uses two providers and requires the Render hostname to stay correct in `client/vercel.json`. Render's free service may sleep when idle, so the first API request after a quiet period can be slower than later requests. In return, Vercel serves the static frontend independently while the existing Express API remains on Render; the rewrite avoids a browser CORS configuration.
