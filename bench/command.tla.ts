import { browseReducer, initialBrowseState, highlightScrollKey } from "../lib/ui-state.ts";

let state = initialBrowseState;
let correct = true;

export function command(type: "open-command" | "close-command" | "toggle-command") {
  const wasOpen = state.commandOpen;
  state = browseReducer(state, { type });
  correct = state.commandOpen === (type === "toggle-command" ? !wasOpen : type === "open-command");
}

export function search() {
  if (state.commandOpen) return;
  state = browseReducer(state, { type: "set-search", query: "abc" });
}

export function select() {
  if (!state.commandOpen || state.highlight?.selection === 2) return;
  const previous = state.highlight;
  state = browseReducer(state, { type: "select-elective", code: "AAE 4311", electiveType: "OE" });
  const current = state.highlight;
  correct =
    !state.commandOpen &&
    state.search === "" &&
    current !== null &&
    current.code === "AAE 4311" &&
    current.electiveType === "OE" &&
    (previous === null || highlightScrollKey(previous) !== highlightScrollKey(current));
}

export function dismiss() {
  state = browseReducer(state, { type: "clear-highlight" });
  correct = state.highlight === null;
}

export function selectionClosesAndRetargets() {
  return correct;
}
