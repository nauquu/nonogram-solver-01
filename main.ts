import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// =====================================================================
// Nonogram solver -- Shared-Cell Divide-and-Concur (Elser's RRR).
//
// Every cell carries two real-valued replicas: one owned by its row,
// one by its column. Each round, the row replica of every row is
// projected onto the closest clue-valid binary pattern (exact 1-D
// Viterbi DP), and the column replica of every column likewise. When
// the two projections agree on every cell, their common grid solves
// the puzzle. Otherwise both replicas step toward the other side's
// projection through the shared-cell average, with step beta.
//
// Fully deterministic: fixed LCG initialisation, fixed iteration
// budgets, no wall clock anywhere. Same input -> same output, always.
// =====================================================================

const BETA = 0.7;          // RRR step size
const ROUND_LIMIT = 2500;  // iterations per restart
const RESTART_LIMIT = 6;   // deterministic restarts with fresh LCG seeds

// ---------- exact closest-pattern projection for one line ----------
// Given real weights w[0..L) and block clues, returns the binary line
// maximising sum((w_i - 0.5) * x_i) over all clue-valid patterns,
// i.e. the valid pattern closest to w in least squares.
// Buffer sizes carry headroom past the practice dimensions (lines up
// to 96 cells, up to 48 blocks) so a larger final-set instance still
// fits the preallocated DP tables.
const MAXL = 96, MAXK = 48;
const _pref = new Float64Array(MAXL + 1);
const _dp = new Float64Array((MAXK + 1) * (MAXL + 1));
const _pick = new Uint8Array((MAXK + 1) * (MAXL + 1));

function projectLine(w, L, clue, out) {
  const K = clue.length;
  out.fill(0);
  if (K === 0) return;
  _pref[0] = 0;
  for (let i = 0; i < L; i++) _pref[i + 1] = _pref[i] + (w[i] - 0.5);
  const stride = L + 1, NEG = -1e18;
  for (let i = 0; i <= L; i++) _dp[i] = 0;
  for (let j = 1; j <= K; j++) {
    const len = clue[j - 1], row = j * stride, prev = (j - 1) * stride;
    _dp[row] = NEG;
    for (let i = 1; i <= L; i++) {
      // option A: cell i-1 stays empty
      let best = _dp[row + i - 1], took = 0;
      // option B: block j ends exactly at cell i-1
      const s = i - len;
      if (s >= 0) {
        const base = j === 1 ? 0 : (s >= 1 ? _dp[prev + s - 1] : NEG);
        if (base > NEG / 2) {
          const cand = base + (_pref[i] - _pref[s]);
          if (cand > best) { best = cand; took = 1; }
        }
      }
      _dp[row + i] = best; _pick[row + i] = took;
    }
  }
  for (let i = L, j = K; j > 0;) {
    if (_pick[j * stride + i]) {
      const len = clue[j - 1];
      for (let t = i - len; t < i; t++) out[t] = 1;
      i -= len + 1; j--;
    } else i--;
  }
}

// ---------- divide-and-concur solver ----------
function solveDnC(W, H, rowClues, colClues) {
  const N = W * H;
  const xRow = new Float64Array(N), xCol = new Float64Array(N);
  const pRow = new Uint8Array(N), pCol = new Uint8Array(N);
  const lineIn = new Float64Array(Math.max(W, H));
  const lineOut = new Uint8Array(Math.max(W, H));

  for (let restart = 0; restart < RESTART_LIMIT; restart++) {
    // deterministic LCG fill (Numerical Recipes constants)
    let seed = (123456789 + restart * 2654435761) >>> 0;
    for (let i = 0; i < N; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; xRow[i] = seed / 4294967296;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; xCol[i] = seed / 4294967296;
    }
    for (let it = 0; it < ROUND_LIMIT; it++) {
      // divide, rows: project the column-owned replica row-wise
      for (let r = 0; r < H; r++) {
        const off = r * W;
        for (let c = 0; c < W; c++) lineIn[c] = xCol[off + c];
        projectLine(lineIn, W, rowClues[r], lineOut);
        for (let c = 0; c < W; c++) pRow[off + c] = lineOut[c];
      }
      // divide, columns: project the row-owned replica column-wise
      let diff = 0;
      for (let c = 0; c < W; c++) {
        for (let r = 0; r < H; r++) lineIn[r] = xRow[r * W + c];
        projectLine(lineIn, H, colClues[c], lineOut);
        for (let r = 0; r < H; r++) {
          const idx = r * W + c;
          pCol[idx] = lineOut[r];
          if (pCol[idx] !== pRow[idx]) diff++;
        }
      }
      if (diff === 0) return pRow; // concur achieved: valid grid
      // concur step: move each replica through the shared-cell average
      for (let i = 0; i < N; i++) {
        const m = 0.5 * (xRow[i] + xCol[i]);
        xRow[i] += BETA * (pRow[i] - m);
        xCol[i] += BETA * (pCol[i] - m);
      }
    }
  }
  return pRow; // budget exhausted: best-effort grid (still well-formed)
}

// ---------- puzzle parsing (orientation auto-detect) ----------
function parsePuzzle(raw) {
  const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const dims = lines[0].split(/[\s,]+/).filter(Boolean).map(Number);
  const A = dims[0], B = dims[1];
  const clues = lines.slice(1).map(s => {
    const a = s.split(/[\s,]+/).filter(Boolean).map(Number);
    return (a.length === 1 && a[0] === 0) ? [] : a;
  });
  const fits = (cls, len) => cls.every(c => c.reduce((x, y) => x + y, 0) + Math.max(0, c.length - 1) <= len);
  const sum = cls => cls.reduce((t, c) => t + c.reduce((x, y) => x + y, 0), 0);
  // candidate 1: header is "W H" -> H row-clue lines, then W column lines
  const r1 = clues.slice(0, B), c1 = clues.slice(B);
  if (r1.length === B && c1.length === A && fits(r1, A) && fits(c1, B) && sum(r1) === sum(c1)) {
    return { W: A, H: B, rowClues: r1, colClues: c1 };
  }
  // candidate 2: header is "H W" -> A row-clue lines, then B column lines
  const r2 = clues.slice(0, A), c2 = clues.slice(A);
  if (r2.length === A && c2.length === B && fits(r2, B) && fits(c2, A) && sum(r2) === sum(c2)) {
    return { W: B, H: A, rowClues: r2, colClues: c2 };
  }
  return { W: A, H: B, rowClues: r1, colClues: c1 };
}

// ============================ CONTEST DRIVER ============================
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
  const pz = join(I, id, 'puzzle.txt');
  if (!existsSync(pz)) continue;
  const cfg = parsePuzzle(readFileSync(pz, 'utf8'));
  const grid = solveDnC(cfg.W, cfg.H, cfg.rowClues, cfg.colClues);
  const lines = [];
  for (let r = 0; r < cfg.H; r++) {
    let row = '';
    for (let c = 0; c < cfg.W; c++) row += grid[r * cfg.W + c] ? '#' : '.';
    lines.push(row);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), lines.join('\n') + '\n');
}
