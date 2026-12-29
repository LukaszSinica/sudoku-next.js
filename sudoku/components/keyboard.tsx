"use client";

import { Eraser, Pencil } from "lucide-react";
import { useSudoku } from "@/app/sudokuContext";
import { Button } from "@/components/ui/button";
import { isSolved } from "@/lib/game";
import { sudokuNumbers } from "@/utils/generateBoard";

export default function Keyboard() {
  const { game, enterDigit, erase, toggleNotes } = useSudoku();
  const disabled = game?.status !== "playing";
  const notesMode = game?.notesMode ?? false;

  const remaining = Array<number>(10).fill(9);
  game?.values.forEach((value, i) => {
    if (isSolved(game, i)) remaining[value]--;
  });

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="grid grid-cols-9 gap-1 md:grid-cols-3 md:gap-2">
        {sudokuNumbers.map((digit) => (
          <Button
            key={digit}
            variant="secondary"
            onClick={() => enterDigit(digit)}
            disabled={disabled || remaining[digit] === 0}
            aria-label={`${digit}, ${remaining[digit]} left`}
            className="h-14 touch-manipulation flex-col gap-0 px-0 active:scale-90 md:h-16"
          >
            <span className="text-xl font-bold leading-tight">{digit}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {game ? remaining[digit] : ""}
            </span>
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant={notesMode ? "default" : "outline"}
          aria-pressed={notesMode}
          onClick={toggleNotes}
          disabled={disabled}
          className="h-11"
        >
          <Pencil /> Notes {notesMode ? "on" : "off"}
        </Button>
        <Button
          variant="outline"
          onClick={erase}
          disabled={disabled}
          className="h-11"
        >
          <Eraser /> Erase
        </Button>
      </div>
    </div>
  );
}
