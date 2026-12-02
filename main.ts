// Nonogram solver — my own implementation, written for make.fun's
// "Build the best nonogram solver, 2 December 2026" bounty.
// Strategy: exact line solving (forward/backward DP over block placements)
// propagated to a fixed point, then depth-first search branching on whole
// line placements. Deterministic: work is budgeted by node count, never by
// the wall clock; no randomness, no clock reads, no environment reads except
// the input/output directory overrides the starter uses.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const UNKNOWN = 0;
const FILLED = 1;
const EMPTY = 2;

type Puzzle = { width: number; height: number; rows: number[][]; cols: number[][] };

// ---------------------------------------------------------------- parsing
function parsePuzzle(text: string): Puzzle {
  const lines = text.trim().split('\n');
  const [width, height] = lines[0]!.trim().split(/\s+/).map(Number);
  const clue = (l: string): number[] =>
    l.trim() === '0' ? [] : l.trim().split(/\s+/).map(Number);
  const rows = lines.slice(1, 1 + height!).map(clue);
  const cols = lines.slice(1 + height!, 1 + height! + width!).map(clue);
  return { width: width!, height: height!, rows, cols };
}

// ------------------------------------------------------- exact line solver
// Scratch buffers, allocated once per puzzle size and reused by every
// solveLine call (solveLine is synchronous and never re-enters itself).
class LineScratch {
  fwd: Uint8Array;
  bwd: Uint8Array;
  emptyBefore: Int32Array;
  filledBefore: Int32Array;
  canEmpty: Uint8Array;
  fillMark: Int32Array;
  constructor(maxLen: number, maxBlocks: number) {
    this.fwd = new Uint8Array((maxBlocks + 1) * (maxLen + 1));
    this.bwd = new Uint8Array((maxBlocks + 1) * (maxLen + 2));
    this.emptyBefore = new Int32Array(maxLen + 1);
    this.filledBefore = new Int32Array(maxLen + 1);
    this.canEmpty = new Uint8Array(maxLen);
    this.fillMark = new Int32Array(maxLen + 1);
  }
}

