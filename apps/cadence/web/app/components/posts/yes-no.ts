/** The options of a question that must be answered. */
export const yesNo = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

export const answerOf = (value: boolean | null | undefined) => (value === null || value === undefined ? undefined : value ? "yes" : "no");
