import { nextHighlightScroll, type HighlightScroll } from "../lib/ui-state.ts";

let scroll: HighlightScroll = { phase: "idle" };
let correct = true;

// useHighlightScroll starts a scroll only for a new 'shown' reference.
export function render(key: "1:A:OE" | "2:A:OE" | "1:B:OE", found: boolean) {
  const previous = scroll;
  const alreadyShown = previous.phase === "shown" && previous.key === key;
  scroll = nextHighlightScroll(previous, key, found);
  const started = scroll.phase === "shown" && scroll !== previous;
  correct =
    scroll.phase !== "idle" &&
    scroll.key === key &&
    (scroll.phase === "shown") === (found || alreadyShown) &&
    started === (found && !alreadyShown);
}

export function clear() {
  scroll = nextHighlightScroll(scroll, null, false);
  correct = scroll.phase === "idle";
}

export function scrollOnceWhenPresent() {
  return correct;
}
