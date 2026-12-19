import { nextBatchSize } from "./calibration.ts";

let iterations = 1;
let finished = false;
let progress = true;

export function measure(elapsed: 0 | 1 | 25 | 49 | 50 | 60) {
  if (finished) return;
  const next = nextBatchSize(iterations, elapsed, 50);
  finished = next === iterations;
  progress = elapsed >= 50 || iterations >= 4194304 ? finished : next > iterations;
  iterations = next;
}

export function boundedCalibration() {
  return progress && iterations >= 1 && iterations <= 4194304;
}
