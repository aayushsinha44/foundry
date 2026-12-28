import { vi } from "vitest";

type Answer = { status?: number; body?: unknown };

/** Answers for the job sites, by a part of the address. What is not named is a 404. Gives the addresses asked. */
export function fakeSites(answers: Record<string, Answer | (() => Answer)>) {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (input: string) => {
    asked.push(input);
    // The longest, so that a job's address is not taken for its board's.
    const key = Object.keys(answers).filter((part) => input.includes(part)).sort((a, b) => b.length - a.length)[0];
    const answer = key === undefined ? { status: 404 } : answers[key]!;
    const { status = 200, body = {} } = typeof answer === "function" ? answer() : answer;
    return Response.json(body, { status });
  });
  return asked;
}

export const ashbyJob = (id: string, title: string, more: object = {}) => ({
  id, title, jobUrl: `https://jobs.ashbyhq.com/x/${id}`, location: "Remote - India", isListed: true, isRemote: true, workplaceType: "Remote",
  publishedAt: "2026-12-01T00:00:00Z", descriptionPlain: "We use Go, React and Postgres.", ...more,
});
