import { searchTopK, semesterDatasets } from "../lib/electives.ts";
import { refCommandSearch } from "./reference-impl.ts";

let matches = true;

export function search(
  semester: "sixth" | "seventh",
  query: "" | "a" | "Ma" | "\u0000" | "zzz",
  halfUnits: 0 | 1 | 2 | 3 | 16,
) {
  const limit = halfUnits / 2;
  const rows = semesterDatasets[semester].electives;
  const expected = refCommandSearch(rows, query, limit);
  const actual = searchTopK(rows, query, limit);
  matches = actual.length === expected.length && actual.every((row, i) => row === expected[i]);
}

export function samePrefix() {
  return matches;
}
