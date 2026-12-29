import Board from "@/components/board";
import { GameActions, ModeSwitch } from "@/components/gameControls";
import GameResult from "@/components/gameResult";
import GameStats from "@/components/gameStats";
import Keyboard from "@/components/keyboard";
import Ranking from "@/components/ranking";
import { ThemeToggle } from "@/components/themeToggle";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 p-4 md:max-w-3xl md:justify-center md:gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl">Sudoku</h1>
        <div className="flex gap-1">
          <Ranking />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-col items-center gap-4 md:flex-row md:items-start md:gap-8">
        <div className="contents md:order-2 md:flex md:flex-1 md:flex-col md:items-center md:gap-4">
          <ModeSwitch />
          <GameStats />
          <div className="order-1 w-full md:order-none">
            <Keyboard />
          </div>
          <div className="order-2 md:order-none">
            <GameActions />
          </div>
        </div>
        <Board />
      </div>

      <p className="hidden text-center text-sm text-muted-foreground md:block">
        Arrow keys move, 1-9 fill a cell, N switches notes, Backspace erases
      </p>
      <GameResult />
    </main>
  );
}
