import { memo } from "react";
import { cn } from "@/lib/utils";
import { colOf, rowOf, sudokuNumbers } from "@/utils/generateBoard";

interface CellProps {
  index: number;
  onSelect: (index: number) => void;
  value?: number;
  notes?: number;
  kind?: "given" | "entered" | "wrong";
  isSelected?: boolean;
  isPeer?: boolean;
  isSameValue?: boolean;
  isTabStop?: boolean;
  isWon?: boolean;
  /** Changes for each move that completes a unit with this cell. */
  flashId?: number;
  flashDistance?: number;
}

/** Takes only plain values, so memo skips the cells a move doesn't change. */
export default memo(function Cell({
  index,
  onSelect,
  value = 0,
  notes = 0,
  kind = "entered",
  isSelected,
  isPeer,
  isSameValue,
  isTabStop,
  isWon,
  flashId,
  flashDistance = 0,
}: CellProps) {
  const row = rowOf(index);
  const col = colOf(index);
  const wave = `${(row + col) * 45}ms`;
  const content =
    value !== 0 ? `${value}${kind === "entered" ? "" : `, ${kind}`}` : "empty";

  return (
    <button
      type="button"
      role="gridcell"
      data-index={index}
      aria-label={`Row ${row + 1}, column ${col + 1}, ${content}`}
      aria-selected={!!isSelected}
      tabIndex={isTabStop ? 0 : -1}
      onClick={() => onSelect(index)}
      className={cn(
        "relative flex min-h-0 min-w-0 cursor-pointer touch-manipulation select-none items-center justify-center border-zinc-200 text-xl tabular-nums outline-none transition-colors duration-150 sm:text-2xl dark:border-zinc-800",
        "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
        col !== 8 && "border-r",
        row !== 8 && "border-b",
        (col === 2 || col === 5) && "border-r-2 border-r-zinc-500 dark:border-r-zinc-500",
        (row === 2 || row === 5) && "border-b-2 border-b-zinc-500 dark:border-b-zinc-500",
        kind === "given" && "font-bold text-zinc-900 dark:text-zinc-100",
        kind === "entered" && "text-blue-600 dark:text-blue-400",
        kind === "wrong" && "text-red-600 dark:text-red-400",
        !isSelected && !isSameValue && "hover:bg-zinc-100 dark:hover:bg-zinc-800",
        isPeer && "bg-zinc-100 dark:bg-zinc-900",
        isSameValue && "bg-blue-100 dark:bg-blue-950",
        kind === "wrong" && "bg-red-100 dark:bg-red-950",
        isSelected && "bg-blue-200 ring-2 ring-inset ring-blue-500 dark:bg-blue-900"
      )}
    >
      {flashId !== undefined && (
        <span
          key={flashId}
          aria-hidden
          className="animate-cell-flash pointer-events-none absolute inset-0 bg-emerald-400"
          style={{ animationDelay: `${flashDistance * 40}ms` }}
        />
      )}
      {value !== 0 ? (
        <span
          // A new key replays the animation when the digit changes.
          key={`${value}-${isWon}`}
          className={cn(
            "relative",
            isWon
              ? "animate-cell-wave"
              : kind === "wrong"
                ? "animate-cell-shake"
                : "animate-cell-pop"
          )}
          style={
            isWon || kind === "given" ? { animationDelay: wave } : undefined
          }
        >
          {value}
        </span>
      ) : (
        notes !== 0 && (
          <span
            aria-hidden
            className="absolute inset-0.5 grid grid-cols-3 grid-rows-3 place-items-center text-[0.55rem] leading-none text-zinc-500 sm:text-xs dark:text-zinc-400"
          >
            {sudokuNumbers.map((digit) => (
              <span key={digit}>{notes & (1 << digit) ? digit : ""}</span>
            ))}
          </span>
        )
      )}
    </button>
  );
});
