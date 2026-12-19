# Deployment guide

Quake has a Vite frontend and an Express API. The Express server fetches the public USGS feed, optionally stores a five-minute cache in MongoDB, and serves the production frontend from `client/dist`.

Choose one deployment shape:

1. **Render full-stack (recommended):** one Render web service runs the API and serves the frontend. No routing or CORS changes are needed.
2. **Vercel frontend + Render API:** Vercel serves the static frontend and rewrites `/api/*` requests to the Render service. The API still runs on Render; no CORS changes are needed.

The steps below assume the GitHub repository is `pxsha23/DevConnect-Project`.

## 1. Create a MongoDB Atlas database

MongoDB is optional for normal feed requests. It is needed for saved-data fallback when the USGS feed is unavailable.

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create a project for Quake.
2. Create a database deployment. For a class/demo project, choose an available free shared tier and a region near the Render service.
3. In **Database Access**, create a database user:
   - Use a new username and a strong, unique password.
   - Grant `readWrite` access to the `quakelens` database.
   - This is a database user, not your Atlas website login.
4. In **Network Access**, add the IP addresses allowed to connect:
   - For local development, add your current IP.
   - For Render, first create the Render service, then open its **Connect → Outbound** panel and add the listed outbound IP ranges to the Atlas project's IP access list.
   - Avoid `0.0.0.0/0` for production. If you temporarily use it for a demo, use a least-privilege database user and remove the rule afterward.
5. In your cluster, choose **Connect → Drivers → Node.js** and copy the connection string. Replace the username, password, and database name. It should look like:

   ```text
   mongodb+srv://<db-user>:<url-encoded-password>@<cluster-host>/quakelens?retryWrites=true&w=majority
   ```

   URL-encode special characters in the password. Keep this URI private; never commit it to GitHub or put it in a `VITE_` variable.

## 2. Deploy the API and app to Render

This is the simplest deployment option and produces one public URL for the whole app.

1. In the [Render Dashboard](https://dashboard.render.com/), choose **New → Web Service** and connect `pxsha23/DevConnect-Project`.
2. Select the `main` branch. Set the **Root Directory** to the repository root (leave it blank if Render uses the root by default), and choose the Node runtime.
3. Set the commands:

   | Setting | Value |
   | --- | --- |
   | Build Command | `npm run install:all && npm run build` |
   | Start Command | `npm start` |

   The build installs the root, server, and client dependencies, then builds the Vite frontend. The root start script runs the Express server.
4. In **Environment**, add:

   | Name | Value |
   | --- | --- |
   | `MONGODB_URI` | The Atlas connection string from step 1 |
   | `ALLOW_SIMULATE` | `true` while reviewers need the demo controls |

   Render supplies `PORT`; do not set it yourself. If you omit `MONGODB_URI`, the app can still fetch USGS data, but it cannot use the saved-data fallback.
5. Create the service and wait for the deploy to finish. Open the `https://<service-name>.onrender.com` URL.
6. Smoke-test these URLs:
   - `https://<service-name>.onrender.com/` should load Quake.
   - `https://<service-name>.onrender.com/api/quakes?window=day` should return JSON.
7. Check the Render logs for `MongoDB connected`. If MongoDB is unavailable, verify the URI and Atlas network access list.
8. Test the fallback using the UI:
   - Keep **Data source behavior** set to **Normal feed** and load each time window once so Atlas stores a copy.
   - Choose **Slow response** to see the delayed loading state.
   - Choose **Feed unavailable** to see the error state.
   - Choose **Saved data available** to see the stale-data banner. This requires Atlas and a previously cached copy for the selected window.

## 3. Optional: put the frontend on Vercel

Use this option if you want a Vercel URL for the frontend while Render continues to run the Express API and connect to Atlas. First complete the Render steps above and copy the Render service URL.

1. Add `client/vercel.json` to the repository. Replace the example hostname with the exact Render service hostname (no trailing slash):

   ```json
   {
     "$schema": "https://openapi.vercel.sh/vercel.json",
     "rewrites": [
       {
         "source": "/api/:path*",
         "destination": "https://<service-name>.onrender.com/api/:path*"
       }
     ]
   }
   ```

   This keeps the browser on the Vercel domain while Vercel forwards `/api/*` to Render. The browser therefore makes same-origin requests; no CORS change is needed on the server.
2. Commit and push `client/vercel.json` after replacing the hostname.
3. In the [Vercel Dashboard](https://vercel.com/dashboard), choose **Add New → Project** and import the same GitHub repository.
4. Set **Root Directory** to `client`. Use the Vite preset, with:

   | Setting | Value |
   | --- | --- |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |

   Vercel installs the client dependencies from `client/package.json`. No MongoDB URI belongs in Vercel; it stays only on Render.
5. Deploy. Open the Vercel URL and verify:
   - The homepage loads.
   - `https://<your-vercel-project>.vercel.app/api/quakes?window=day` returns JSON through the rewrite.
   - The filters and source-simulation controls still work.

The Vite development proxy in `client/vite.config.js` is for local development only. The Vercel rewrite is what connects the deployed frontend to the Render API.

## Troubleshooting

- **Render logs say MongoDB is unavailable:** confirm `MONGODB_URI` is set on the Render service, the password is URL-encoded, and Render's outbound IP ranges are allowed in Atlas.
- **USGS data loads but stale fallback does not:** connect Atlas, load that time window in Normal mode, then retry the saved-data simulation.
- **Vercel page loads but `/api/quakes` returns 404:** check that `client/vercel.json` is committed, Vercel's root directory is `client`, and the rewrite destination matches the Render URL.
- **Vercel API request returns 503:** check the Render service logs and MongoDB/USGS state. A 503 is the API's expected response when the source fails and there is no saved copy.
- **Secrets were accidentally committed:** remove them from the code, rotate the Atlas database password, and update the Render environment variable. Deleting a secret in a later commit does not remove it from Git history.

## Useful provider documentation

- [Render: deploy a Node/Express app](https://render.com/docs/deploy-node-express-app)
- [Render: outbound IP addresses](https://render.com/docs/outbound-ip-addresses)
- [Vercel: rewrites, including external API rewrites](https://vercel.com/docs/routing/rewrites)
- [Vercel: Express apps](https://vercel.com/docs/frameworks/backend/express)
- [MongoDB Atlas: database users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/)
- [MongoDB Atlas: IP access lists](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- [MongoDB Atlas: get started](https://www.mongodb.com/docs/atlas/getting-started/)
