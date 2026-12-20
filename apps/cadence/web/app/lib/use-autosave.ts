import { useEffect, useRef, useState } from "react";

/** Waits for a pause in typing. */
const PAUSE_MS = 800;

export type SaveState = "saved" | "saving" | "failed";

/**
 * Saves what changes after a pause, one save at a time so that an older one never lands last, and at once when
 * leaving the page. `save` says whether it worked: what did not is kept, for the next change or `retry`.
 */
export function useAutosave(save: (value: string, leaving: boolean) => Promise<boolean>) {
  const [state, setState] = useState<SaveState>("saved");
  const unsaved = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const last = useRef(Promise.resolve());
  const latest = useRef(save);
  latest.current = save;

  const send = async (leaving: boolean) => {
    const value = unsaved.current;
    if (value === null) return;
    unsaved.current = null;
    const worked = await latest.current(value, leaving).catch(() => false);
    if (!worked) unsaved.current ??= value;
    setState(!worked ? "failed" : unsaved.current === null ? "saved" : "saving");
  };

  const flush = () => {
    clearTimeout(timer.current);
    last.current = last.current.then(() => send(false));
  };

  const change = (value: string) => {
    unsaved.current = value;
    setState("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, PAUSE_MS);
  };

  useEffect(() => {
    const leave = () => {
      clearTimeout(timer.current);
      void send(true);
    };
    const hide = () => document.visibilityState === "hidden" && leave();
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      leave();
    };
  }, []);

  return { state, change, retry: flush };
}