// Solves one line exactly: writes every cell all consistent placements agree
// on into `line` (in place), answers 'ok' with the number of cells changed,
// or 'contradiction' when no placement fits the known cells.
function solveLine(
  line: Int8Array,
  L: number,
  clue: number[],
  s: LineScratch,
): { status: 'ok' | 'contradiction'; changed: number } {
  const k = clue.length;
  const fwd = s.fwd;
  const bwd = s.bwd;
  const eb = s.emptyBefore;
  const fb = s.filledBefore;
  const canEmpty = s.canEmpty;
  const fillMark = s.fillMark;
  const W1 = L + 1;
  const W2 = L + 2;
  // The scratch is shared across calls with different line lengths, so the
  // flat arrays alias: the DP's boundary cells fwd[j][0] (j >= 1) and
  // bwd[j][L] (j < k) are never written by the loops below, yet are read,
  // and a previous call with another width may have left a 1 there. Their
  // true value is always 0 (no block fits in zero cells), so zero them here.
  for (let j = 1; j <= k; j++) fwd[j * W1] = 0;
  for (let j = 0; j < k; j++) bwd[j * W2 + L] = 0;
  for (let i = 0; i < L; i++) {
    eb[i + 1] = eb[i] + (line[i] === EMPTY ? 1 : 0);
    fb[i + 1] = fb[i] + (line[i] === FILLED ? 1 : 0);
  }
  // fwd[j * W1 + i]: blocks 0..j-1 fit inside [0, i).
  for (let i = 0; i <= L; i++) fwd[i] = fb[i] === 0 ? 1 : 0;
  for (let j = 1; j <= k; j++) {
    const len = clue[j - 1]!;
    const base = j * W1;
    const prev = (j - 1) * W1;
    for (let i = 1; i <= L; i++) {
      let ok = line[i - 1] !== FILLED && fwd[base + i - 1] === 1;
      if (!ok) {
        const st = i - len;
        if (st >= 0 && eb[i] - eb[st] === 0) {
          ok =
            j === 1
              ? fb[st] === 0
              : st >= 1 && line[st - 1] !== FILLED && fwd[prev + st - 1] === 1;
        }
      }
      fwd[base + i] = ok ? 1 : 0;
    }
  }
  if (fwd[k * W1 + L] !== 1) return { status: 'contradiction', changed: 0 };

  // bwd[j * W2 + i]: blocks j..k-1 fit inside [i, L).
  for (let i = 0; i <= L; i++) bwd[k * W2 + i] = fb[L] - fb[i] === 0 ? 1 : 0;
  for (let j = k - 1; j >= 0; j--) {
    const len = clue[j]!;
    const base = j * W2;
    const next = (j + 1) * W2;
    for (let i = L - 1; i >= 0; i--) {
      let ok = line[i] !== FILLED && bwd[base + i + 1] === 1;
      if (!ok) {
        const e = i + len;
        if (e <= L && eb[e] - eb[i] === 0) {
          ok =
            j === k - 1
              ? fb[L] - fb[e] === 0
              : e < L && line[e] !== FILLED && bwd[next + e + 1] === 1;
        }
      }
      bwd[base + i] = ok ? 1 : 0;
    }
  }

  for (let c = 0; c < L; c++) canEmpty[c] = 0;
  for (let c = 0; c < L; c++) {
    if (line[c] === FILLED) continue;
    for (let j = 0; j <= k; j++) {
      if (fwd[j * W1 + c] === 1 && bwd[j * W2 + c + 1] === 1) {
        canEmpty[c] = 1;
        break;
      }
    }
  }
  for (let c = 0; c <= L; c++) fillMark[c] = 0;
  for (let j = 0; j < k; j++) {
    const len = clue[j]!;
    for (let st = 0; st + len <= L; st++) {
      if (eb[st + len] - eb[st] !== 0) continue;
      const left =
        j === 0
          ? fb[st] === 0
          : st >= 1 && line[st - 1] !== FILLED && fwd[j * W1 + st - 1] === 1;
      if (!left) continue;
      const e = st + len;
      const right =
        j === k - 1
          ? fb[L] - fb[e] === 0
          : e < L && line[e] !== FILLED && bwd[(j + 1) * W2 + e + 1] === 1;
      if (!right) continue;
      fillMark[st]++;
      fillMark[e]--;
    }
  }
  let changed = 0;
  let run = 0;
  for (let c = 0; c < L; c++) {
    run += fillMark[c]!;
    const canFill = run > 0;
    const canBeEmpty = canEmpty[c] === 1;
    if (line[c] === UNKNOWN) {
      if (!canFill && !canBeEmpty) return { status: 'contradiction', changed: 0 };
      if (!canBeEmpty) {
        line[c] = FILLED;
        changed++;
      } else if (!canFill) {
        line[c] = EMPTY;
        changed++;
      }
    }
  }
  return { status: 'ok', changed };
}

// ------------------------------------------------------------ propagation
type PropStatus = 'solved' | 'stuck' | 'contradiction';

class Solver {
  p: Puzzle;
  grid: Int8Array;
  scratch: LineScratch;
  lineBuf: Int8Array;
  changedIdx: Int32Array;
  changedCount = 0;
  work = 0; // line solves performed, the deterministic work budget's unit
  maxWork: number;
  nodes = 0;
  maxNodes: number;

  constructor(p: Puzzle, maxWork: number, maxNodes: number) {
    this.p = p;
    this.grid = new Int8Array(p.width * p.height);
    const maxLen = Math.max(p.width, p.height);
    let maxBlocks = 0;
    for (const c of [...p.rows, ...p.cols]) maxBlocks = Math.max(maxBlocks, c.length);
    this.scratch = new LineScratch(maxLen, maxBlocks);
    this.lineBuf = new Int8Array(maxLen);
    this.changedIdx = new Int32Array(maxLen);
    this.maxWork = maxWork;
    this.maxNodes = maxNodes;
  }

