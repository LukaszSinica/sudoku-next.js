"use client";

import { useState } from "react";
import { RotateCcw, Shuffle } from "lucide-react";
import { useSudoku } from "@/app/sudokuContext";
import Modal from "@/components/modal";
import { Button } from "@/components/ui/button";
import { hasProgress, Mode, modeOf } from "@/lib/game";

const modes: { mode: Mode; label: string }[] = [
  { mode: "daily", label: "Daily" },
  { mode: "random", label: "Random" },
];

export function ModeSwitch() {
  const { game, switchMode } = useSudoku();
  const current = game && modeOf(game);

  return (
    <div role="group" aria-label="Puzzle" className="flex rounded-lg bg-muted p-1">
      {modes.map(({ mode, label }) => (
        <Button
          key={mode}
          size="sm"
          variant={mode === current ? "default" : "ghost"}
          aria-pressed={mode === current}
          disabled={!game}
          onClick={() => mode !== current && switchMode(mode)}
          className="w-24"
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

export function GameActions() {
  const { game, restart, newRandomGame } = useSudoku();
  const [pending, setPending] = useState<"restart" | "new" | null>(null);
  const isRandom = game !== null && modeOf(game) === "random";

  const run = (action: "restart" | "new") => {
    setPending(null);
    if (action === "restart") restart();
    else newRandomGame();
  };
  // Ask first only when there is something to lose.
  const request = (action: "restart" | "new") => {
    if (game?.status === "playing" && hasProgress(game)) setPending(action);
    else run(action);
  };

  return (
    <div className="flex gap-2 *:flex-1">
      <Button variant="ghost" disabled={!game} onClick={() => request("restart")}>
        <RotateCcw /> Restart
      </Button>
      {isRandom && (
        <Button variant="ghost" onClick={() => request("new")}>
          <Shuffle /> New puzzle
        </Button>
      )}
      <Modal
        open={pending !== null}
        onClose={() => setPending(null)}
        title={pending === "new" ? "Start a new puzzle?" : "Restart this puzzle?"}
      >
        <p className="text-center text-muted-foreground">
          You will lose your progress in this game.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => setPending(null)}>
            Keep playing
          </Button>
          <Button variant="destructive" onClick={() => pending && run(pending)}>
            {pending === "new" ? "New puzzle" : "Restart"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
