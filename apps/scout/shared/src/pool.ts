/** Runs a task for each item, a few at once, and returns the results in the order of the items. */
export async function pool<T, R>(items: readonly T[], atOnce: number, task: (item: T) => Promise<R>) {
  const results: R[] = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await task(items[i]!);
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
  return results;
}
