import { expect, test } from "vitest";
import { fieldOf, levelOf, skillsIn } from "../src/domain/labels";
import { placesIn } from "../src/domain/places";
import { isSoftware, saysRemote } from "../src/domain/software-job";

test("tells software jobs from others", () => {
  for (const title of ["Senior Backend Engineer", "Engineer, Data Platform", "Full-Stack Developer", "SRE", "C++ Developer", "Member of Technical Staff"])
    expect(isSoftware(title), title).toBe(true);
  for (const title of ["Sales Engineer, Cloud", "Data Center Engineer", "Mechanical Engineer", "Product Manager", "Business Developer"])
    expect(isSoftware(title), title).toBe(false);
});

test("reads whether a job is remote from its place", () => {
  expect(saysRemote("Remote, Netherlands")).toBe(true);
  expect(saysRemote("Hybrid / Remote - London")).toBe(false);
  expect(saysRemote("Berlin")).toBe(false);
});

test.each([
  ["Remote - US", ["US"]],
  ["Berkeley, CA", ["US"]],
  ["Toronto, ON or Remote, Canada", ["CA"]],
  ["Berlin, DE", ["DE"]],
  ["Santa Fe, New Mexico", ["US"]],
  ["South Africa", ["ZA"]],
  ["Atlanta, Georgia", ["US"]],
  ["Georgia", ["GE"]],
  ["Remote (Bengaluru, India)", ["IN"]],
  ["EMEA", ["europe", "middle-east", "africa"]],
  ["Türkiye, Remote", ["TR"]],
  ["Anywhere in Spain", ["ES"]],
  ["Work from anywhere", ["worldwide"]],
  ["Remote, Global", ["worldwide"]],
  ["Remote-NAMER", ["north-america"]],
  ["IND, Remote", ["IN"]],
  ["Remote", []],
  ["Join us, remote", []],
])("%s is open to %j", (text, places) => expect(placesIn(text)).toEqual(places));

test.each([
  ["Senior Staff Frontend Engineer", "frontend", "staff"],
  ["Member of Technical Staff, ML", "ai", "unstated"],
  ["Junior QA Engineer, Backend", "quality", "junior"],
  ["Software Engineer Intern", "software", "internship"],
  ["Principal Site Reliability Engineer", "infrastructure", "principal"],
])("%s is %s and %s", (title, field, level) => expect([fieldOf(title), levelOf(title)]).toEqual([field, level]));

test("skills that are also words count only as skills", () => {
  expect(skillsIn("Go, React Native and C++. Java")).toEqual(["java", "go", "c++", "react-native"]);
  expect(skillsIn("Go to market, react fast, swift answers, JavaScript")).toEqual(["javascript"]);
});
