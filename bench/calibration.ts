/** Return the current size when calibration has finished. */
export function nextBatchSize(iters: number, elapsed: number, target: number): number {
  if (elapsed >= target || iters > 1 << 22) return iters;
  return Math.max(iters * 2, Math.ceil((iters * target) / Math.max(elapsed, 0.01)));
}