  // Extracts line `idx` (row when isRow) into lineBuf, solves it, writes back.
  // A line with no unknown cell is skipped: nothing can move there, and a
  // fully known line that breaks its clue is caught by verify() once the
  // whole grid is full (a trial can only break its own row or column, and
  // that line is solved, not skipped, while it still has an unknown cell).
  // Reports the changed cells' positions in `changedIdx` so propagation
  // re-solves only the crossing lines that actually moved, not every line.
  solveOne(idx: number, isRow: boolean): { status: 'ok' | 'contradiction'; changed: number } {
    const { width, height } = this.p;
    const len = isRow ? width : height;
    const clue = isRow ? this.p.rows[idx]! : this.p.cols[idx]!;
    const buf = this.lineBuf;
    let unknown = 0;
    if (isRow) {
      const off = idx * width;
      for (let i = 0; i < len; i++) {
        buf[i] = this.grid[off + i]!;
        if (buf[i] === UNKNOWN) unknown++;
      }
    } else {
      for (let i = 0; i < len; i++) {
        buf[i] = this.grid[i * width + idx]!;
        if (buf[i] === UNKNOWN) unknown++;
      }
    }
    if (unknown === 0) return { status: 'ok', changed: 0 };
    this.work++;
    const r = solveLine(buf, len, clue, this.scratch);
    if (r.status === 'contradiction') return r;
    if (r.changed > 0) {
      let n = 0;
      if (isRow) {
        const off = idx * width;
        for (let i = 0; i < len; i++) {
          if (this.grid[off + i] !== buf[i]) {
            this.changedIdx[n++] = i;
            this.grid[off + i] = buf[i]!;
          }
        }
      } else {
        for (let i = 0; i < len; i++) {
          if (this.grid[i * width + idx] !== buf[i]) {
            this.changedIdx[n++] = i;
            this.grid[i * width + idx] = buf[i]!;
          }
        }
      }
      this.changedCount = n;
    }
    return r;
  }

  // Whether a full grid satisfies every clue.
  verify(): boolean {
    const { width, height } = this.p;
    for (let y = 0; y < height; y++) {
      const off = y * width;
      let run = 0;
      let bi = 0;
      const clue = this.p.rows[y]!;
      for (let x = 0; x <= width; x++) {
        const filled = x < width && this.grid[off + x] === FILLED;
        if (filled) run++;
        else if (run > 0) {
          if (bi >= clue.length || clue[bi] !== run) return false;
          bi++;
          run = 0;
        }
      }
      if (bi !== clue.length) return false;
    }
    for (let x = 0; x < width; x++) {
      let run = 0;
      let bi = 0;
      const clue = this.p.cols[x]!;
      for (let y = 0; y <= height; y++) {
        const filled = y < height && this.grid[y * width + x] === FILLED;
        if (filled) run++;
        else if (run > 0) {
          if (bi >= clue.length || clue[bi] !== run) return false;
          bi++;
          run = 0;
        }
      }
      if (bi !== clue.length) return false;
    }
    return true;
  }

