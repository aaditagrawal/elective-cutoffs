# Nine bounded checks pass after five fixes

TLA-ts reported 161 counterexamples across five invariants. Several paths reach the same defect. The checker now exhausts the same nine models with no violations. A separate browser probe found a scroll error that the state model could not see.

## Replay both revisions locally

Run from the PR checkout with Bash, Bun (tested on 1.4.4), Node (26.15.1) and npm. The runner pins `tla@0.0.22`. The first PR commit adds the checks and extracts the original calibration calculation unchanged. It also updates Oxlint and its plugin API together because 1.90 aborted in its allocator on the 4 GB Linux test host.

```sh
git worktree add --detach ../cutoffs-before bf5ee4c2d226a03f5a9d187950fd88c2c097467e
(
  cd ../cutoffs-before || exit 1
  bun install --frozen-lockfile || exit 1
  bun run bench:models -continue  # exit 12; keep going to collect every trace
  bun test bench/regressions.test.ts  # five failures
  bun run bench/verify.ts  # search mismatches
)
bun install --frozen-lockfile
bun run bench:models -continue  # exit 0
bun run bench:verify  # five tests and 118,459 differential scenarios
```

`-continue` reports violations for more than one reachable state. Omit it for just the first witness per failing model. The runner invokes `npx --yes tla@0.0.22 <model> -noTE` for each file, prints its exit code and returns nonzero if any failed. The two query models use a local Bun build of `lib/electives.ts` so Node can resolve the dashboard's JSON aliases. The encoder model consumes fresh observations from a temporary copy of the two public aggregate files. No private workbooks are inputs.

## The counterexamples map to these calls

Line numbers below refer to `bf5ee4c`. The checker's `ProgramCode` positions are generated code. Match the action name to its exported function in `bench/<model>.tla.ts`.

| Traces in this run           | Action and failing behavior                                                                                                                                                                                 | Source and fix                                                                                                                                                                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–42, `selectionInRange`     | 1. Start at index 0. 2. `move("next",2)` selects 1. 3. `move("next",3)` selects 2. 4. `move("previous",1)` returns 1, outside the only row.                                                                 | `palette:8` → `lib/ui-state.ts:255–270`. Clamp both directions to the current last index. This exercises the exported reducer with changing counts. The current overlay resets selection on query changes.                                                      |
| 43–142, `boundedCalibration` | 1. Start at one iteration. 2. `measure(0)` schedules 5,000. 3. Another `measure(0)` schedules 25,000,000 before checking the cap. Repeated doubling also ran past equality.                                 | `calibration:7` → `bench/calibration.ts:3–4`, originally `bench/render.ts:28–30`. Clamp the next batch to 4,194,304 and stop at equality. The main benchmark now shares this calculation.                                                                       |
| 143–147, `staticCallsOnly`   | 1. Resolve a global receiver. 2. Call `get` or `apply` on Reflect, `mock` or `doMock` on vi, or `unstable_mockModule` on jest using a computed template with no substitutions. Each call went unreported.   | `lint:6` → `bench/lint-call.mjs:6` → `tools/oxlint/anti-slop/shared/reflect-method.ts:29–34` or `rules/no-module-mocking.ts:51–65`. Read the cooked constant key. The real Oxlint CLI checks all five cases and negative controls in `bench/fixtures/calls.js`. |
| 148–149, `accurateFiles`     | 1. Run the encoder. 2. Compare the raw/gzip report with file bytes. `inspect(0)` gave 9,146/3,485 instead of 9,147/3,488. `inspect(1)` gave 16,630/5,331 instead of 16,631/5,334.                           | `encoding:10` → `bench/encoder.ts:16–34` → `scripts/encode-data.ts:105–114`. Write and measure the same newline-terminated buffer. Gzip sizes depend on the runtime. The files themselves were correct.                                                         |
| 150–161, `samePrefix`        | 1. Select either semester. 2. `search("sixth","a",1)` requests half a row (the action uses half-units). The integer match count never equals 0.5. It returned 114 rows instead of zero, or 223 for seventh. | `search:6` → `lib/electives.ts:791–854` vs `bench/reference-impl.ts:177–188`. Truncate positive fractions before searching. Preserve empty results for nonpositive limits. The differential suite also tests NaN. The dashboard passes 8.                       |

## Search bounds and results

Each cell gives **generated / distinct / depth**. Every queue drained, including on the failing runs. A single distinct lint state after the fix means all 50 action combinations now have the same successful outcome.

| Model and property                                 | Before          | After          | Inputs and assumptions                                                                                                 |
| -------------------------------------------------- | --------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Browse: semester ownership, resets and server list | 3933 / 364 / 8  | 3933 / 364 / 8 | One calendar proposal, two semesters, empty or `abc`, OE or OE III, CSE, clear and all three sort fields               |
| Command: open, close, toggle, retarget and dismiss | 64 / 13 / 7     | 64 / 13 / 7    | Sixth semester, one card, at most two successive selections before clearing                                            |
| Palette: selection in range                        | 2501 / 125 / 10 | 1661 / 83 / 9  | Both directions, counts 0–8, empty or `a`; zero represents the reset position on query edit                            |
| Highlight: start once per present target           | 50 / 7 / 2      | 50 / 7 / 2     | Three keys, presence boolean, clear; one instance of the scroll state machine                                          |
| Calibration: bounded growth and stop               | 643 / 214 / 25  | 343 / 114 / 23 | 50 ms target, elapsed 0, 1, 25, 49, 50 or 60 ms; no timing prediction                                                  |
| Lint: only static global calls                     | 301 / 6 / 2     | 51 / 1 / 1     | Five methods × dot, quoted, template, dynamic or unrelated × global or shadowed. Real visitors, modeled AST and scope  |
| Encoding: identical files and accurate reports     | 7 / 3 / 2       | 7 / 3 / 2      | Both outputs of a real Bun run; file I/O outside the model                                                             |
| Filter: ordered identity vs frozen reference       | 45 / 33 / 3     | 45 / 33 / 3    | Each semester: prime `a` or `4` ascending, then empty, `a`, `ae`, `4` or `4` + NUL descending, all or CSE, cutoff sort |
| Search: ordered prefix vs frozen reference         | 1851 / 37 / 4   | 1251 / 25 / 3  | Both immutable datasets, queries empty, `a`, `Ma`, NUL, `zzz`; limits 0, 0.5, 1, 1.5 and 8                             |

## A scroll request can still land offscreen

On a fresh production page at 1040 × 760 in Chromium, run [the highlight probe](../bench/highlight-probe.js) in the console. It selects sixth semester, opens the command palette, enters `AAE 4311` and presses Enter. After the ring cleared, the card spanned y = −237 to 43 because offscreen placeholder heights changed during scrolling. Measuring the grid while highlighted moved the same card to y = 240–520. This is a browser regression check, outside the TLA-ts result.

The models check safety over the stated inputs. They do not prove progress, arbitrary inputs, React scheduling, layout or timers, concurrent I/O, benchmark accuracy, other lint rules, third-party code or the rest of the TypeScript project. The reference comparisons assume the frozen implementation is correct.
