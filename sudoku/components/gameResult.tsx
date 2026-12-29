"use client";

import { useState } from "react";
import { useSudoku } from "@/app/sudokuContext";
import Modal from "@/components/modal";
import { Button } from "@/components/ui/button";
import { formatPoints, formatTime } from "@/lib/format";
import { Game, POINTS, timeBonus } from "@/lib/game";
import {
  DEFAULT_NAME,
  MAX_NAME_LENGTH,
  renameEntry,
  useRanking,
} from "@/lib/ranking";

function RankingResult({ game }: { game: Game }) {
  const ranking = useRanking();
  const position = ranking.findIndex(({ puzzleId }) => puzzleId === game.puzzleId);
  const entry = ranking[position];
  if (!entry) return null;

  if (entry.finishedAt !== game.finishedAt) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        Your first win on this puzzle is already in the ranking, so this one
        doesn&apos;t count.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="font-semibold">You are #{position + 1} in the ranking</p>
      <label className="flex w-full items-center gap-3 text-sm">
        Name
        <input
          value={entry.name}
          placeholder={DEFAULT_NAME}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => renameEntry(game.puzzleId, event.target.value)}
          className="h-10 min-w-0 flex-1 rounded-md border border-input bg-transparent px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
    </div>
  );
}

export default function GameResult() {
  const { game, restart, newRandomGame } = useSudoku();
  const [dismissed, setDismissed] = useState<number | null>(null);

  if (!game || game.finishedAt === null) return null;

  const won = game.status === "won";
  const bonuses = [
    ["Time", formatTime(game.elapsedMs)],
    ["Time bonus", `+${formatPoints(timeBonus(game.elapsedMs))}`],
    [
      "No mistakes",
      `+${formatPoints(game.mistakes === 0 ? POINTS.noMistakes : 0)}`,
    ],
  ];

  return (
    <Modal
      open={dismissed !== game.finishedAt}
      onClose={() => setDismissed(game.finishedAt)}
      title={won ? "Solved!" : "Game over"}
      delayed
    >
      {won ? (
        <>
          <p className="text-center text-4xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
            {formatPoints(game.score)}
          </p>
          <dl className="grid grid-cols-2 gap-y-1 text-sm">
            {bonuses.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <RankingResult game={game} />
        </>
      ) : (
        <p className="text-center text-muted-foreground">
          That was your third mistake. You scored {formatPoints(game.score)}{" "}
          points, but only solved puzzles enter the ranking.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          onClick={won ? () => setDismissed(game.finishedAt) : restart}
        >
          {won ? "Close" : "Try again"}
        </Button>
        <Button onClick={newRandomGame}>Play random puzzle</Button>
      </div>
    </Modal>
  );
}