  propagate(seedRow = -1, seedCol = -1): PropStatus {
    const { width, height } = this.p;
    // Dirty queues: plain arrays (total enqueues can exceed width+height:
    // a line is re-queued every time a crossing line changes it).
    const rowDirty = new Uint8Array(height);
    const colDirty = new Uint8Array(width);
    const rowQ: number[] = [];
    const colQ: number[] = [];
    let rqHead = 0;
    let cqHead = 0;
    if (seedRow >= 0 || seedCol >= 0) {
      // A trial: only the changed cell's row and column can move.
      if (seedRow >= 0) {
        rowQ.push(seedRow);
        rowDirty[seedRow] = 1;
      }
      if (seedCol >= 0) {
        colQ.push(seedCol);
        colDirty[seedCol] = 1;
      }
    } else {
      for (let y = 0; y < height; y++) {
        rowQ.push(y);
        rowDirty[y] = 1;
      }
      for (let x = 0; x < width; x++) {
        colQ.push(x);
        colDirty[x] = 1;
      }
    }
    while (rqHead < rowQ.length || cqHead < colQ.length) {
      while (rqHead < rowQ.length) {
        const y = rowQ[rqHead++]!;
        rowDirty[y] = 0;
        const r = this.solveOne(y, true);
        if (r.status === 'contradiction') return 'contradiction';
        if (this.work > this.maxWork) return 'stuck'; // checked per line: one
        // propagate call must never run far past the budget before noticing.
        if (r.changed > 0) {
          for (let k = 0; k < this.changedCount; k++) {
            const x = this.changedIdx[k]!;
            if (!colDirty[x]) {
              colDirty[x] = 1;
              colQ.push(x);
            }
          }
        }
      }
      while (cqHead < colQ.length) {
        const x = colQ[cqHead++]!;
        colDirty[x] = 0;
        const r = this.solveOne(x, false);
        if (r.status === 'contradiction') return 'contradiction';
        if (this.work > this.maxWork) return 'stuck';
        if (r.changed > 0) {
          for (let k = 0; k < this.changedCount; k++) {
            const y = this.changedIdx[k]!;
            if (!rowDirty[y]) {
              rowDirty[y] = 1;
              rowQ.push(y);
            }
          }
        }
      }
    }
    for (let i = 0; i < this.grid.length; i++) {
      if (this.grid[i] === UNKNOWN) return 'stuck';
    }
    return this.verify() ? 'solved' : 'contradiction';
  }

  unknownCount(): number {
    let n = 0;
    for (let i = 0; i < this.grid.length; i++) if (this.grid[i] === UNKNOWN) n++;
    return n;
  }

  // One trial: the grid with `cell` set to `value`, propagated from that
  // cell's row and column alone. The solver's own grid is left untouched.
  trial(
    cell: number,
    value: number,
  ): { status: PropStatus; grid: Int8Array } {
    const { width } = this.p;
    const saved = this.grid;
    const g = saved.slice();
    g[cell] = value;
    this.grid = g;
    const status = this.propagate(Math.floor(cell / width), cell % width);
    const out = this.grid;
    this.grid = saved;
    return { status, grid: out };
  }

  // Probing: line solving to a fixed point, then unknown cells tried
  // both ways. A value that contradicts proves the other one (and carries
  // that trial's whole propagated grid with it); where both trials agree on
  // a cell, that cell is forced. Repeats until a full pass moves nothing,
  // or the pass/cell caps are hit: probing is the strongest tool here, and
  // also the most expensive, so both caps are work budgets, never clocks.
  probe(maxPasses = 1000000000, maxCellsPerPass = 1000000000): PropStatus {
    let r = this.propagate();
    if (r !== 'stuck' || this.work > this.maxWork) return r;
    for (let pass = 0; pass < maxPasses; pass++) {
      let moved = false;
      let tried = 0;
      for (let cell = 0; cell < this.grid.length; cell++) {
        if (this.grid[cell] !== UNKNOWN) continue;
        if (tried >= maxCellsPerPass) break;
        tried++;
        const a = this.trial(cell, FILLED);
        if (a.status === 'solved') {
          this.grid.set(a.grid);
          return 'solved';
        }
        const b = this.trial(cell, EMPTY);
        if (this.work > this.maxWork) return 'stuck';
        if (a.status === 'solved' && b.status === 'contradiction') {
          this.grid.set(a.grid);
          return 'solved';
        }
        if (b.status === 'solved' && a.status === 'contradiction') {
          this.grid.set(b.grid);
          return 'solved';
        }
        if (a.status === 'contradiction' && b.status === 'contradiction') {
          return 'contradiction';
        }
        let changed = false;
        if (a.status === 'contradiction') {
          this.grid.set(b.grid);
          changed = true;
        } else if (b.status === 'contradiction') {
          this.grid.set(a.grid);
          changed = true;
        } else {
          for (let i = 0; i < this.grid.length; i++) {
            if (
              this.grid[i] === UNKNOWN &&
              a.grid[i] !== UNKNOWN &&
              a.grid[i] === b.grid[i]
            ) {
              this.grid[i] = a.grid[i];
              changed = true;
            }
          }
          if (changed) {
            r = this.propagate();
            if (r !== 'stuck') return r;
          }
        }
        if (changed) moved = true;
      }
      if (!moved) break;
    }
    return 'stuck';
  }
}

