import { useSyncExternalStore } from "react";

/** The best result in a lesson, and when it was first passed. */
export type Result = { correct: number; total: number; passedAt?: string };
/** By language and lesson, as `kn/vowels-1`. */
export type Progress = Record<string, Result>;

const KEY = "lipi.progress.v1";
const PASS = 0.7;
const NONE: Progress = {};

/** Where progress is kept: this device. With accounts, this file is the only one to change. */
let current: Progress | undefined;
const listeners = new Set<() => void>();

function read(): Progress {
  try {
    return (current ??= JSON.parse(localStorage.getItem(KEY) ?? "{}") as Progress);
  } catch {
    return (current = NONE);
  }
}

function subscribe(listener: () => void) {
  const reload = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", reload);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", reload);
  };
}

export const progressKey = (language: { code: string }, lesson: { id: string }) => `${language.code}/${lesson.id}`;

export const isPass = ({ correct, total }: Result) => correct / total >= PASS;

export function saveResult(key: string, result: Result) {
  const before = read()[key];
  const best = before && before.correct / before.total > result.correct / result.total ? before : result;
  const passedAt = before?.passedAt ?? (isPass(result) ? new Date().toISOString() : undefined);
  current = { ...read(), [key]: { ...best, passedAt } };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage is full or off: progress lasts until the page closes.
  }
  for (const listener of listeners) listener();
}

/** Empty in the HTML built ahead of time, then what this device has. */
export const useProgress = () => useSyncExternalStore(subscribe, read, () => NONE);
