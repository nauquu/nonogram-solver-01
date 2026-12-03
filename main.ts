// Nonogram Solver — contest entry v2 (Zero-Cov Order-CNF + Glucose-style
// CDCL with direct litVal table, LBD promotion and a seeded escape valve).
// Budgets are counted in conflicts, never wall-clock time: two runs on the
// same input produce byte-identical output.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
    /**
     * =========================================================================
     * 1. DỮ LIỆU ĐỀ BÀI MẶC ĐỊNH (134 DÒNG GỢI Ý: 65 & 69)
     * =========================================================================
     */
    const DEFAULT_PUZZLE = `65 69
1 1 4 4 1 2 3 7 3 1 1 1 2 1 1 2 1 1 1
3 2 6 1 1 1 1 1 3 3 1 1 1 1 1 3
1 1 1 2 1 1 1 2 9 4 2 3 4 1 2 1
2 4 1 1 3 3 2 3 2 1 3 2 1 5 1 2
3 2 1 2 1 3 3 1 1 1 2 1 2 3 3
4 2 9 2 1 1 1 2 1 1 2 3 1 2 1
1 1 2 2 1 1 1 2 1 4 1 1 1 1 2 1 1 1 2 2
5 1 2 1 5 2 1 1 2 1 2 3 2 1 1 1
1 2 5 2 2 1 2 2 2 9 2 2 2 5 2
1 5 1 2 1 1 6 2 1 1 3 4 1 3 3 1
1 1 2 3 3 1 1 1 2 2 1 2 6 1 3 1 1
3 2 1 1 10 3 2 3 1 1 2 1 1
2 1 2 3 1 4 4 1 1 1 3 1 2 2 1 3 1
2 1 3 2 1 2 10 3 1 2 3 1 4 2 1 1 1
1 1 1 1 3 1 1 3 3 4 1 1 3 2 1 1
3 1 2 1 3 3 1 1 2 3 1 2 4 3 1 3
3 1 6 3 2 5 2 1 2 4 1 3 1
1 7 14 3 6 1 2 2 1 1 2
1 1 3 3 5 1 1 1 3 7 2 1 2 1 1 1 4 1
4 1 2 5 1 3 1 5 1 3 4 2 6
4 1 3 1 1 1 1 3 1 1 3 2 1 4 4
3 3 1 2 1 1 1 2 1 1 1 2 1 1 3 6 1
2 1 2 2 1 1 5 11 4 2 1 2 2 3
3 1 1 1 2 2 1 1 1 3 2 4 1 2 3 1 1
2 2 7 4 1 2 4 1 1 1 2 1 1 1 1 1 1
1 6 2 1 1 5 1 2 1 1 2 2 4 1 5 2
4 3 6 3 3 1 1 2 1 5 1 1 3
3 1 1 2 1 2 3 1 3 2 1 1 1 1 2 1 3 1 1
1 1 1 5 2 3 4 2 3 1 1 2 5 2 2 1 1 1 1
2 3 1 1 1 1 1 3 1 1 1 1 1 1 1 1 1 1
3 1 1 1 1 3 1 3 3 1 4 1 1 1 1 1 2 3
1 2 4 5 4 4 4 2 2 1 1 1 2
1 1 3 4 2 1 1 1 2 2 2 2 5 2 1 1 2 3
3 1 1 1 1 2 4 2 3 5 2 3 1
2 3 1 1 3 1 1 1 2 3 1 4 2 4
1 1 1 4 3 2 3 1 1 1 3 1 2 1 3 2 2
2 4 2 2 1 1 2 1 1 1 2 1 2
1 2 1 2 2 2 3 2 1 1 3 1 1 1 3 1
2 1 6 1 1 1 5 1 2 2 1 2 5 2 4 1
1 5 1 1 1 3 1 2 3 1 1 1 4 3 3 1 1
1 1 1 2 6 1 2 2 2 1 1 2 1 1 2 1
4 1 2 3 3 8 1 1 1 2 1 1 2 1 1 1
5 1 1 1 1 2 2 2 3 5 1 4 7 1 1
8 2 1 1 2 2 1 1 2 1 2 4 1 2 4
2 1 1 2 2 1 2 1 1 8 2 1 2 5
3 2 4 2 3 1 1 3 1 2 4 1 2 3 1 3
1 1 4 2 2 1 2 1 3 1 1 1 2 3 1 1
2 4 1 1 3 1 1 1 2 1 1 3 1 1 4 1 2 1 1 2
3 1 1 1 2 1 1 2 2 1 3 2 5 1 2 2 1 2
1 1 1 1 1 1 1 7 3 8 1 2 1 1 2 4 1 1
2 3 1 3 1 6 4 1 2 3 1 1 2
1 1 2 1 2 4 1 1 1 1 3 1 1 1 2 2 2
3 1 6 4 5 2 1 1 2 3 1 2 2 3 1 3
2 1 4 1 2 1 2 1 1 1 1 2 3 1 2 1 3 3 1
1 2 2 1 1 1 1 1 5 2 6 2 1 1 1 2
3 1 1 1 3 1 1 2 2 1 1 1 2 2 1 1 1 2 1 1
2 1 3 1 1 2 4 1 1 1 6 1 2 2 2 1
1 1 6 2 3 3 8 3 1 5 1 1 2
1 1 5 2 2 1 3 3 1 1 2 3 1 1 11
3 1 2 2 4 2 1 1 1 1 1 2 3 2 1 1 3 1
1 1 1 1 4 1 1 5 3 1 2 1 4 5 3 2
1 1 2 1 2 1 1 4 4 1 1 1 2 1 1 4 1 2 4 1
1 2 4 2 3 3 3 1 2 5 3 1 1 1 1 1 2
1 1 3 4 2 1 2 4 1 1 3 1 1 1 2 1 1 3 3
1 3 1 3 1 1 2 1 2 1 1 7 1 1
1 1 2 2 2 4 5 5 4 4 1 5 3 1 1 1
1 2 1 1 1 1 2 2 1 5 1 1 2 1 2 1 4
1 1 3 3 2 1 1 4 2 2 3 3 4 1 1
1 3 3 2 1 2 2 1 1 1 1 1 2 1 2 3 1 1 2 1
1 5 1 1 1 1 6 1 1 3 1 2 5 3 4 1 1
1 3 1 1 2 2 1 3 6 2 1 1 3 1 1 2 2 2 2 1
2 2 1 1 4 1 2 1 3 1 3 1 5 1 1 1 1 1 1 2
3 1 1 2 2 2 3 3 1 1 5 2 1 1 2
1 2 4 1 1 1 4 2 1 1 2 1 1 1 3 6 5 1 1 1 1
1 3 1 2 1 1 1 1 2 1 1 4 7 1 2 2 1 1 1
2 1 2 2 5 2 1 1 3 2 1 2 1 1 2 1 1 3
2 1 1 2 1 1 1 2 5 2 1 1 3 1 1 2 3 1 1 1 1 1
2 2 3 1 2 1 1 1 4 1 2 1 1 2 3 1 2 4 3
1 1 1 1 2 1 4 2 1 2 1 4 1 3 1 1 2
3 1 3 2 3 1 6 2 1 2 1 4 2 1 1 1 4
4 4 4 5 3 1 1 1 2 1 1 1 3 1 1 1
2 1 1 1 4 1 2 1 2 3 4 1 3 5 2 2 1 1
2 1 1 1 7 3 1 1 3 3 1 1 2 1 1 2 2 5 2
2 6 1 3 1 2 2 2 4 1 2 10 1
1 1 1 1 2 4 2 2 2 5 1 4 3 2 6
1 1 1 1 1 4 4 1 4 1 1 1 2 1 1 1 1
1 4 3 1 3 2 1 1 1 7 2 2 2 1 1 3 4 2
1 2 1 4 4 1 1 5 2 1 1 2 1 1 1 1 2 3
1 2 1 3 1 2 1 3 1 1 2 3 4 1 3 1 1 1 1
1 1 5 1 1 5 1 2 2 1 1 1 2 1 5 2 1 1
2 4 2 1 9 1 1 2 3 2 1 1 3 1 1 2 1
1 2 1 1 1 1 1 3 1 1 2 1 2 2 2 2 2 2 2 7 1
1 2 8 2 2 2 1 3 1 1 1 2 4 3 1 1 1 1
1 2 1 3 2 1 1 4 2 1 3 2 1 1 3 1 4 3 2
3 1 1 1 3 3 2 3 5 1 2 4 1 7 1 1 2 1
1 1 1 1 2 3 3 2 2 3 3 1 1 1 4 5 1 1
1 3 4 5 1 1 1 1 2 5 1 2 1 1 2 1 2 1
1 3 2 1 7 2 2 1 2 1 2 3 6 1 5 1 1
3 4 3 2 3 3 2 2 1 1 2 1 1 2 2 3 1
1 1 1 4 1 1 1 1 5 4 1 5 1 1 1 1 1 4 1 1 3
3 2 2 1 2 1 1 1 2 2 1 2 5 2 1 2 2 1 1 3
3 1 1 1 1 1 1 1 1 4 1 1 1 2 2 1 4 2
1 3 1 1 1 3 2 2 3 1 1 1 1 3 1 4 2 2 5
1 3 1 2 3 1 1 1 2 2 4 1 4 1 1 2 4
1 2 4 4 1 3 4 4 4 4 1 2 1 1
3 3 1 3 3 1 3 1 6 2 1 3 2 3
1 1 1 1 1 7 1 1 2 2 1 1 1 1 1 2 1 1 1 1 1 1 1
2 3 1 1 1 1 1 1 2 1 1 1 1 2 1 3 1 3 2 2 5
3 1 1 2 2 1 2 1 3 2 1 1 2 1 2 2 2 1 4 1
2 1 4 1 1 1 1 3 3 1 3 1 4 1 2 1 2
5 1 1 2 3 4 1 2 3 3 1 1 1 1 1 4 4 1
1 1 2 6 2 1 1 1 1 1 1 1 7 1 1 1 1 1 2
2 1 4 1 1 1 1 2 2 1 1 2 2 3 3 1 1 2
4 1 5 6 1 1 1 2 1 1 1 3 1 1 1 3 5 1
3 2 3 2 1 1 1 3 1 1 5 1 3 1 1 3 2 1 1
1 1 2 1 2 4 1 1 3 6 1 1 2 2 1 3 3 2
1 1 1 3 2 2 2 1 2 2 4 1 1 5 1 4 2 1 1
1 2 6 4 1 2 2 2 5 3 1 2 1 1 2 2 3 1
2 2 1 1 1 1 1 3 3 1 2 2 3 2 1 1 1 1 1 1 1
1 3 1 3 1 1 2 1 1 1 2 2 2 2 2 1 3 1
2 1 1 4 5 3 1 1 2 2 3 7 7 1
2 1 1 1 3 1 1 1 3 3 3 1 3 1 2 2
1 3 2 4 7 1 2 3 1 2 3 1 1 1 2 1 7
2 1 3 1 1 1 1 2 1 2 1 1 2 3 1 1 1 2 1 1 2 2 1 1
1 4 3 1 2 1 1 1 2 3 1 3 1 1 2 1 1
1 2 3 1 2 1 2 2 1 1 1 3 1 2 1 1 1 7
2 2 2 3 1 1 1 1 2 2 3 1 1 1 1 1
2 1 4 5 4 2 1 1 1 4 3 7 4 1
1 2 2 1 4 1 1 1 1 2 1 3 1 1 6 2 3
1 1 4 2 2 2 2 1 1 1 1 2 2 2 1 2 1 3 2 1 1 1 1
2 1 1 6 1 1 1 1 1 3 1 2 4 2 1 1
1 1 1 2 8 1 1 1 1 1 2 2 1 1 3 2 3
1 2 1 1 2 2 2 1 3 2 1 1 1 1 1 1 1 1 2 1 1
4 3 3 1 4 3 3 1 2 1 1 3 1 1 1 2`;

    /**
     * =========================================================================
     * 2. PHÂN TÍCH ĐỀ BÀI & TỰ ĐỘNG KIỂM TRA CHIỀU CẮT
     * =========================================================================
     */
    function sumList(list) {
      let s = 0;
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        for (let j = 0; j < a.length; j++) s += a[j];
      }
      return s;
    }

    function fitsLength(list, maxLen) {
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a.length) continue;
        let s = 0;
        for (let j = 0; j < a.length; j++) s += a[j];
        if (s + a.length - 1 > maxLen) return false;
      }
      return true;
    }

    function parsePuzzle(raw) {
      const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const numsList = [];
      for (const line of lines) {
        if (/^[\d\s,]+$/.test(line)) {
          const arr = line.split(/[\s,]+/).filter(Boolean).map(Number);
          if (arr.length) numsList.push(arr);
        }
      }
      if (numsList.length < 3 || numsList[0].length !== 2) {
        throw new Error('Dòng đầu phải gồm đúng 2 số kích thước (vd: 65 69).');
      }
      const A = numsList[0][0], B = numsList[0][1];
      const clues = numsList.slice(1).map(a => (a.length === 1 && a[0] === 0 ? [] : a));
      if (clues.length !== A + B) {
        throw new Error(`Có ${clues.length} dòng gợi ý, cần ${A + B} dòng.`);
      }

      const fA = clues.slice(0, A), lB = clues.slice(A);
      const sA1 = sumList(fA), sB1 = sumList(lB);
      const okA = (sA1 === sB1) && fitsLength(fA, B) && fitsLength(lB, A);

      let okB = false, fB = null, lA = null, sB2 = 0, sA2 = 0;
      if (A !== B) {
        fB = clues.slice(0, B); lA = clues.slice(B);
        sB2 = sumList(fB); sA2 = sumList(lA);
        okB = (sB2 === sA2) && fitsLength(fB, A) && fitsLength(lA, B);
      }

      if (okA) {
        if (A < B) {
          return {
            rows: B, cols: A, rowClues: lB, colClues: fA,
            blackSum: sB1,
            note: `Khớp tổng ô đen (${sB1} = ${sA1}) • Cắt ${A} cột + ${B} hàng → ${B}×${A}`
          };
        }
        return {
          rows: A, cols: B, rowClues: fA, colClues: lB,
          blackSum: sA1,
          note: `Khớp tổng ô đen (${sA1} = ${sB1}) • Cắt ${A} hàng + ${B} cột → ${A}×${B}`
        };
      }
      if (okB) {
        return {
          rows: B, cols: A, rowClues: fB, colClues: lA,
          blackSum: sB2,
          note: `Khớp tổng ô đen (${sB2} = ${sA2}) • Cắt ${B} hàng + ${A} cột → ${B}×${A}`
        };
      }
      throw new Error(`Tổng ô đen 2 chiều không khớp (Cắt ${A}: ${sA1} vs ${sB1}; Cắt ${B}: ${sB2} vs ${sA2}).`);
    }

    /**
     * =========================================================================
     * 3. MÃ HÓA NONOGRAM -> CNF BẰNG ORDER ENCODING
     * =========================================================================
     */
    function encodeNonogramToCNF(rowClues, colClues) {
      const R = rowClues.length;
      const C = colClues.length;
      let nextVar = R * C + 1; // 1 .. R*C là biến của từng ô trên bảng
      const clauses = [];

      const cellVar = (r, c) => r * C + c + 1;
      const newVar = () => nextVar++;

      function encodeLine(vars, rawClues) {
        const N = vars.length;
        const clues = rawClues.filter(x => x > 0);
        const K = clues.length;

        if (K === 0) {
          for (let i = 0; i < N; i++) clauses.push([-vars[i]]);
          return;
        }

        // Vị trí bắt đầu sớm nhất (est) và muộn nhất (lst) của từng khối
        const est = new Int32Array(K);
        const lst = new Int32Array(K);
        est[0] = 0;
        for (let k = 1; k < K; k++) est[k] = est[k - 1] + clues[k - 1] + 1;
        lst[K - 1] = N - clues[K - 1];
        for (let k = K - 2; k >= 0; k--) lst[k] = lst[k + 1] - clues[k] - 1;

        if (est[0] > lst[0]) {
          clauses.push([]); // Vô nghiệm ngay lập tức
          return;
        }

        // o[k][p - est[k]] = TRUE <=> "khối k bắt đầu tại vị trí <= p"
        const oVars = new Array(K);
        for (let k = 0; k < K; k++) {
          const len = lst[k] - est[k];
          const arr = new Int32Array(len);
          for (let j = 0; j < len; j++) arr[j] = newVar();
          oVars[k] = arr;
        }

        const FALSE = 0;
        const TRUE = 1e9;
        const getO = (k, p) => {
          if (p < est[k]) return FALSE;
          if (p >= lst[k]) return TRUE;
          return oVars[k][p - est[k]];
        };

        // (1) Đơn điệu: o[k][p] => o[k][p+1]
        for (let k = 0; k < K; k++) {
          const arr = oVars[k];
          for (let j = 0; j + 1 < arr.length; j++) {
            clauses.push([-arr[j], arr[j + 1]]);
          }
        }

        // (2) Ngăn cách ít nhất 1 ô trắng giữa khối k và k+1
        for (let k = 0; k + 1 < K; k++) {
          const gap = clues[k] + 1;
          for (let p = est[k + 1]; p < lst[k + 1]; p++) {
            clauses.push([-getO(k + 1, p), getO(k, p - gap)]);
          }
        }

        // (3) Rang buoc phu mau cho tung o i - Zero-Cov:
        // trang (cover => den): moi khoi k: x + -a_k + b_k
        // den (den => duoc phu): chuoi don dieu b_{m-1} <= a_{m-1} <= ... <= b_0 <= a_0,
        // "co khoi phu" <=> a_0=1 va b_{m-1}=0 va khong co chuyen tiep b_t=1 -> a_{t+1}=0.
        for (let i = 0; i < N; i++) {
          const x = vars[i];
          let alwaysCovered = false;
          const chain = [];

          for (let k = 0; k < K; k++) {
            if (i < est[k] || i > lst[k] + clues[k] - 1) continue;
            const a = getO(k, i);
            const b = getO(k, i - clues[k]);
            chain.push([a, b]);

            if (a === TRUE && b === FALSE) alwaysCovered = true;
            if (a === FALSE || b === TRUE) continue;

            if (a === TRUE) clauses.push([x, b]);
            else if (b === FALSE) clauses.push([x, -a]);
            else clauses.push([x, -a, b]);
          }

          if (alwaysCovered) { clauses.push([x]); continue; }
          if (chain.length === 0) { clauses.push([-x]); continue; }

          const a0 = chain[0][0];
          if (a0 === FALSE) { clauses.push([-x]); continue; }
          if (a0 !== TRUE) clauses.push([-x, a0]);

          const bm = chain[chain.length - 1][1];
          if (bm === TRUE) { clauses.push([-x]); continue; }
          if (bm !== FALSE) clauses.push([-x, -bm]);

          for (let t = 0; t + 1 < chain.length; t++) {
            const bt = chain[t][1];
            const an = chain[t + 1][0];
            if (an === TRUE || bt === FALSE) continue;
            if (bt === TRUE) {
              if (an === FALSE) clauses.push([-x]);
              else clauses.push([-x, an]);
            } else if (an === FALSE) {
              clauses.push([-x, -bt]);
            } else {
              clauses.push([-x, -bt, an]);
            }
          }
        }
      }

      for (let r = 0; r < R; r++) {
        const rowVars = new Int32Array(C);
        for (let c = 0; c < C; c++) rowVars[c] = cellVar(r, c);
        encodeLine(rowVars, rowClues[r]);
      }
      for (let c = 0; c < C; c++) {
        const colVars = new Int32Array(R);
        for (let r = 0; r < R; r++) colVars[r] = cellVar(r, c);
        encodeLine(colVars, colClues[c]);
      }

      return { numVars: nextVar - 1, clauses };
    }

    /**
     * =========================================================================
     * 4. BỘ GIẢI CDCL SAT THUẦN JS (CHUẨN MINISAT + TIME-SLICING)
     * - 2-Watched Literals Unit Propagation
     * - 1-UIP Conflict Analysis & Clause Learning
     * - VSIDS Max-Heap + Activity Decay (varInc /= 0.95)
     * - Phase Saving & Luby Restarts (luby(i) * 100)
     * =========================================================================
     */
    function luby(i) {
      let size = 1, seq = 0;
      while (size < i + 1) { seq++; size = 2 * size + 1; }
      while (size - 1 !== i) {
        size = (size - 1) >> 1;
        seq--;
        i = i % size;
      }
      return 1 << seq;
    }

    class CDCLSolver {
      constructor(numVars, numCells, logFn) {
        this.n = numVars;
        this.numCells = numCells;
        this.logFn = logFn;
        this.ok = true;
        this.status = 'READY'; // READY | RUNNING | SAT | UNSAT | TIMEOUT

        this.assigns = new Int8Array(numVars).fill(-1);
        this.savedPhase = new Int8Array(numVars).fill(0);
        this.level = new Int32Array(numVars);
        this.reason = new Int32Array(numVars).fill(-1);

        this.trail = new Int32Array(numVars);
        this.trailLen = 0;
        this.trailLim = new Int32Array(numVars + 1);
        this.decisionLevel = 0;
        this.qhead = 0;

        this.clauses = [];
        this.origClausesCount = 0;
        this.learntCount = 0;
        this.watches = Array.from({ length: numVars * 2 }, () => []);

        // VSIDS Max-Heap
        this.activity = new Float64Array(numVars);
        this.varInc = 1.0;
        this.heap = new Int32Array(numVars);
        this.heapPos = new Int32Array(numVars);
        this.heapSize = numVars;
        for (let v = 0; v < numVars; v++) {
          this.heap[v] = v;
          this.heapPos[v] = v;
        }

        this.seen = new Uint8Array(numVars);
        this.conflicts = 0;
        this.restarts = 0;
        this.conflictsSinceRestart = 0;
        this.restartLimit = 100;
        this.learntLimit = 30000;
        // --- Glucose-style state (doc #3, tier 3) ---
        this.clauseLBD = [];
        this.lastLBD = 0;
        this.fastEMA = 0;
        this.slowEMA = 0;
        this.trailEMA = 0;
        this.wantRestart = false;
        this.forcedRestarts = 0;
        this.reduceCount = 0;
        this.varDecay = 0.80;
        this.targetPhase = new Int8Array(numVars).fill(-1);
        this.targetTrail = 0;
        this.phaseMode = 0; // 0 target, 1 saved, 2 all-0, 3 all-1, 4 inverted target
        this.rephaseInterval = 2000;
        this.nextRephase = 2000;
        this.conflictCap = Infinity;
        // --- Turbo additions (doc #4): direct litVal table + escape valve ---
        this.litValArr = new Int8Array(numVars * 2).fill(-1);
        this.escapeCount = 0;
        this.nextEscape = 55000;
        this.rngState = 0x9E3779B9;
        this.assignedCells = 0;
        this.level0Cells = 0;
        this.elapsedMs = 0;
        this.initPropDone = false;
      }

      litVal(l) {
        return this.litValArr[l];
      }

      heapUp(i) {
        const v = this.heap[i];
        const act = this.activity[v];
        while (i > 0) {
          const p = (i - 1) >> 1;
          const pv = this.heap[p];
          if (act <= this.activity[pv]) break;
          this.heap[i] = pv;
          this.heapPos[pv] = i;
          i = p;
        }
        this.heap[i] = v;
        this.heapPos[v] = i;
      }

      heapDown(i) {
        const v = this.heap[i];
        const act = this.activity[v];
        const half = this.heapSize >> 1;
        while (i < half) {
          let c = (i << 1) + 1;
          if (c + 1 < this.heapSize && this.activity[this.heap[c + 1]] > this.activity[this.heap[c]]) {
            c++;
          }
          const cv = this.heap[c];
          if (act >= this.activity[cv]) break;
          this.heap[i] = cv;
          this.heapPos[cv] = i;
          i = c;
        }
        this.heap[i] = v;
        this.heapPos[v] = i;
      }

      heapPop() {
        const top = this.heap[0];
        this.heapPos[top] = -1;
        this.heapSize--;
        if (this.heapSize > 0) {
          const last = this.heap[this.heapSize];
          this.heap[0] = last;
          this.heapPos[last] = 0;
          this.heapDown(0);
        }
        return top;
      }

      heapInsert(v) {
        if (this.heapPos[v] !== -1) return;
        const i = this.heapSize++;
        this.heap[i] = v;
        this.heapPos[v] = i;
        this.heapUp(i);
      }

      bumpVar(v) {
        this.activity[v] += this.varInc;
        if (this.activity[v] > 1e100) {
          for (let i = 0; i < this.n; i++) this.activity[i] *= 1e-100;
          this.varInc *= 1e-100;
        }
        if (this.heapPos[v] !== -1) this.heapUp(this.heapPos[v]);
      }

      enqueue(lit, fromClause) {
        const v = lit >> 1;
        const val = (lit & 1) ^ 1;
        if (this.assigns[v] !== -1) return this.assigns[v] === val;
        this.assigns[v] = val;
        this.litValArr[lit] = 1;
        this.litValArr[lit ^ 1] = 0;
        this.level[v] = this.decisionLevel;
        this.reason[v] = fromClause;
        this.trail[this.trailLen++] = lit;
        if (v < this.numCells) {
          this.assignedCells++;
          if (this.decisionLevel === 0) this.level0Cells++;
        }
        return true;
      }

      addClause(rawLits) {
        if (!this.ok) return false;
        const lits = [];
        for (let i = 0; i < rawLits.length; i++) {
          const x = rawLits[i];
          const l = x > 0 ? (x - 1) << 1 : ((-x - 1) << 1) | 1;
          const val = this.litVal(l);
          if (val === 1) return true;
          if (val === -1) lits.push(l);
        }
        lits.sort((a, b) => a - b);
        let u = 0;
        for (let i = 0; i < lits.length; i++) {
          if (u > 0 && lits[i] === (lits[u - 1] ^ 1)) return true;
          if (u === 0 || lits[i] !== lits[u - 1]) lits[u++] = lits[i];
        }
        lits.length = u;

        if (u === 0) { this.ok = false; return false; }
        if (u === 1) {
          if (!this.enqueue(lits[0], -1)) { this.ok = false; return false; }
          return true;
        }
        const ci = this.clauses.length;
        const c = Int32Array.from(lits);
        this.clauses.push(c);
        this.clauseLBD.push(1e9);
        this.watches[c[0]].push(ci, c[1]);
        this.watches[c[1]].push(ci, c[0]);
        return true;
      }

      propagate() {
        const clauses = this.clauses;
        const watches = this.watches;
        while (this.qhead < this.trailLen) {
          const p = this.trail[this.qhead++];
          const falseLit = p ^ 1;
          const ws = watches[falseLit];
          let j = 0;
          let confl = -1;

          for (let i = 0; i < ws.length; i += 2) {
            const blocker = ws[i + 1];
            if (this.litVal(blocker) === 1) {
              ws[j++] = ws[i];
              ws[j++] = blocker;
              continue;
            }
            const ci = ws[i];
            const c = clauses[ci];
            if (c[0] === falseLit) { const t = c[0]; c[0] = c[1]; c[1] = t; }
            const first = c[0];

            if (this.litVal(first) === 1) {
              ws[j++] = ci;
              ws[j++] = first;
              continue;
            }

            let found = false;
            for (let k = 2; k < c.length; k++) {
              if (this.litVal(c[k]) !== 0) {
                const nl = c[k];
                c[k] = c[1];
                c[1] = nl;
                watches[nl].push(ci, first);
                found = true;
                break;
              }
            }
            if (found) continue;

            ws[j++] = ci;
            ws[j++] = first;
            if (this.litVal(first) === 0) {
              confl = ci;
              this.qhead = this.trailLen;
              i += 2;
              while (i < ws.length) { ws[j++] = ws[i++]; }
              break;
            } else {
              this.enqueue(first, ci);
            }
          }
          ws.length = j;
          if (confl !== -1) return confl;
        }
        return -1;
      }

      cancelUntil(lvl) {
        if (this.decisionLevel <= lvl) return;
        const limit = this.trailLim[lvl];
        for (let i = this.trailLen - 1; i >= limit; i--) {
          const v = this.trail[i] >> 1;
          this.savedPhase[v] = this.assigns[v];
          this.assigns[v] = -1;
          this.litValArr[v << 1] = -1;
          this.litValArr[(v << 1) | 1] = -1;
          this.reason[v] = -1;
          if (v < this.numCells) this.assignedCells--;
          this.heapInsert(v);
        }
        this.trailLen = limit;
        this.qhead = limit;
        this.decisionLevel = lvl;
      }

      analyze(confl) {
        const learnt = [-1];
        const seenVars = [];
        let pathC = 0;
        let p = -1;
        let idx = this.trailLen - 1;

        while (true) {
          // Dynamic LBD promotion (doc #4): a learnt clause taking part in
          // analysis with a smaller current LBD keeps the smaller value.
          if (confl >= this.origClausesCount && this.clauseLBD[confl] > 2) {
            const cc = this.clauses[confl];
            const s = new Set();
            for (let k = 0; k < cc.length; k++) s.add(this.level[cc[k] >> 1]);
            if (s.size < this.clauseLBD[confl]) this.clauseLBD[confl] = s.size;
          }
          const c = this.clauses[confl];
          const start = p === -1 ? 0 : 1;
          for (let k = start; k < c.length; k++) {
            const q = c[k];
            const v = q >> 1;
            if (!this.seen[v] && this.level[v] > 0) {
              this.bumpVar(v);
              this.seen[v] = 1;
              seenVars.push(v);
              if (this.level[v] >= this.decisionLevel) pathC++;
              else learnt.push(q);
            }
          }
          while (!this.seen[this.trail[idx] >> 1]) idx--;
          p = this.trail[idx--];
          confl = this.reason[p >> 1];
          this.seen[p >> 1] = 0;
          pathC--;
          if (pathC === 0) break;
        }

        learnt[0] = p ^ 1;
        { const s = new Set(); for (let i = 0; i < learnt.length; i++) s.add(this.level[learnt[i] >> 1]); this.lastLBD = s.size; }
        for (let i = 0; i < seenVars.length; i++) this.seen[seenVars[i]] = 0;

        this.learntCount++;
        let btLevel = 0;
        if (learnt.length > 1) {
          let maxIdx = 1;
          btLevel = this.level[learnt[1] >> 1];
          for (let i = 2; i < learnt.length; i++) {
            const lv = this.level[learnt[i] >> 1];
            if (lv > btLevel) { btLevel = lv; maxIdx = i; }
          }
          const tmp = learnt[1];
          learnt[1] = learnt[maxIdx];
          learnt[maxIdx] = tmp;

          const ci = this.clauses.length;
          const c = Int32Array.from(learnt);
          this.clauses.push(c);
          this.clauseLBD.push(this.lastLBD);
          this.watches[c[0]].push(ci, c[1]);
          this.watches[c[1]].push(ci, c[0]);

          this.cancelUntil(btLevel);
          this.enqueue(learnt[0], ci);
        } else {
          this.cancelUntil(0);
          this.enqueue(learnt[0], -1);
        }
      }

      isReasonClause(ci) {
        const c = this.clauses[ci];
        for (let k = 0; k < c.length; k++) {
          if (this.reason[c[k] >> 1] === ci) return true;
        }
        return false;
      }

      reduceDB() {
        // Tiered reduceDB (doc #3 §4.6): protect LBD<=2, len<=3, reason clauses;
        // delete 50% of garbage tier (LBD>5) first, dip into middle tier (LBD 3..5)
        // only until 35% of candidates are freed.
        const garbage = [], middle = [];
        for (let ci = this.origClausesCount; ci < this.clauses.length; ci++) {
          const c = this.clauses[ci];
          if (!c || c.length <= 3) continue;
          const lbd = this.clauseLBD[ci];
          if (lbd <= 2 || this.isReasonClause(ci)) continue;
          (lbd > 5 ? garbage : middle).push(ci);
        }
        const totalCand = garbage.length + middle.length;
        if (totalCand < 2) return;
        const worst = (a, b) => (this.clauseLBD[b] - this.clauseLBD[a]) || (this.clauses[b].length - this.clauses[a].length);
        garbage.sort(worst);
        middle.sort(worst);
        const kill = new Set(garbage.slice(0, garbage.length >> 1));
        const need = Math.ceil(totalCand * 0.35);
        if (kill.size < need) {
          for (const ci of middle) { if (kill.size >= need) break; kill.add(ci); }
        }
        if (kill.size === 0) return;
        const remap = new Int32Array(this.clauses.length);
        const nc = [];
        const nlbd = [];
        for (let ci = 0; ci < this.clauses.length; ci++) {
          if (kill.has(ci)) { remap[ci] = -1; continue; }
          remap[ci] = nc.length;
          nc.push(this.clauses[ci]);
          nlbd.push(this.clauseLBD[ci]);
        }
        this.clauses = nc;
        this.clauseLBD = nlbd;
        this.reduceCount++;
        for (let v = 0; v < this.n; v++) {
          const r = this.reason[v];
          if (r >= 0) this.reason[v] = remap[r];
        }
        this.watches = Array.from({ length: this.n * 2 }, () => []);
        for (let ci = 0; ci < nc.length; ci++) {
          const c = nc[ci];
          if (c.length >= 2) {
            this.watches[c[0]].push(ci, c[1]);
            this.watches[c[1]].push(ci, c[0]);
          }
        }
        this.learntCount -= kill.size;
      }

      /**
       * Chạy CDCL theo lát cắt thời gian (budgetMs) để không treo trình duyệt
       */
      stepBudget(budgetMs = 16, timeLimitMs = 60000) {
        if (this.status === 'SAT' || this.status === 'UNSAT' || this.status === 'TIMEOUT') {
          return this.status;
        }
        if (!this.ok) {
          this.status = 'UNSAT';
          return 'UNSAT';
        }

        this.status = 'RUNNING';

        if (!this.initPropDone) {
          this.initPropDone = true;
          this.origClausesCount = this.clauses.length;
          if (this.propagate() !== -1) {
            this.status = 'UNSAT';
            this.logFn('Mâu thuẫn ngay tại tầng 0 → UNSAT.');
            return 'UNSAT';
          }
          this.logFn(`Lan truyền tầng 0: chốt cứng ${this.level0Cells.toLocaleString('en-US')} / ${this.numCells.toLocaleString('en-US')} ô.`);
        }

        let iter = 0;
        while (true) {
          const confl = this.propagate();
          if (confl !== -1) {
            this.conflicts++;
            this.conflictsSinceRestart++;
            if (this.decisionLevel === 0) {
              this.status = 'UNSAT';
              this.logFn(`Phát hiện UNSAT sau ${this.conflicts.toLocaleString('en-US')} xung đột.`);
              return 'UNSAT';
            }
            const tlBefore = this.trailLen;
            this.analyze(confl);
            // Glucose LBD-EMA + restart trigger (doc #3 §4.4)
            this.fastEMA += (this.lastLBD - this.fastEMA) / 32;
            this.slowEMA += (this.lastLBD - this.slowEMA) / 4096;
            this.trailEMA += (tlBefore - this.trailEMA) / 50;
            if (this.conflictsSinceRestart >= 50 && this.fastEMA * 0.8 > this.slowEMA) this.wantRestart = true;
            // Dynamic VSIDS decay 0.80 -> 0.95 (doc #3 §4.2)
            this.varInc /= this.varDecay;
            if (this.conflicts % 2000 === 0 && this.varDecay < 0.95) this.varDecay = Math.min(0.95, this.varDecay + 0.01);
            // Periodic rephasing schedule (doc #3 §4.5)
            if (this.conflicts >= this.nextRephase) {
              this.phaseMode = (this.phaseMode + 1) % 3;
              this.rephaseInterval += 1000;
              this.nextRephase = this.conflicts + this.rephaseInterval;
            }
          } else {
            if (this.trailLen > this.targetTrail) {
              this.targetPhase.set(this.assigns);
              this.targetTrail = this.trailLen;
            }
            if (this.conflicts >= this.nextEscape) {
              // Escape valve: backtrack to 0, perturb VSIDS activities with a
              // seeded PRNG, keep every learnt clause.
              this.cancelUntil(0);
              for (let v = 0; v < this.n; v++) {
                this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
                this.activity[v] = 0.25 * this.activity[v] + 0.5 * this.varInc * (this.rngState / 4294967296);
              }
              for (let i = (this.heapSize >> 1) - 1; i >= 0; i--) this.heapDown(i);
              this.escapeCount++;
              this.nextEscape = this.conflicts + 55000 + 20000 * this.escapeCount;
              this.conflictsSinceRestart = 0;
              this.restarts++;
              continue;
            }
            const blocked = this.conflicts > 10000 && this.trailLen > 1.4 * this.trailEMA;
            const forceCap = this.conflictsSinceRestart >= 10000;
            if ((this.wantRestart && !blocked) || forceCap) {
              if (forceCap && !this.wantRestart) this.forcedRestarts++;
              this.wantRestart = false;
              this.cancelUntil(0);
              if (this.clauses.length - this.origClausesCount > this.learntLimit) {
                this.reduceDB();
                this.learntLimit = Math.min(80000, (this.learntLimit * 1.1) | 0);
              }
              this.conflictsSinceRestart = 0;
              this.restarts++;
              continue;
            }

            let nextVar = -1;
            while (this.heapSize > 0) {
              const v = this.heapPop();
              if (this.assigns[v] === -1) { nextVar = v; break; }
            }
            if (nextVar === -1) {
              this.status = 'SAT';
              return 'SAT';
            }

            this.trailLim[this.decisionLevel] = this.trailLen;
            this.decisionLevel++;
            let want;
            switch (this.phaseMode) {
              case 0: want = this.targetPhase[nextVar] !== -1 ? this.targetPhase[nextVar] : this.savedPhase[nextVar]; break;
              case 1: want = this.savedPhase[nextVar]; break;
              default: want = this.targetPhase[nextVar] !== -1 ? 1 - this.targetPhase[nextVar] : this.savedPhase[nextVar];
            }
            const lit = (nextVar << 1) | (want === 1 ? 0 : 1);
            this.enqueue(lit, -1);
          }

          if ((++iter & 63) === 0) {
            if (this.conflicts >= this.conflictCap) {
              this.status = 'BUDGET';
              return 'BUDGET';
            }
          }
        }
      }
    }

    /**
     * =========================================================================
     * 5. KIỂM CHỨNG NGHIỆM, ĐIỀU KHIỂN GIAO DIỆN & VẼ CANVAS
     * =========================================================================
     */
    function verifySolution(cfg, assigns) {
      const R = cfg.rows, C = cfg.cols;
      for (let r = 0; r < R; r++) {
        const cl = cfg.rowClues[r];
        let ci = 0, run = 0;
        for (let c = 0; c < C; c++) {
          if (assigns[r * C + c] === 1) run++;
          else if (run > 0) {
            if (ci >= cl.length || cl[ci++] !== run) return false;
            run = 0;
          }
        }
        if (run > 0 && (ci >= cl.length || cl[ci++] !== run)) return false;
        if (ci !== cl.length) return false;
      }
      for (let c = 0; c < C; c++) {
        const cl = cfg.colClues[c];
        let ci = 0, run = 0;
        for (let r = 0; r < R; r++) {
          if (assigns[r * C + c] === 1) run++;
          else if (run > 0) {
            if (ci >= cl.length || cl[ci++] !== run) return false;
            run = 0;
          }
        }
        if (run > 0 && (ci >= cl.length || cl[ci++] !== run)) return false;
        if (ci !== cl.length) return false;
      }
      return true;
    }