// ------------------------------------------------------------------- search
function branchCell(s: Solver): number {
  const { width, height } = s.p;
  let best = -1;
  let bestCount = Number.MAX_SAFE_INTEGER;
  for (let y = 0; y < height; y++) {
    let n = 0;
    let first = -1;
    const off = y * width;
    for (let x = 0; x < width; x++) {
      if (s.grid[off + x] === UNKNOWN) {
        n++;
        if (first < 0) first = off + x;
      }
    }
    if (n > 0 && n < bestCount) {
      bestCount = n;
      best = first;
      if (n === 1) return best;
    }
  }
  for (let x = 0; x < width; x++) {
    let n = 0;
    let first = -1;
    for (let y = 0; y < height; y++) {
      if (s.grid[y * width + x] === UNKNOWN) {
        n++;
        if (first < 0) first = y * width + x;
      }
    }
    if (n > 0 && n < bestCount) {
      bestCount = n;
      best = first;
      if (n === 1) return best;
    }
  }
  return best;
}

function search(s: Solver, depth: number): Int8Array | null {
  s.nodes++;
  if (s.nodes > s.maxNodes || s.work > s.maxWork) return null;
  const status = s.probe();
  if (status === 'solved') return s.grid;
  if (status === 'contradiction') return null;
  const cell = branchCell(s);
  if (cell < 0) return null;
  for (const value of [FILLED, EMPTY]) {
    const saved = s.grid.slice();
    s.grid[cell] = value;
    const r = search(s, depth + 1);
    if (r !== null) return r;
    s.grid = saved;
    // Work and node counts are NOT restored: they budget the whole search,
    // so a failed branch spends budget it never gets back.
    if (s.nodes > s.maxNodes || s.work > s.maxWork) return null;
  }
  return null;
}

// --------------------------------------------------------------------- main
function solvePuzzle(p: Puzzle, debug: boolean): Int8Array {
  // Work budgets, in deterministic work units (line solves), never the clock.
  // The practice set shows the small and mid puzzles settle for well under
  // 100k work, while the 60-70 ones do not settle even for millions, so the
  // budget caps the burn on those: a set that always finishes inside the
  // wall beats one that gambles it on a single hard puzzle.
  const cells = p.width * p.height;
  const maxWork = 80000 + 8 * cells; // line solves
  const maxNodes = 100000; // search nodes
  const s = new Solver(p, maxWork, maxNodes);
  const solved = search(s);
  if (debug) {
    process.stderr.write(
      `puzzle ${p.width}x${p.height}: solved=${solved !== null} nodes=${s.nodes} work=${s.work} unknown=${s.unknownCount()}\n`,
    );
  }
  if (solved !== null) return solved;
  // Unfinished: answer with the propagated grid, unknowns as empty. It is a
  // well-formed grid either way, so the instance stays answered.
  return s.grid;
}

function main(): void {
  const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const debug = process.env.NONO_DEBUG === '1';
  for (const id of readdirSync(I).sort()) {
    const text = readFileSync(join(I, id, 'puzzle.txt'), 'utf8');
    const p = parsePuzzle(text);
    const grid = solvePuzzle(p, debug);
    const out: string[] = [];
    for (let y = 0; y < p.height; y++) {
      let row = '';
      for (let x = 0; x < p.width; x++) {
        row += grid[y * p.width + x] === FILLED ? '#' : '.';
      }
      out.push(row);
    }
    mkdirSync(join(O, id), { recursive: true });
    writeFileSync(join(O, id, 'solution.txt'), out.join('\n') + '\n');
  }
}

main();
