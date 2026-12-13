import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { snapshotHistory } from "../data/snapshot.ts";
import { ratingTrend } from "../lib/rating-trend.ts";

test("all 90 plotted ratings match the approved mockup", () => {
  const html = readFileSync(new URL("../mockups/preview.html", import.meta.url), "utf8");
  const plots = [...html.matchAll(/<polyline points="([^"]+)"/g)];
  assert.equal(plots.length, 3);
  for (const [i, samples] of Object.values(snapshotHistory).entries()) {
    const trend = ratingTrend(samples);
    assert.equal(trend.points, plots[i][1]);
    assert.equal(trend.delta, [10, 29, -48][i]);
    assert.equal(trend.color, i === 2 ? "#a06040" : "#47694e");
  }
});

test("short histories use only real samples and flat ratings stay centered", () => {
  assert.equal(ratingTrend([]), null);
  assert.equal(ratingTrend([1234]), null);
  const flat = ratingTrend([1234, 1234]);
  assert.equal(flat.delta, 0);
  assert.equal(flat.points, "0.00,19.00 200.00,19.00");
  const gain = ratingTrend([1000, 990, 1010]);
  assert.equal(gain.points, "0.00,19.00 100.00,33.00 200.00,5.00");
  assert.equal(gain.endY, 5);
  assert.equal(gain.delta, 10);
});
