import { useSyncExternalStore } from "react";
import { RANKING_KEY, readJson, writeJson } from "@/lib/storage";

export interface RankingEntry {
  puzzleId: string;
  name: string;
  score: number;
  timeMs: number;
  mistakes: number;
  finishedAt: number;
}

export const DEFAULT_NAME = "Player";
export const MAX_NAME_LENGTH = 16;
export const VISIBLE_ENTRIES = 10;
/** More than is shown, so that a replayed puzzle is still recognised. */
const MAX_ENTRIES = 200;

const EMPTY: RankingEntry[] = [];
let cache: RankingEntry[] | null = null;
const listeners = new Set<() => void>();

function isEntry(value: unknown): value is RankingEntry {
  const entry = value as RankingEntry | null;
  return (
    typeof entry?.puzzleId === "string" &&
    typeof entry.name === "string" &&
    [entry.score, entry.timeMs, entry.mistakes, entry.finishedAt].every(
      Number.isFinite
    )
  );
}

function getSnapshot(): RankingEntry[] {
  if (cache === null) {
    const saved = readJson(RANKING_KEY);
    cache = Array.isArray(saved) ? saved.filter(isEntry) : EMPTY;
  }
  return cache;
}

function update(entries: RankingEntry[]): void {
  cache = entries;
  writeJson(RANKING_KEY, entries);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  // Another tab may have saved a result.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== RANKING_KEY && event.key !== null) return;
    cache = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Adds a result. Only the first win on each puzzle counts. */
export function insertEntry(
  entries: RankingEntry[],
  entry: RankingEntry
): RankingEntry[] {
  if (entries.some(({ puzzleId }) => puzzleId === entry.puzzleId)) return entries;
  return [...entries, entry]
    .sort(
      (a, b) =>
        b.score - a.score || a.timeMs - b.timeMs || a.finishedAt - b.finishedAt
    )
    .slice(0, MAX_ENTRIES);
}

export function recordResult(result: Omit<RankingEntry, "name">): void {
  const entries = getSnapshot();
  // Suggest the name used last time.
  const latest = entries.reduce<RankingEntry | null>(
    (last, entry) =>
      last === null || entry.finishedAt > last.finishedAt ? entry : last,
    null
  );
  const next = insertEntry(entries, {
    ...result,
    name: latest?.name || DEFAULT_NAME,
  });
  if (next !== entries) update(next);
}

export function renameEntry(puzzleId: string, name: string): void {
  update(
    getSnapshot().map((entry) =>
      entry.puzzleId === puzzleId
        ? { ...entry, name: name.slice(0, MAX_NAME_LENGTH) }
        : entry
    )
  );
}

export function useRanking(): RankingEntry[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}
