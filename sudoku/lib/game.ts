import generateBoard, {
  arePeers,
  Board,
  colOf,
  rowOf,
  unitsOf,
} from "@/utils/generateBoard";

export const MAX_MISTAKES = 3;

export const POINTS = {
  correct: 100,
  streakStep: 10,
  maxStreakSteps: 10,
  completedUnit: 150,
  mistake: -100,
  noMistakes: 1000,
  /** One point for every second left of this time. */
  bonusTimeSeconds: 30 * 60,
} as const;

export type Mode = "daily" | "random";
export type Direction = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

export interface Move {
  id: number;
  index: number;
  points: number;
  /** Cells of the rows, columns and boxes this move completed. */
  completed: number[];
}

export interface Game {
  puzzleId: string;
  givens: Board;
  solution: Board;
  values: Board;
  /** Pencil marks as a bit mask per cell: bit n is set for digit n. */
  notes: number[];
  notesMode: boolean;
  selected: number | null;
  mistakes: number;
  score: number;
  streak: number;
  status: "playing" | "won" | "lost";
  /** Time played before `runningSince`. */
  elapsedMs: number;
  /** When the clock last started, or null while it is stopped. */
  runningSince: number | null;
  finishedAt: number | null;
  lastMove: Move | null;
}

export type GameAction =
  | { type: "load"; game: Game }
  | { type: "restart"; now: number }
  | { type: "select"; index: number }
  | { type: "moveSelection"; direction: Direction }
  | { type: "enter"; digit: number; now: number }
  | { type: "erase" }
  | { type: "toggleNotes" }
  | { type: "pause"; now: number }
  | { type: "resume"; now: number };

export function dailyPuzzleId(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `daily-${date.getFullYear()}-${month}-${day}`;
}

export function randomPuzzleId(): string {
  return `random-${Math.floor(Math.random() * 2 ** 32).toString(36)}`;
}

export function modeOf(game: Game): Mode {
  return game.puzzleId.startsWith("daily-") ? "daily" : "random";
}

export function createGame(puzzleId: string): Game {
  const { puzzle, solution } = generateBoard(puzzleId);
  return newGame(puzzleId, puzzle, solution);
}

function newGame(puzzleId: string, givens: Board, solution: Board): Game {
  return {
    puzzleId,
    givens,
    solution,
    values: [...givens],
    notes: Array(81).fill(0),
    notesMode: false,
    selected: null,
    mistakes: 0,
    score: 0,
    streak: 0,
    status: "playing",
    elapsedMs: 0,
    runningSince: null,
    finishedAt: null,
    lastMove: null,
  };
}

export function elapsedAt(game: Game, now: number): number {
  return (
    game.elapsedMs +
    (game.runningSince === null ? 0 : Math.max(0, now - game.runningSince))
  );
}

export function hasProgress(game: Game): boolean {
  return (
    game.mistakes > 0 ||
    game.notes.some((mask) => mask !== 0) ||
    game.values.some((value, i) => value !== game.givens[i])
  );
}

/** Correct cells are final, so they can't be changed or scored twice. */
export function isSolved(game: Game, index: number): boolean {
  return game.values[index] === game.solution[index];
}

/** How many of each digit are still missing, by digit. Wrong ones don't count. */
export function remainingDigits(game: Game): number[] {
  const remaining = Array<number>(10).fill(9);
  game.values.forEach((value, i) => {
    if (isSolved(game, i)) remaining[value]--;
  });
  return remaining;
}

export function timeBonus(elapsedMs: number): number {
  return Math.max(0, POINTS.bonusTimeSeconds - Math.floor(elapsedMs / 1000));
}

