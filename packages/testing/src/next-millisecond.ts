/**
 * Waits for the clock to move on, under a millisecond. Lists are ordered by when things were made, and tests are
 * fast enough to make two in the same millisecond, which no person does.
 */
export function nextMillisecond() {
  const now = Date.now();
  while (Date.now() === now);
}
