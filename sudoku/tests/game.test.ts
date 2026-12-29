import { beforeEach, expect, test } from "vitest";
import {
  createGame,
  dailyPuzzleId,
  Game,
  GameAction,
  gameReducer,
  POINTS,
} from "@/lib/game";
import { insertEntry, RankingEntry } from "@/lib/ranking";

let game: Game;
let empty: number[];

function act(...actions: GameAction[]) {
  for (const action of actions) game = gameReducer(game, action)!;
}
const enter = (index: number, digit: number, now = 0) =>
  act({ type: "select", index }, { type: "enter", digit, now });
const wrongDigit = (index: number) => (game.solution[index] % 9) + 1;

beforeEach(() => {
  game = createGame("daily-2026-01-01");
  act({ type: "resume", now: 0 });
  empty = game.givens.flatMap((digit, i) => (digit === 0 ? [i] : []));
});

test("given and solved cells can't be changed", () => {
  const given = game.givens.findIndex((digit) => digit !== 0);
  enter(given, wrongDigit(given));
  act({ type: "erase" });
  expect(game.values).toEqual(game.givens);

  const [index] = empty;
  enter(index, game.solution[index]);
  const { score } = game;
  act({ type: "erase" });
  enter(index, wrongDigit(index));
  enter(index, game.solution[index]);
  expect(game.values[index]).toBe(game.solution[index]);
  expect(game).toMatchObject({ mistakes: 0, score });
});

test("a repeated wrong digit counts once, and the third mistake ends the game", () => {
  const [a, b, c, d] = empty;
  enter(a, wrongDigit(a));
  enter(a, wrongDigit(a));
  expect(game.mistakes).toBe(1);
  enter(b, wrongDigit(b));
  enter(c, wrongDigit(c), 5000);
  expect(game).toMatchObject({ status: "lost", mistakes: 3, elapsedMs: 5000 });
  enter(d, game.solution[d]);
  expect(game.values[d]).toBe(0);
});

test("solving everything wins with the time and no-mistakes bonuses", () => {
  empty.forEach((index) => enter(index, game.solution[index], 60_000));
  expect(game).toMatchObject({ status: "won", elapsedMs: 60_000, runningSince: null });

  const cells = empty.length * POINTS.correct;
  const streaks = 10 * (45 + 10 * (empty.length - 10));
  const units = 27 * POINTS.completedUnit;
  expect(game.score).toBe(cells + streaks + units + 1740 + POINTS.noMistakes);
});

test("a mistake costs points, but never below zero", () => {
  const [a, b, c] = empty;
  enter(a, wrongDigit(a));
  expect(game.score).toBe(0);
  enter(b, game.solution[b]);
  const { score } = game;
  enter(c, wrongDigit(c));
  expect(game).toMatchObject({ score: score - 100, streak: 0 });
});

test("notes aren't mistakes, and a correct digit clears them from its row", () => {
  const [a] = empty;
  const b = empty.find((i) => i !== a && Math.floor(i / 9) === Math.floor(a / 9))!;
  const digit = game.solution[a];
  act({ type: "toggleNotes" });
  enter(b, digit);
  expect(game.notes[b]).toBe(1 << digit);
  expect(game.mistakes).toBe(0);
  act({ type: "toggleNotes" });
  enter(a, digit);
  expect(game.notes[b]).toBe(0);
});

test("a digit that is placed nine times can't be entered again", () => {
  const threes = empty.filter((i) => game.solution[i] === 3);
  const [other, wrong] = empty.filter((i) => game.solution[i] !== 3);

  // A wrong three doesn't use one up.
  threes.slice(1).forEach((i) => enter(i, 3));
  enter(wrong, 3);
  enter(threes[0], 3);
  expect(game.values[threes[0]]).toBe(3);
  expect(game.mistakes).toBe(1);

  const before = game;
  enter(other, 3);
  act({ type: "toggleNotes" });
  enter(other, 3);
  expect(game).toMatchObject({
    values: before.values,
    notes: before.notes,
    mistakes: 1,
    score: before.score,
  });
});

test("the clock skips the time spent paused", () => {
  act(
    { type: "pause", now: 1000 },
    { type: "resume", now: 9000 },
    { type: "pause", now: 9500 }
  );
  expect(game.elapsedMs).toBe(1500);
});

test("the daily id uses the player's own date", () => {
  expect(dailyPuzzleId(new Date(2026, 0, 5, 23, 59))).toBe("daily-2026-01-05");
});

test("the ranking sorts by score, then time, and counts a puzzle once", () => {
  const entry = (puzzleId: string, score: number, timeMs: number): RankingEntry => ({
    puzzleId,
    score,
    timeMs,
    name: "A",
    mistakes: 0,
    finishedAt: 1,
  });
  let list: RankingEntry[] = [];
  for (const e of [entry("a", 5, 9), entry("b", 9, 9), entry("c", 5, 3), entry("a", 99, 1)]) {
    list = insertEntry(list, e);
  }
  expect(list.map((e) => e.puzzleId)).toEqual(["b", "c", "a"]);
});
