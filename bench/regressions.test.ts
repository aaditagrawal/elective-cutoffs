import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { initialPaletteState, paletteReducer } from "../lib/ui-state";
import { nextBatchSize } from "./calibration";
import { measureEncoding } from "./encoder";

test("moving up after a result set shrinks stays on a visible row", () => {
  let state = initialPaletteState;
  for (const count of [2, 3]) {
    state = paletteReducer(state, { type: "move", direction: "next", count });
  }
  assert.equal(state.selectedIndex, 2);
  const up = paletteReducer(state, { type: "move", direction: "previous", count: 1 });
  assert.equal(up.selectedIndex, 0);
});

test("render calibration caps the next batch even if the clock did not advance", () => {
  const first = nextBatchSize(1, 0, 50);
  assert.equal(first, 5000);
  assert.equal(nextBatchSize(first, 0, 50), 1 << 22);
  assert.equal(nextBatchSize(1 << 22, 25, 50), 1 << 22);
  assert.equal(nextBatchSize(10, 50, 50), 10);
});

for (const report of measureEncoding()) {
  test(`${report.semester} encoder reports the exact bytes written`, () => {
    assert.ok(report.identical);
    assert.deepEqual([report.reportedRaw, report.reportedGzip], [report.raw, report.gzip]);
  });
}

test("Oxlint recognizes constant template keys and ignores dynamic and local calls", () => {
  const result = spawnSync(
    "node_modules/.bin/oxlint",
    ["--no-ignore", "-f", "json", "bench/fixtures/calls.js"],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 1, result.stderr);
  const { diagnostics }: { diagnostics: { code: string; labels: { span: { line: number } }[] }[] } =
    JSON.parse(result.stdout);
  assert.deepEqual(
    diagnostics
      .filter((d) => d.code.startsWith("anti-slop("))
      .map((d) => [d.labels[0].span.line, d.code])
      .sort(),
    [
      [2, "anti-slop(no-reflect-get)"],
      [3, "anti-slop(no-reflect-apply)"],
      [4, "anti-slop(no-module-mocking)"],
      [5, "anti-slop(no-module-mocking)"],
      [6, "anti-slop(no-module-mocking)"],
    ],
  );
});
