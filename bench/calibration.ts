const MAX_ITERS = 1 << 22;

/** Return the current size when calibration has finished. */
export function nextBatchSize(iters: number, elapsed: number, target: number): number {
  if (elapsed >= target || iters >= MAX_ITERS) return iters;
  // A near-zero measurement can overshoot the cap before the next guard runs.
  const estimate = Math.ceil((iters * target) / Math.max(elapsed, 0.01));
  return Math.min(MAX_ITERS, Math.max(iters * 2, estimate));
}
