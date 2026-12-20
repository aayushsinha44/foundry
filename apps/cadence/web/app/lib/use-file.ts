import { useState } from "react";
import { useParams } from "react-router";
import { discard } from "./upload";

type File = { id: string; url: string };

/**
 * One file of a form, such as its video, while it is uploaded. A file replaced before the post is
 * saved is thrown away. `saved` is the post's own, which is only thrown away when the post is saved.
 */
export function useFile<T extends File>(saved: T | null) {
  const { spaceId = "" } = useParams();
  const [file, setFile] = useState(saved);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string>();

  const replace = (next: T | null) => {
    if (file && file.id !== saved?.id) discard(spaceId, file.id);
    setFile(next);
  };

  const start = async (send: (onProgress: (ratio: number) => void, spaceId: string) => Promise<T>) => {
    setError(undefined);
    setProgress(0);
    try {
      replace(await send(setProgress, spaceId));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    } finally {
      setProgress(null);
    }
  };

  return { file, progress, error, start, clear: () => replace(null) };
}
