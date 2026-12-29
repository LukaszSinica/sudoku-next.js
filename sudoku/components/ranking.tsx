"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import Modal from "@/components/modal";
import { Button } from "@/components/ui/button";
import { formatPoints, formatTime } from "@/lib/format";
import { DEFAULT_NAME, useRanking, VISIBLE_ENTRIES } from "@/lib/ranking";
import { cn } from "@/lib/utils";

const medals = [
  "bg-amber-400 text-amber-950",
  "bg-zinc-300 text-zinc-900",
  "bg-orange-400 text-orange-950",
];

export default function Ranking() {
  const [open, setOpen] = useState(false);
  const ranking = useRanking();

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Ranking"
        title="Ranking"
      >
        <Trophy className="size-5" />
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Ranking">
        {ranking.length === 0 ? (
          <p className="text-center text-muted-foreground">
            No results yet. Solve a puzzle to get on the list.
          </p>
        ) : (
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="pb-2 text-left font-normal">#</th>
                <th className="pb-2 text-left font-normal">Name</th>
                <th className="pb-2 text-right font-normal">Time</th>
                <th className="pb-2 text-right font-normal">Date</th>
                <th className="pb-2 text-right font-normal">Score</th>
              </tr>
            </thead>
            <tbody>
              {ranking.slice(0, VISIBLE_ENTRIES).map((entry, i) => (
                <tr
                  key={entry.puzzleId}
                  className="animate-row-in border-t"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <td className="py-2">
                    <span
                      className={cn(
                        "inline-flex size-6 items-center justify-center rounded-full text-xs font-bold",
                        medals[i]
                      )}
                    >
                      {i + 1}
                    </span>
                  </td>
                  <td className="max-w-32 truncate py-2">
                    {entry.name.trim() || DEFAULT_NAME}
                  </td>
                  <td className="py-2 text-right">{formatTime(entry.timeMs)}</td>
                  <td className="py-2 text-right">
                    {new Date(entry.finishedAt).toLocaleDateString(undefined, {
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </td>
                  <td className="py-2 text-right font-semibold">
                    {formatPoints(entry.score)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Button variant="outline" onClick={() => setOpen(false)}>
          Close
        </Button>
      </Modal>
    </>
  );
}
