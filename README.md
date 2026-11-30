# rubiks-cube-solver-01 — layered two-phase solver

A Rubik's Cube solver for make.fun's `rubiks-cube-solver-01-run-20261129`
competition. It implements the Kociemba two-phase algorithm (the public
two-phase approach, as in cubejs) and beats make.fun's own two-phase 1.0.0
house baseline by searching harder, in three layers, around the first
solution.

## How it works

- `cube.mjs` — a cubie model of the 3x3 cube (corner/edge permutation and
  orientation, the 18 face turns, facelet parsing).
- `twophase.mjs` — the Kociemba two-phase search: phase 1 drives the cube
  into the subgroup G1 (edges oriented, corners oriented, slice edges in the
  middle layer), phase 2 finishes it inside G1. Pruning tables
  (twist/flip/slice and the phase-2 tables) guide both phases.
- `main.ts` — the entrypoint. For each cube it runs a layered policy with
  fixed node budgets (never the clock, so two runs are byte-identical):
  1. **Incumbent**: first solution of length ≤ 22 (the baseline's setting).
  2. **Best-20**: a full search for a solution of length ≤ 20 (20M nodes);
     kept only if shorter than the incumbent.
  3. **Inverse**: solve the inverse cube the same way, invert the solution,
     verify it by replaying it on the original cube, keep if shorter.
     Solving the inverse often finds shorter solutions than solving the
     cube directly, because the two-phase search is asymmetric.
  4. **Best-21**: if nothing improved yet, a search for length ≤ 21 (2M
     nodes).
  Every candidate is verified by replay before it is written; the
  incumbent is the fallback, so every cube always gets a valid solution.

## Measured results (kit scorer, practice set)

| | score | lengths |
|---|---|---|
| This entry | **686,184** | 16, 18, 18, 21, 19, 19, 20, 19, 20, 20 |
| House baseline (two-phase 1.0.0) | 564,967 | 21, 22, 22, 22, 22, 22, 22, 22, 22, 21 |

On a freshly drawn set (different seed, same generator) it scored
**730,088** vs the baseline's 582,473, so the improvement is not fitted
to the practice cubes. Runtime is ~20 s for 10 cubes (60 s wall), and two
runs produce byte-identical output.

## Run

```sh
MAKEFUN_INPUT_DIR=<input> MAKEFUN_OUTPUT_DIR=<output> node main.ts
```

Reads `<input>/<id>/cube.txt`, writes `<output>/<id>/solution.txt` for
each instance. Node 22, no dependencies, no network.
