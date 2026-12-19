import {
  browseReducer,
  calendarSemester,
  initialBrowseState,
  showsServerList,
  type SemesterOwner,
} from "../lib/ui-state.ts";

let state = initialBrowseState;
let owner: SemesterOwner = "fallback";
let expected: "sixth" | "seventh" = "sixth";
let hydrated = false;
let reset = true;

export function hydrate(semester: "sixth" | "seventh") {
  if (hydrated) return;
  hydrated = true;
  const next = calendarSemester(owner, initialBrowseState.semester, semester);
  if (next !== null) state = browseReducer(state, { type: "apply-calendar", semester: next });
  if (owner === "fallback") expected = semester;
}

export function choose(semester: "sixth" | "seventh") {
  owner = "user";
  expected = semester;
  state = browseReducer(state, { type: "choose-semester", semester });
  reset = state.search === "" && state.typeFilter === "all" && state.deptFilter === "all";
}

export function type(query: "" | "abc") {
  state = browseReducer(state, { type: "set-search", query });
}

export function filter() {
  state = browseReducer(state, {
    type: "set-type",
    value: state.semester === "sixth" ? "OE" : "OE III",
  });
}

export function department() {
  state = browseReducer(state, { type: "set-department", value: "CSE" });
}

export function clear() {
  state = browseReducer(state, { type: "clear-filters" });
  reset = state.search === "" && state.typeFilter === "all" && state.deptFilter === "all";
}

export function sort(field: "cutoff" | "name" | "students") {
  state = browseReducer(state, { type: "toggle-sort", field });
}

export function semesterAndListAgree() {
  return (
    reset &&
    state.semester === expected &&
    showsServerList(state) ===
      (expected === "sixth" &&
        state.search === "" &&
        state.typeFilter === "all" &&
        state.deptFilter === "all" &&
        state.sortField === "cutoff" &&
        state.sortOrder === "asc")
  );
}
