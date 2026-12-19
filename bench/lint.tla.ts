import { reports } from "./lint-call.mjs";

let missed = "";
let unexpected = false;

export function call(
  method: "get" | "apply" | "mock" | "doMock" | "unstable_mockModule",
  syntax: "dot" | "quoted" | "template" | "dynamic" | "unrelated",
  global: boolean,
) {
  const expected = global && syntax !== "dynamic" && syntax !== "unrelated";
  const actual = reports(method, syntax, global);
  missed = expected && !actual ? method : "";
  unexpected = actual && !expected;
}

export function staticCallsOnly() {
  return missed === "" && !unexpected;
}
