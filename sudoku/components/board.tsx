"use client";

import { useEffect, useRef } from "react";
import { useSudoku } from "@/app/sudokuContext";
import Cell from "@/components/cell";
import { isSolved } from "@/lib/game";
import { cn } from "@/lib/utils";
import { arePeers, colOf, rowOf } from "@/utils/generateBoard";

const nine = Array.from({ length: 9 }, (_, i) => i);

export default function Board() {
  const { game, select } = useSudoku();
  const gridRef = useRef<HTMLDivElement>(null);
  const selected = game?.selected ?? null;

  // Arrow keys move the focus too, but only if it's already on the board.
  useEffect(() => {
    const grid = gridRef.current;
    if (selected === null || !grid?.contains(document.activeElement)) return;
    grid.querySelector<HTMLElement>(`[data-index="${selected}"]`)?.focus();
  }, [selected]);

  const selectedValue = game && selected !== null ? game.values[selected] : 0;
  const move = game?.lastMove;

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label="Sudoku board"
      aria-busy={!game}
      // A new key replays the opening animation for every new puzzle.
      key={game?.puzzleId}
      className={cn(
        "grid aspect-square w-full max-w-md grid-cols-9 grid-rows-9 overflow-hidden rounded-xl border-2 border-zinc-500 bg-white shadow-sm transition-opacity duration-500 dark:border-zinc-500 dark:bg-zinc-950",
        game?.status === "lost" && "opacity-50"
      )}
    >
      {nine.map((row) => (
        <div key={row} role="row" className="contents">
          {nine.map((col) => {
            const index = row * 9 + col;
            if (!game) {
              return <Cell key={col} index={index} onSelect={select} />;
            }
            const value = game.values[index];
            const flashes = move?.completed.includes(index);
            return (
              <Cell
                key={col}
                index={index}
                onSelect={select}
                value={value}
                notes={game.notes[index]}
                kind={
                  game.givens[index] !== 0
                    ? "given"
                    : value !== 0 && !isSolved(game, index)
                      ? "wrong"
                      : "entered"
                }
                isSelected={index === selected}
                isPeer={selected !== null && arePeers(index, selected)}
                isSameValue={value !== 0 && value === selectedValue}
                isTabStop={index === (selected ?? 0)}
                isWon={game.status === "won"}
                flashId={flashes ? move?.id : undefined}
                flashDistance={
                  flashes && move
                    ? Math.abs(rowOf(move.index) - row) +
                      Math.abs(colOf(move.index) - col)
                    : 0
                }
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
