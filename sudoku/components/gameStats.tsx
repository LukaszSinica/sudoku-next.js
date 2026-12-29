"use client";

import { ReactNode, useEffect, useState } from "react";
import { X } from "lucide-react";
import { useSudoku } from "@/app/sudokuContext";
import { formatPoints, formatTime } from "@/lib/format";
import { elapsedAt, Game, MAX_MISTAKES } from "@/lib/game";
import { cn } from "@/lib/utils";

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative flex flex-col items-center rounded-lg bg-zinc-100 px-2 py-2 dark:bg-zinc-900">
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className="flex h-7 items-center text-lg font-semibold tabular-nums">
        {children}
      </span>
    </div>
  );
}

/** Keeps its own clock, so a tick doesn't render the board again. */
function Timer({ game }: { game: Game }) {
  const [now, setNow] = useState(0);
  const running = game.runningSince !== null;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [running]);

  return formatTime(elapsedAt(game, now));
}

export default function GameStats() {
  const { game } = useSudoku();
  const mistakes = game?.mistakes ?? 0;
  const move = game?.lastMove;

  return (
    <div className="grid w-full grid-cols-3 gap-2">
      <Stat label="Score">
        {formatPoints(game?.score ?? 0)}
        {move && move.points !== 0 && (
          <span
            key={move.id}
            aria-hidden
            className={cn(
              "animate-points pointer-events-none absolute right-1 top-0 text-sm font-bold",
              move.points > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            )}
          >
            {move.points > 0 ? `+${move.points}` : move.points}
          </span>
        )}
      </Stat>
      <Stat label="Time">{game ? <Timer game={game} /> : "00:00"}</Stat>
      <Stat label="Mistakes">
        <span className="sr-only" role="status">
          {mistakes} of {MAX_MISTAKES} mistakes
        </span>
        {Array.from({ length: MAX_MISTAKES }, (_, i) => (
          <X
            key={`${i}-${i < mistakes}`}
            aria-hidden
            strokeWidth={3}
            className={cn(
              "size-5",
              i < mistakes
                ? "animate-cell-pop text-red-600 dark:text-red-400"
                : "text-zinc-300 dark:text-zinc-700"
            )}
          />
        ))}
      </Stat>
    </div>
  );
}
