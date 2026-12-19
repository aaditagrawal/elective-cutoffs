import { measureEncoding } from "./encoder.ts";

const reports = measureEncoding();
let raw = 0;
let gzip = 0;
let reportedRaw = 0;
let reportedGzip = 0;
let identical = true;

export function inspect(index: 0 | 1) {
  const report = reports[index];
  raw = report.raw;
  gzip = report.gzip;
  reportedRaw = report.reportedRaw;
  reportedGzip = report.reportedGzip;
  identical = report.identical;
}

export function accurateFiles() {
  return identical && raw === reportedRaw && gzip === reportedGzip;
}
