import { expect, test } from "vitest";
import { boardOf } from "@scout/shared/board";
import type { Company } from "../src/company.ts";
import { merge } from "../src/merge.ts";
import { parsePost } from "../src/sources/hacker-news.ts";
import { parseCompanies } from "../src/sources/remote-jobs.ts";

test("finds the job board in a link", () => {
  expect(boardOf("https://boards.greenhouse.io/acme/jobs/1")).toEqual({ site: "greenhouse", slug: "acme" });
  expect(boardOf("https://boards.greenhouse.io/embed/job_board?for=acme")).toEqual({ site: "greenhouse", slug: "acme" });
  expect(boardOf("https://jobs.lever.co/acme/1/apply")).toEqual({ site: "lever", slug: "acme" });
  expect(boardOf("https://jobs.ashbyhq.com/Acme%20Labs?utm_source=hn")).toEqual({ site: "ashby", slug: "Acme Labs" });
  expect(boardOf("https://acme.com/careers")).toBeUndefined();
});

test("reads a Hacker News post", () => {
  const post =
    'Acme &amp; Co (YC S21) (<a href="https:&#x2F;&#x2F;acme.com">https:&#x2F;&#x2F;acme.com</a>) | Engineer | Remote<p>Apply: <a href="https:&#x2F;&#x2F;jobs.lever.co&#x2F;acme&#x2F;1">x</a>';
  expect(parsePost(post)).toEqual({
    name: "Acme & Co",
    website: "https://acme.com",
    board: { site: "lever", slug: "acme" },
    sources: ["hacker-news"],
  });
  expect(parsePost('Acme | Remote<p><a href="https://blog.com/x">x</a> <a href="https://acme.dev/jobs">y</a>')?.website).toBe("https://acme.dev/jobs");
  expect(parsePost("Is this still open?")).toBeUndefined();
  expect(parsePost("Senior Software Engineer | Remote")).toBeUndefined();
});

test("reads the front matter of remote-jobs", () => {
  const file = '---\ntitle: "Acme"\nslug: acme\nwebsite: https://acme.com/\ncareers_url: https://jobs.lever.co/acme\n---\n\n## Company blurb\n';
  expect(parseCompanies(file + file.replace("Acme", "Other"))).toMatchObject([
    { name: "Acme", website: "https://acme.com/", board: { site: "lever", slug: "acme" } },
    { name: "Other" },
  ]);
});

test("joins the same company, and keeps namesakes apart", () => {
  const entry = (name: string, website: string | undefined, source: Company["sources"][number]): Company => ({
    name,
    website,
    sources: [source],
  });
  const companies = merge([
    entry("Acme", "https://www.acme.com/", "remote-jobs"),
    entry("Acme Inc", "https://acme.com", "yc"),
    entry("ACME", undefined, "hacker-news"),
    entry("Acme", "https://acme.dev", "yc"),
  ]);
  expect(companies.map(({ sources }) => sources)).toEqual([["remote-jobs", "yc", "hacker-news"], ["yc"]]);
});
