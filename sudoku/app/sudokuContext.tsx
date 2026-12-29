"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";
import {
  createGame,
  dailyPuzzleId,
  Direction,
  Game,
  gameReducer,
  hasProgress,
  Mode,
  modeOf,
  randomPuzzleId,
} from "@/lib/game";
import { recordResult } from "@/lib/ranking";
import { loadGame, loadMode, saveGame } from "@/lib/storage";

interface SudokuContextType {
  /** Null until the game is loaded in the browser. */
  game: Game | null;
  select: (index: number) => void;
  enterDigit: (digit: number) => void;
  erase: () => void;
  toggleNotes: () => void;
  restart: () => void;
  newRandomGame: () => void;
  switchMode: (mode: Mode) => void;
}

const SudokuContext = createContext<SudokuContextType | undefined>(undefined);

/** The saved game of a mode if it's still current, otherwise a new one. */
function openGame(mode: Mode): Game {
  const saved = loadGame(mode);
  const today = dailyPuzzleId(new Date());
  if (saved && (mode === "random" || saved.puzzleId === today)) return saved;
  return createGame(mode === "daily" ? today : randomPuzzleId());
}

export function SudokuProvider({ children }: { children: ReactNode }) {
  const [game, dispatch] = useReducer(gameReducer, null);

  const startGame = useCallback((next: Game) => {
    dispatch({ type: "load", game: next });
    if (!document.hidden) dispatch({ type: "resume", now: Date.now() });
  }, []);

  // The puzzle depends on the date and on storage, so it can't be prerendered.
  useEffect(() => startGame(openGame(loadMode())), [startGame]);

  useEffect(() => {
    if (!game) return;
    saveGame(game, Date.now());
    if (game.status === "won" && game.finishedAt !== null) {
      recordResult({
        puzzleId: game.puzzleId,
        score: game.score,
        timeMs: game.elapsedMs,
        mistakes: game.mistakes,
        finishedAt: game.finishedAt,
      });
    }
  }, [game]);

  // The clock stops while the tab is hidden.
  useEffect(() => {
    if (!game) return;
    const onVisibilityChange = () => {
      const now = Date.now();
      if (document.hidden) {
        // Save right away: the page may be closing.
        saveGame(game, now);
        dispatch({ type: "pause", now });
        return;
      }
      const isOldDaily =
        modeOf(game) === "daily" && game.puzzleId !== dailyPuzzleId(new Date());
      if (isOldDaily && (game.status !== "playing" || !hasProgress(game))) {
        startGame(openGame("daily"));
      } else {
        dispatch({ type: "resume", now });
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [game, startGame]);

  const select = useCallback(
    (index: number) => dispatch({ type: "select", index }),
    []
  );
  const enterDigit = useCallback(
    (digit: number) => dispatch({ type: "enter", digit, now: Date.now() }),
    []
  );
  const erase = useCallback(() => dispatch({ type: "erase" }), []);
  const toggleNotes = useCallback(() => dispatch({ type: "toggleNotes" }), []);
  const restart = () => dispatch({ type: "restart", now: Date.now() });
  const newRandomGame = () => {
    // Coming from the daily puzzle, don't throw away an unfinished random one.
    const saved = game && modeOf(game) === "daily" ? loadGame("random") : null;
    startGame(
      saved?.status === "playing" ? saved : createGame(randomPuzzleId())
    );
  };
  const switchMode = (mode: Mode) => {
    if (game) saveGame(game, Date.now());
    startGame(openGame(mode));
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Leave browser shortcuts such as Ctrl+1 and open dialogs alone.
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector("dialog[open]")) return;

      const { key } = event;
      if (key.startsWith("Arrow")) {
        event.preventDefault();
        dispatch({ type: "moveSelection", direction: key as Direction });
      } else if (event.repeat) {
        return;
      } else if (/^[1-9]$/.test(key)) {
        enterDigit(Number(key));
      } else if (key === "Backspace" || key === "Delete" || key === "0") {
        erase();
      } else if (key.toLowerCase() === "n") {
        toggleNotes();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enterDigit, erase, toggleNotes]);

  return (
    <SudokuContext.Provider
      value={{
        game,
        select,
        enterDigit,
        erase,
        toggleNotes,
        restart,
        newRandomGame,
        switchMode,
      }}
    >
      {children}
    </SudokuContext.Provider>
  );
}

export function useSudoku() {
  const context = useContext(SudokuContext);
  if (context === undefined) {
    throw new Error("useSudoku must be used within a SudokuProvider");
  }
  return context;
}
