import { test, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { getFeed } from "./feed.js";

// No real database or network: both are replaced at the boundary.
const Cache = mongoose.models.Cache;
const saved = { quakes: [{ id: "saved-1" }], fetchedAt: new Date(Date.now() - 60 * 60 * 1000) };

const useCache = value => mock.method(Cache, "findById", () => ({ lean: async () => value }));
const failSource = () => mock.method(globalThis, "fetch", async () => ({ ok: false, status: 500 }));

afterEach(() => mock.restoreAll());

test("serves the saved copy, marked stale, when USGS fails", async () => {
  useCache(saved);
  failSource();
  const result = await getFeed("day");
  assert.equal(result.stale, true);
  assert.deepEqual(result.quakes, saved.quakes);
  assert.equal(result.fetchedAt, saved.fetchedAt);
});

test("reports the failure when USGS fails and nothing is saved", async () => {
  useCache(null);
  failSource();
  await assert.rejects(getFeed("day"), /USGS responded 500/);
});
