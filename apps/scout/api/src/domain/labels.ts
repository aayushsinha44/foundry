import type { Field, Level, Skill } from "@scout/shared";

/** The first that matches wins, so the more telling ones come first. */
const fieldRules: [Field, RegExp][] = [
  ["quality", /\b(qa|sdet|test(ing)?|quality|automation engineer)\b/i],
  ["security", /\b(security|devsecops|cryptograph\w*|identity)\b/i],
  ["blockchain", /\b(blockchain|smart contracts?|solidity|web3|crypto)\b/i],
  ["mobile", /\b(mobile|ios|android|react native|flutter)\b/i],
  ["fullstack", /\bfull[- ]?stack\b/i],
  ["frontend", /\b(front[- ]?end|ui|react|web developer)\b/i],
  ["ai", /\b(machine learning|ml|ai|llm|deep learning|computer vision|nlp|mlops)\b/i],
  ["data", /\b(data|analytics|etl)\b/i],
  ["embedded", /\b(embedded|firmware|robotics)\b/i],
  ["infrastructure", /\b(infrastructure|devops|sre|reliability|platform|cloud|kubernetes)\b/i],
  ["backend", /\b(back[- ]?end|api)\b/i],
];
export const fieldOf = (title: string): Field => fieldRules.find(([, rule]) => rule.test(title))?.[0] ?? "software";

const levelRules: [Level, RegExp][] = [
  ["principal", /\b(principal|distinguished|fellow)\b/i],
  ["staff", /(?<!\btechnical )\bstaff\b/i],
  ["lead", /\b(lead|head)\b/i],
  ["senior", /\b(senior|sr|snr|iii|iv)\b/i],
  ["internship", /\b(intern|internship|working student|apprentice)\b/i],
  ["junior", /\b(junior|jr|graduate|new grad|entry[- ]level|early career|associate|i)\b/i],
];
export const levelOf = (title: string): Level => levelRules.find(([, rule]) => rule.test(title))?.[0] ?? "unstated";

/** Names that are also words, such as Go and Swift, count only with a capital, and Go only where a language would be. */
const skillRules: Record<Skill, RegExp> = {
  python: /\bpython\b/i, java: /\bjava\b/i, javascript: /\bjavascript\b/i, typescript: /\btypescript\b/i,
  go: /\bgolang\b|\bGo\b(?=\s*[,/;.)(|]|\s+(?:and|or|developer|engineer|services|microservices|programming|backend)\b)/,
  rust: /\bRust\b/, "c++": /\bc\+\+/i, "c#": /\bc#/i, ".net": /(?<!\w)\.net\b/i, ruby: /\bruby\b/i, rails: /\brails\b/i,
  php: /\bphp\b/i, kotlin: /\bkotlin\b/i, swift: /\bSwift(UI)?\b/, scala: /\bScala\b/, elixir: /\belixir\b/i,
  react: /\bReact(\.?js)?\b(?! Native)/, "react-native": /\breact native\b/i, vue: /\bvue(\.?js)?\b/i, angular: /\bangular\b/i,
  nextjs: /\bnext\.?js\b/i, node: /\bnode\.?js\b/i, django: /\bdjango\b/i, spring: /\bSpring (Boot|Framework|MVC|Cloud)\b/i,
  graphql: /\bgraphql\b/i, postgres: /\bpostgres(ql)?\b/i, mysql: /\bmysql\b/i, mongodb: /\bmongo(db)?\b/i, redis: /\bredis\b/i,
  kafka: /\bkafka\b/i, spark: /\b(apache spark|pyspark|Spark(?= ?[,/;.)]))/, airflow: /\bairflow\b/i, snowflake: /\bsnowflake\b/i,
  dbt: /\bdbt\b/, kubernetes: /\b(kubernetes|k8s)\b/i, docker: /\bdocker\b/i, terraform: /\bterraform\b/i,
  aws: /\b(aws|amazon web services)\b/i, gcp: /\b(gcp|google cloud)\b/i, azure: /\bazure\b/i, linux: /\blinux\b/i,
  pytorch: /\bpytorch\b/i, tensorflow: /\btensorflow\b/i, llm: /\b(llms?|large language models?)\b/i, solidity: /\bsolidity\b/i,
};
export const skillsIn = (text: string) =>
  (Object.keys(skillRules) as Skill[]).filter((skill) => skillRules[skill].test(text));
