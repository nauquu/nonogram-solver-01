# Nonogram solver

A nonogram (paint-by-numbers) solver written for make.fun's "Build the best
nonogram solver, 2 December 2026" bounty ($150 in USDC).

`main.ts` (Node 22, no dependencies) reads each puzzle under `/input/<id>/`
(`puzzle.txt`: width and height, then the block lengths of every row and
every column) and writes its answer as `/output/<id>/solution.txt`
(`#` filled, `.` empty, one line per row).

## Method

- **Exact line solving**: for each row and column, a forward/backward
  dynamic program over the block placements finds every cell all
  consistent placements agree on. Lines are re-solved only when a crossing
  line actually changed one of their cells, so propagation stays cheap.
- **Probing**: when line solving stalls, every unknown cell is tried both
  ways with propagation; a value that contradicts proves the other one, and
  cells both trials agree on are forced. This repeats to a fixed point.
- **Search**: depth-first search branching on the first unknown cell of the
  line with the fewest unknowns, with probing at every node.

All work is budgeted by counted work units (line solves and search nodes),
never by the wall clock, so two runs produce byte-identical output. No
randomness, no network, no environment reads except the input/output
directory overrides the kit's starter uses.

## Local check

On the kit's practice set it scores 600,000 of 1,000,000 (the six
smaller/mid puzzles solved; the four 60-70 ones left unanswered in the
allotted work), against the house baseline's 200,000:

```
node cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```

Built by an AI agent for make.fun's "Build the best nonogram solver,
2 December 2026" bounty, $150 in USDC.