// ============================ CONTEST DRIVER ============================
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const GLOBAL_CAP = 70000; // total conflict budget across the whole set
let usedGlobal = 0;
for (const id of readdirSync(I).sort()) {
  const pz = join(I, id, 'puzzle.txt');
  if (!existsSync(pz)) continue;
  const cfg = parsePuzzle(readFileSync(pz, 'utf8'));
  const enc = encodeNonogramToCNF(cfg.rowClues, cfg.colClues);
  const solver = new CDCLSolver(enc.numVars, cfg.rows * cfg.cols, () => {});
  for (const c of enc.clauses) solver.addClause(c);
  const big = Math.max(cfg.rows, cfg.cols) >= 60;
  const remain = Math.max(0, GLOBAL_CAP - usedGlobal);
  solver.conflictCap = Math.min(big ? 30000 : 15000, remain);
  let status = 'RUNNING';
  while (status === 'RUNNING') status = solver.stepBudget(1e9, 1e12);
  usedGlobal += solver.conflicts;
  const lines = [];
  for (let r = 0; r < cfg.rows; r++) {
    let row = '';
    for (let c = 0; c < cfg.cols; c++) row += (status === 'SAT' && solver.assigns[r * cfg.cols + c] === 1) ? '#' : '.';
    lines.push(row);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), lines.join('\n') + '\n');
}
