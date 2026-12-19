import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";

// Exercise the actual CLI without overwriting the tracked compact files.
export function measureEncoding() {
  const cwd = mkdtempSync(join(tmpdir(), "cutoffs-"));
  try {
    mkdirSync(join(cwd, "data"));
    const semesters = ["sixth", "seventh"] as const;
    for (const semester of semesters) {
      const input = `data/${semester}-semester.json`;
      copyFileSync(input, join(cwd, input));
    }
    const output = execFileSync(process.execPath, [resolve("scripts/encode-data.ts")], {
      cwd,
      encoding: "utf8",
    });
    return semesters.map((semester) => {
      const path = `data/${semester}-semester.compact.json`;
      const file = readFileSync(join(cwd, path));
      const line = output.split("\n").find((row) => row.startsWith(semester));
      const match = line?.match(/raw \d+ -> (\d+).*gzip \d+ -> (\d+)/);
      if (!match) throw new Error(`Missing size report for ${semester}`);
      return {
        semester,
        identical: file.equals(readFileSync(path)),
        raw: file.length,
        gzip: gzipSync(file, { level: 9 }).length,
        reportedRaw: Number(match[1]),
        reportedGzip: Number(match[2]),
      };
    });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