function enterDigit(game: Game, digit: number, now: number): Game {
  const index = game.selected;
  if (game.status !== "playing" || index === null || isSolved(game, index)) {
    return game;
  }
  // All nine are placed, so another one can only be a slip.
  if (remainingDigits(game)[digit] === 0) return game;

  if (game.notesMode) {
    if (game.values[index] !== 0) return game;
    const notes = [...game.notes];
    notes[index] ^= 1 << digit;
    return { ...game, notes };
  }

  // Repeating the same wrong digit isn't a new mistake.
  if (game.values[index] === digit) return game;

  const values = [...game.values];
  values[index] = digit;
  const moveId = (game.lastMove?.id ?? 0) + 1;

  if (digit !== game.solution[index]) {
    const mistakes = game.mistakes + 1;
    const score = Math.max(0, game.score + POINTS.mistake);
    const next: Game = {
      ...game,
      values,
      mistakes,
      score,
      streak: 0,
      lastMove: {
        id: moveId,
        index,
        points: score - game.score,
        completed: [],
      },
    };
    return mistakes >= MAX_MISTAKES ? finish(next, "lost", now) : next;
  }

  const completedUnits = unitsOf(index).filter((unit) =>
    unit.every((i) => values[i] === game.solution[i])
  );
  const points =
    POINTS.correct +
    Math.min(game.streak, POINTS.maxStreakSteps) * POINTS.streakStep +
    completedUnits.length * POINTS.completedUnit;
  const next: Game = {
    ...game,
    values,
    notes: game.notes.map((mask, i) => {
      if (i === index) return 0;
      return arePeers(i, index) ? mask & ~(1 << digit) : mask;
    }),
    streak: game.streak + 1,
    score: game.score + points,
    lastMove: {
      id: moveId,
      index,
      points,
      completed: [...new Set(completedUnits.flat())],
    },
  };
  const solved = values.every((value, i) => value === game.solution[i]);
  return solved ? finish(next, "won", now) : next;
}

function finish(game: Game, status: "won" | "lost", now: number): Game {
  const elapsedMs = elapsedAt(game, now);
  const bonus =
    status === "won"
      ? timeBonus(elapsedMs) + (game.mistakes === 0 ? POINTS.noMistakes : 0)
      : 0;
  return {
    ...game,
    status,
    score: game.score + bonus,
    elapsedMs,
    runningSince: null,
    finishedAt: now,
  };
}

function moveSelection(selected: number | null, direction: Direction): number {
  if (selected === null) return 40;
  const row = rowOf(selected);
  const col = colOf(selected);
  switch (direction) {
    case "ArrowUp":
      return row > 0 ? selected - 9 : selected;
    case "ArrowDown":
      return row < 8 ? selected + 9 : selected;
    case "ArrowLeft":
      return col > 0 ? selected - 1 : selected;
    case "ArrowRight":
      return col < 8 ? selected + 1 : selected;
  }
}

export function gameReducer(game: Game | null, action: GameAction): Game | null {
  if (action.type === "load") return action.game;
  if (game === null) return null;

  switch (action.type) {
    case "restart":
      return {
        ...newGame(game.puzzleId, game.givens, game.solution),
        runningSince: action.now,
      };
    case "select":
      return { ...game, selected: action.index };
    case "moveSelection":
      return { ...game, selected: moveSelection(game.selected, action.direction) };
    case "enter":
      return enterDigit(game, action.digit, action.now);
    case "erase": {
      const index = game.selected;
      if (game.status !== "playing" || index === null || isSolved(game, index)) {
        return game;
      }
      const values = [...game.values];
      const notes = [...game.notes];
      // A wrong digit hides the notes under it, so the first erase shows them.
      if (values[index] !== 0) values[index] = 0;
      else notes[index] = 0;
      return { ...game, values, notes };
    }
    case "toggleNotes":
      return { ...game, notesMode: !game.notesMode };
    case "pause":
      return {
        ...game,
        elapsedMs: elapsedAt(game, action.now),
        runningSince: null,
      };
    case "resume":
      return game.status === "playing" && game.runningSince === null
        ? { ...game, runningSince: action.now }
        : game;
  }
}
