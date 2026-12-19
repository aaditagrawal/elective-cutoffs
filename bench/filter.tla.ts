import { filterElectives, semesterDatasets } from "../lib/electives.ts";
import { refFilterElectives } from "./reference-impl.ts";

let semester: "sixth" | "seventh" = "sixth";
let phase = "cold";
let matches = true;

function agrees(text: string, department: string, order: "asc" | "desc") {
  const rows = semesterDatasets[semester].electives;
  const actual = filterElectives(rows, "all", department, text, "cutoff", order);
  const expected = refFilterElectives(rows, "all", department, text, "cutoff", order);
  return actual.length === expected.length && actual.every((row, i) => row === expected[i]);
}

export function prime(id: "sixth" | "seventh", text: "a" | "4") {
  if (phase !== "cold") return;
  semester = id;
  matches = agrees(text, "all", "asc");
  phase = "warm";
}

export function refine(text: "" | "a" | "ae" | "4" | "4\u0000", department: "all" | "CSE") {
  if (phase !== "warm") return;
  matches = agrees(text, department, "desc");
  phase = "done";
}

export function sameRowsInOrder() {
  return matches;
}
