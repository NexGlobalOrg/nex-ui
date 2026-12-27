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
 * Matches the automated dependency subject format produced by Dependabot.
 *
 * @remarks
 * Only the automated dependency policy validator may rely on this shape; it
 * also constrains the changed files and is documented in the dependency
 * registry.
 */
const automatedDependencySubject = /^build\(deps(?:-dev)?\): (?:Bump|bump) \S/u;

export default {
  extends: ["@commitlint/config-conventional"],
  ignores: [
    (message) =>
      automatedDependencySubject.test(message.split(/\r?\n/u)[0] ?? ""),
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
