# Quake

A MERN app that makes recent earthquakes easier to understand than the raw USGS feed: filter by time window, magnitude and place, see how strong and how frequent quakes were, and open any event for details.

Live demo: https://dev-connect-project-blond.vercel.app

The API runs on Render's free tier, so the first load after a quiet period may fail or be slow. Wait about a minute and try again.

See the [decision record](docs/decisions.md).

## The question it answers

The USGS feed is a long list of events. Quake lets someone ask:

- What were the strongest earthquakes in the last day, week or month?
- Is a place I care about in the list at all, and how strong were its quakes?
- Was the period spread evenly, or did it bunch up on particular days (usually aftershocks)?

## Stack and why each part is there

- **React (Vite):** the interface, written in plain CSS.
- **Express:** the browser never calls USGS directly. The server fetches it with an 8 second timeout, trims it to the fields we use, and serves it.
- **MongoDB (Mongoose):** stores the last good copy of each time window. If USGS is slow or down, the app shows that copy with a banner instead of failing. Without Mongo the app still works; it just cannot fall back.
- **Node 18 or later** (uses the built-in `fetch`).

## Run it locally

```
git clone https://github.com/pxsha23/DevConnect-Project.git
cd DevConnect-Project
docker compose up -d                 # Optional: MongoDB for saved-data fallback
# Windows PowerShell:
Copy-Item server\.env.example server\.env
# macOS/Linux/Git Bash:
cp server/.env.example server/.env
npm run install:all
npm run dev                          # API on :4000, app on http://localhost:5173
```

Environment variables (`server/.env`):

| Variable | Purpose | Required |
|---|---|---|
| `MONGODB_URI` | Where cached data is saved. Without it, or if it is unreachable, the app works but cannot show saved data during an outage. | No |
| `PORT` | API port, default 4000. | No |
| `ALLOW_SIMULATE` | `true` enables the demo controls that fake a slow or failing source. Set `false` in real use. | No |

No API key is needed: the USGS feed is public.

## Production

```
npm run build && npm start
```

Express serves the built React app and the API from one port, so it deploys as a single web service (for example Render, with a MongoDB Atlas URI in `MONGODB_URI`).

For step-by-step Render, Vercel frontend + Render API, and MongoDB Atlas deployment instructions, see the [deployment guide](./docs/deployment.md).

## Slow and failing source: how to see each state

Open "Demo controls for reviewers" on the page. Load each time window once in Normal mode first.

| State | Steps |
|---|---|
| **Loading** | Choose "Slow", pick a time window. A loading panel with placeholder rows shows for 5 seconds. (`?simulate=slow`) |
| **Error** | Choose "Down, no saved copy". The page says the earthquakes did not load, why, what to do, and that no results here does not mean no earthquakes. |
| **Stale data** | Choose "Down, saved copy exists". Data appears with a banner giving the time of the saved copy. |
| **Empty** | In Normal mode, set minimum magnitude to 6+ with the past day, or search for `zzqxjkvv`. The data loaded; nothing matches. This is shown differently from an error. |

Real failures behave the same way: a 15 second client timeout, an 8 second source timeout, and fallback to the saved copy.

## What the data supports, and what it does not

Supported: what USGS has detected and reported at magnitude 2.5 or above in the window, how strong it was, and when and roughly where it happened.

**Not supported:**
- **It does not show how active a region really is.** Detection depends on the sensor network. Some regions are monitored far more densely than others, so counts compare reporting as much as seismicity.
- **Only magnitude 2.5+ is included.** Smaller quakes are excluded, and counts near that cutoff are the least complete.
- **It does not predict anything.** A busy week says nothing reliable about the next one.
- **Clusters are not separate events.** One large quake produces many aftershocks. A spike in the per-day chart often means one sequence.
- **"Most listed region" is approximate.** It groups on the last part of USGS's place text (for example "Alaska"), which is not an official boundary and may split or merge areas.
- **Values are preliminary.** USGS revises magnitudes and locations.
- **Windows are short.** A week or month cannot tell you what is normal for a place. Compare with long-term records for that.

## Decisions and trade-offs

- **Server proxy plus cache instead of calling USGS from the browser.** Costs an extra server and database to run; gains graceful degradation and one place to handle timeouts.
- **Hand-written SVG charts instead of a chart library.** Less flexible, but smaller, and each chart carries a text summary for screen readers.
- **Custom filter menus instead of browser-native dropdowns.** The options can include helpful descriptions while keeping the controls visually consistent across browsers.
- **Native `<dialog>`** for event details: focus trapping and Esc come from the browser; Esc or Close dismisses it and focus returns to the event you opened.
- **Magnitude is shown as a number, a word and a colour**, never colour alone.
- **Fixed 5 minute cache lifetime.** Fresh enough for a feed that updates about every minute, and kind to USGS.

## Accessibility

Every control is keyboard-operable with visible focus. The custom dropdowns support arrow keys, Home/End, Enter/Space, Escape and type-to-select. There is a skip link, results are announced through a live region, and the layout has no sideways scrolling at 320px.

## AI assistance

AI assistance was used during development, including UI refinements, deployment documentation, and saved-data fallback tests.

## Out of scope

No map, no accounts, no push alerts, no data older than 30 days. Only the saved-data fallback has automated tests (`npm test --prefix server`). Tested by hand in one browser; not yet tested with a screen reader.
