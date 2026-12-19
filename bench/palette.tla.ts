import { initialPaletteState, paletteReducer } from "../lib/ui-state.ts";

let palette = initialPaletteState;
let size = 0;

// Exercise the reducer contract even when a caller replaces the result set
// between moves. The current overlay normally resets on every query edit.
export function move(direction: "next" | "previous", count: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) {
  size = count;
  palette = paletteReducer(palette, { type: "move", direction, count });
}

export function query(text: "" | "a") {
  palette = paletteReducer(palette, { type: "query", query: text });
  size = 0;
}

export function selectionInRange() {
  return (
    palette.selectedIndex >= 0 &&
    (size === 0 ? palette.selectedIndex === 0 : palette.selectedIndex < size)
  );
}
