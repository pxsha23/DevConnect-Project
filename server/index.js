import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getFeed, isWindow } from "./feed.js";

const app = express();
const PORT = process.env.PORT || 4000;
const allowSim = process.env.ALLOW_SIMULATE !== "false";

mongoose.set("bufferCommands", false); // fail fast when the DB is down instead of hanging
mongoose.connect(process.env.MONGODB_URI || "", { serverSelectionTimeoutMS: 3000 })
  .then(() => console.log("MongoDB connected"))
  .catch(e => console.warn("MongoDB unavailable, running without a cache:", e.message));

app.get("/api/quakes", async (req, res) => {
  const { window: w, simulate } = req.query;
  if (!isWindow(w)) return res.status(400).json({ error: "bad_window", message: "window must be day, week or month." });
  try {
    res.json(await getFeed(w, allowSim ? simulate : undefined));
  } catch (err) {
    console.error("Feed failed:", err.message);
    res.status(503).json({ error: "source_unavailable", message: "The earthquake source did not respond and there is no saved copy yet." });
  }
});

// In production the same server also serves the built React app.
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client/dist");
app.use(express.static(dist));
app.get("*", (_req, res, next) => res.sendFile(path.join(dist, "index.html"), err => err && next()));

app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
