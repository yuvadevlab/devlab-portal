import type { UserConfig } from "@commitlint/types";

const config: UserConfig = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "perf",
        "refactor",
        "style",
        "test",
        "docs",
        "build",
        "ci",
        "chore",
        "revert",
      ],
    ],
    "type-case": [2, "always", "lower-case"],
    "type-empty": [2, "never"],
    "scope-empty": [2, "never"],
    "scope-case": [2, "always", "kebab-case"],
    "scope-enum": [
      1,
      "always",
      [
        "api",
        "web",
        "prisma",
        "auth",
        "redis",
        "keys",
        "audit",
        "apps",
        "ui",
        "deps",
        "ci",
        "docs",
        "workspace",
        "tools",
      ],
    ],
    "subject-empty": [2, "never"],
    "subject-min-length": [2, "always", 8],
    "subject-max-length": [2, "always", 100],
    "header-max-length": [2, "always", 120],
  },
  ignores: [
    (message) =>
      message.includes("promote dev to main") ||
      message.includes("reverse merge main into dev") ||
      message.startsWith("chore(sync):") ||
      message.startsWith("chore(release):") ||
      message.startsWith("Merge branch"),
  ],
};

export default config;
