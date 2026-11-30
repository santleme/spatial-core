/**
 * Fallback budget inherited from the originating application. Its original benchmark report is
 * not included here, so treat this threshold as unmeasured in this repository until a benchmark
 * report is published.
 */
export const GPU_PROBE_BUDGET_MS = 45;

/** Warmed inferences required before the median is trusted. */
const MIN_WARMED_SAMPLES = 3;

/**
 * Decides from per-frame inference times measured on the GPU delegate. The first sample is
 * discarded because the inaugural `detectForVideo` includes one-time allocation and shader
 * compilation. The median, not the mean, decides so a single slow frame does not trigger fallback.
 */
export function shouldFallbackForLatency(inferenceTimesMs: readonly number[]): boolean {
  const warmed = inferenceTimesMs.slice(1);
  if (warmed.length < MIN_WARMED_SAMPLES) return false;
  const sorted = [...warmed].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)]!;
  return median > GPU_PROBE_BUDGET_MS;
}
