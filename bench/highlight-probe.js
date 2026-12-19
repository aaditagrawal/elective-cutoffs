// Run in the console of a fresh production page at 1040 × 760, before scrolling.
(async () => {
  const waitFor = async (find) => {
    const deadline = performance.now() + 5000;
    while (!find()) {
      if (performance.now() > deadline) throw new Error(`Timed out: ${find}`);
      await new Promise(requestAnimationFrame);
    }
    return find();
  };
  await document.fonts.ready;
  document.querySelector("button[aria-pressed]").click();
  document.dispatchEvent(new KeyboardEvent("keydown", { ctrlKey: true, key: "k" }));
  const input = await waitFor(() => document.querySelector('[role="dialog"] input'));
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(input, "AAE 4311");
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await waitFor(() => document.querySelectorAll('[role="dialog"] [data-index]').length === 1);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  const card = await waitFor(() => document.querySelector(".cutoff-electiveDashboard59"));
  if (card.id !== "elective-AAE 4311-OE") throw new Error(`Wrong target: ${card.id}`);
  await waitFor(() => !card.classList.contains("cutoff-electiveDashboard59"));
  await new Promise(requestAnimationFrame);
  const { top, bottom } = card.getBoundingClientRect();
  if (top < 0 || bottom > innerHeight) throw new Error(`Card outside viewport: ${top}..${bottom}`);
  return { top, bottom, height: innerHeight };
})();
