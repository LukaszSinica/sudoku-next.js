/** A board is a flat array of 81 cells, row by row; 0 means empty. */
export type Board = number[];

export const sudokuNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const EMPTY_CELLS = 40;

export const rowOf = (index: number) => Math.floor(index / 9);
export const colOf = (index: number) => index % 9;
export const boxOf = (index: number) =>
  Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);

const indexes = Array.from({ length: 81 }, (_, i) => i);

/** Rows, columns and 3x3 boxes that contain the given cell. */
export function unitsOf(index: number): number[][] {
  return [rowOf, colOf, boxOf].map((unit) =>
    indexes.filter((i) => unit(i) === unit(index))
  );
}

export function arePeers(a: number, b: number): boolean {
  return (
    a !== b &&
    (rowOf(a) === rowOf(b) || colOf(a) === colOf(b) || boxOf(a) === boxOf(b))
  );
}

type Random = () => number;

/** FNV-1a hash, turns a puzzle id into a 32-bit seed. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a small generator that uses the full 32-bit seed. */
function seededRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: Random): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Finds up to `limit` solutions. Used digits are kept as bit masks, and the
 * cell with the fewest candidates is always filled first.
 */
export function solve(
  board: Board,
  limit: number,
  digits: number[] = sudokuNumbers
): Board[] {
  const cells = [...board];
  const rows = Array<number>(9).fill(0);
  const cols = Array<number>(9).fill(0);
  const boxes = Array<number>(9).fill(0);
  const solutions: Board[] = [];

  const toggle = (index: number, digit: number) => {
    const bit = 1 << digit;
    rows[rowOf(index)] ^= bit;
    cols[colOf(index)] ^= bit;
    boxes[boxOf(index)] ^= bit;
  };
  const usedDigits = (index: number) =>
    rows[rowOf(index)] | cols[colOf(index)] | boxes[boxOf(index)];

  for (const index of indexes) {
    const digit = cells[index];
    if (digit === 0) continue;
    if (usedDigits(index) & (1 << digit)) return [];
    toggle(index, digit);
  }

  const search = () => {
    let target = -1;
    let targetUsed = 0;
    let fewest = 10;
    for (let i = 0; i < 81; i++) {
      if (cells[i] !== 0) continue;
      const used = usedDigits(i);
      let candidates = 9;
      for (let mask = used; mask; mask &= mask - 1) candidates--;
      if (candidates < fewest) {
        fewest = candidates;
        target = i;
        targetUsed = used;
        if (fewest <= 1) break;
      }
    }
    if (target === -1) {
      solutions.push([...cells]);
      return;
    }
    for (const digit of digits) {
      if (targetUsed & (1 << digit)) continue;
      cells[target] = digit;
      toggle(target, digit);
      search();
      toggle(target, digit);
      cells[target] = 0;
      if (solutions.length >= limit) return;
    }
  };

  search();
  return solutions;
}

/**
 * Builds the puzzle for an id. The same id always gives the same puzzle, and
 * every puzzle has exactly one solution.
 */
export default function generateBoard(
  puzzleId: string,
  emptyCells: number = EMPTY_CELLS
): { puzzle: Board; solution: Board } {
  const random = seededRandom(hash(puzzleId));

  // The three diagonal boxes don't affect each other, so they can be filled
  // freely and always leave a solvable board.
  const start: Board = Array(81).fill(0);
  for (const box of [0, 4, 8]) {
    const digits = shuffle(sudokuNumbers, random);
    indexes
      .filter((i) => boxOf(i) === box)
      .forEach((index, i) => (start[index] = digits[i]));
  }
  const [solution] = solve(start, 1, shuffle(sudokuNumbers, random));

  const puzzle = [...solution];
  let removed = 0;
  for (const index of shuffle(indexes, random)) {
    if (removed === emptyCells) break;
    puzzle[index] = 0;
    if (solve(puzzle, 2).length === 1) {
      removed++;
    } else {
      puzzle[index] = solution[index];
    }
  }

  return { puzzle, solution };
}
