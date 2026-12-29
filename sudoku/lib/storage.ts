import { createGame, elapsedAt, Game, MAX_MISTAKES, Mode, modeOf } from "@/lib/game";

const PREFIX = "sudoku:v1:";
export const RANKING_KEY = `${PREFIX}ranking`;
const MODE_KEY = `${PREFIX}mode`;
const gameKey = (mode: Mode) => `${PREFIX}game:${mode}`;

/** Reads JSON. Missing, broken or blocked storage all count as no value. */
export function readJson(key: string): unknown {
  try {
    const text = window.localStorage.getItem(key);
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
}

/** Writes JSON. The game stays playable when storage is full or blocked. */
export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing useful to do: only the saved copy is lost.
  }
}

export function loadMode(): Mode {
  return readJson(MODE_KEY) === "random" ? "random" : "daily";
}

export function saveGame(game: Game, now: number): void {
  const { puzzleId, values, notes, mistakes, score, streak, status, finishedAt } = game;
  const mode = modeOf(game);
  writeJson(MODE_KEY, mode);
  // The puzzle itself is left out, because its id is enough to rebuild it.
  writeJson(gameKey(mode), {
    puzzleId,
    values,
    notes,
    mistakes,
    score,
    streak,
    status,
    finishedAt,
    elapsedMs: elapsedAt(game, now),
  });
}

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0;

const isGrid = (value: unknown, max: number): value is number[] =>
  Array.isArray(value) &&
  value.length === 81 &&
  value.every((item) => isCount(item) && item <= max);

/** Loads the saved game of a mode, or null when there is no valid one. */
export function loadGame(mode: Mode): Game | null {
  const saved = readJson(gameKey(mode)) as Partial<Game> | null;
  if (
    typeof saved?.puzzleId !== "string" ||
    !saved.puzzleId.startsWith(`${mode}-`) ||
    !isGrid(saved.values, 9) ||
    !isGrid(saved.notes, 0b1111111110) ||
    !isCount(saved.mistakes) ||
    !isCount(saved.score) ||
    !isCount(saved.streak) ||
    typeof saved.elapsedMs !== "number" ||
    !(saved.elapsedMs >= 0)
  ) {
    return null;
  }

  const game = createGame(saved.puzzleId);
  const { values } = saved;
  if (game.givens.some((given, i) => given !== 0 && given !== values[i])) {
    return null;
  }

  const solved = game.solution.every((digit, i) => digit === values[i]);
  const status = solved
    ? "won"
    : saved.mistakes >= MAX_MISTAKES
      ? "lost"
      : "playing";
  if (status !== "playing" && !isCount(saved.finishedAt)) return null;

  return {
    ...game,
    values,
    notes: saved.notes,
    mistakes: saved.mistakes,
    score: saved.score,
    streak: saved.streak,
    status,
    finishedAt: status === "playing" ? null : (saved.finishedAt ?? null),
    elapsedMs: saved.elapsedMs,
  };
}
