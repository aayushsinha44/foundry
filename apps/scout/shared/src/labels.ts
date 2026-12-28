/** What a job is about, worked out from its title. */
export const fields = {
  software: "Software (general)",
  backend: "Backend",
  frontend: "Frontend",
  fullstack: "Full stack",
  mobile: "Mobile",
  data: "Data",
  ai: "AI and machine learning",
  infrastructure: "Infrastructure",
  security: "Security",
  embedded: "Embedded",
  quality: "Testing",
  blockchain: "Blockchain",
} as const;
export type Field = keyof typeof fields;

/** How senior a job is, from its title. Most that do not say are for some years of experience. */
export const levels = {
  internship: "Internship",
  junior: "Junior",
  unstated: "Not stated",
  senior: "Senior",
  staff: "Staff",
  principal: "Principal",
  lead: "Lead",
} as const;
export type Level = keyof typeof levels;

/** What a job's title or description asks for. */
export const skills = {
  python: "Python", java: "Java", javascript: "JavaScript", typescript: "TypeScript", go: "Go", rust: "Rust",
  "c++": "C++", "c#": "C#", ".net": ".NET", ruby: "Ruby", rails: "Rails", php: "PHP", kotlin: "Kotlin",
  swift: "Swift", scala: "Scala", elixir: "Elixir", react: "React", "react-native": "React Native", vue: "Vue",
  angular: "Angular", nextjs: "Next.js", node: "Node.js", django: "Django", spring: "Spring", graphql: "GraphQL",
  postgres: "PostgreSQL", mysql: "MySQL", mongodb: "MongoDB", redis: "Redis", kafka: "Kafka", spark: "Spark",
  airflow: "Airflow", snowflake: "Snowflake", dbt: "dbt", kubernetes: "Kubernetes", docker: "Docker",
  terraform: "Terraform", aws: "AWS", gcp: "Google Cloud", azure: "Azure", linux: "Linux", pytorch: "PyTorch",
  tensorflow: "TensorFlow", llm: "LLMs", solidity: "Solidity",
} as const;
export type Skill = keyof typeof skills;

export const keysOf = <K extends string>(labels: Record<K, unknown>) => Object.keys(labels) as [K, ...K[]];
