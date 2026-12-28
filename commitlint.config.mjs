const commitTypes = [
  "feat",
  "fix",
  "refactor",
  "perf",
  "docs",
  "test",
  "build",
  "ci",
  "chore",
  "style",
  "revert",
];

/**
 * Matches a GitHub-generated squash subject whose Conventional header fits the
 * line limit before GitHub appends its pull request number suffix.
 */
const generatedSquashSubject = /^.{1,72} \(#\d+\)$/u;

export default {
  extends: ["@commitlint/config-conventional"],
  ignores: [
    (message) => generatedSquashSubject.test(message.split(/\r?\n/u)[0] ?? ""),
  ],
  rules: {
    "type-enum": [2, "always", commitTypes],
    "type-case": [2, "always", "lower-case"],
    "scope-empty": [2, "never"],
    "scope-case": [2, "always", "lower-case"],
    "header-max-length": [2, "always", 72],
    "subject-full-stop": [2, "never", "."],
    "body-empty": [2, "never"],
    "body-max-line-length": [2, "always", 100],
    "footer-max-line-length": [2, "always", 100],
    "breaking-change-exclamation-mark": [2, "always"],
  },
};
