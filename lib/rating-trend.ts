// Match the mockup's 200 × 38 viewBox with 5 units of vertical padding.
export function ratingTrend(samples: readonly number[]) {
  if (samples.length < 2) return null;

  const first = samples[0];
  const last = samples[samples.length - 1];
  const delta = last - first;
  const high = Math.max(...samples);
  const range = high - Math.min(...samples);
  // SVG's y-axis points down, so higher ratings have smaller coordinates.
  const y = (rating: number) => range === 0 ? 19 : 5 + (high - rating) * 28 / range;
  const points = samples.map((rating, i) => {
    const x = i * 200 / (samples.length - 1);
    return `${x.toFixed(2)},${y(rating).toFixed(2)}`;
  });

  return {
    first, last, delta,
    points: points.join(" "),
    endY: y(last),
    color: delta > 0 ? "#47694e" : delta < 0 ? "#a06040" : "var(--muted)",
  };
}
