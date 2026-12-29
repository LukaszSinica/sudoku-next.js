import { expect, test } from "vitest";
import { dailyPuzzleId } from "@/lib/game";
import generateBoard, {
  EMPTY_CELLS,
  solve,
  sudokuNumbers,
  unitsOf,
} from "@/utils/generateBoard";

const year = Array.from({ length: 365 }, (_, day) =>
  dailyPuzzleId(new Date(2026, 0, 1 + day))
);

test("every daily puzzle of a year is valid and has one solution", () => {
  for (const id of year) {
    const { puzzle, solution } = generateBoard(id);
    for (let i = 0; i < 81; i++) {
      for (const unit of unitsOf(i)) {
        expect(unit.map((cell) => solution[cell]).sort()).toEqual(sudokuNumbers);
      }
    }
    expect(puzzle.filter((digit) => digit === 0)).toHaveLength(EMPTY_CELLS);
    expect(solve(puzzle, 2)).toEqual([solution]);
  }
});

test("each day has its own puzzle, and it never changes", () => {
  const puzzles = year.map((id) => generateBoard(id).puzzle.join(""));
  expect(new Set(puzzles).size).toBe(365);
  expect(generateBoard(year[0]).puzzle.join("")).toBe(puzzles[0]);
});

test("solve rejects a board that breaks the rules", () => {
  const board = Array(81).fill(0);
  board[0] = board[1] = 5;
  expect(solve(board, 1)).toEqual([]);
});
