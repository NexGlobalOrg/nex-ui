import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

describe("release workflow", () => {
  it("builds and verifies the package on the publishing runner", async () => {
    const workflow = parse(
      await readFile(".github/workflows/release.yml", "utf8"),
    );
    const verification = workflow.jobs.verify.steps
      .map((step) => step.run)
      .filter(Boolean);
    const publish = workflow.jobs.publish;
    const commands = publish.steps.map((step) => step.run).filter(Boolean);

    expect(verification).toContain("pnpm implementation:validate");
    expect(verification).toContain("pnpm quality");
    expect(verification).toContain(
      "node -e \"if ('v' + require('./package.json').version !== process.env.GITHUB_REF_NAME) process.exit(1)\"",
    );
    expect(publish.needs).toBe("verify");
    expect(commands.indexOf("pnpm build")).toBeGreaterThanOrEqual(0);
    expect(commands.indexOf("pnpm package:verify")).toBeGreaterThan(
      commands.indexOf("pnpm build"),
    );
    expect(
      commands.indexOf("pnpm publish --no-git-checks --access public"),
    ).toBeGreaterThan(commands.indexOf("pnpm package:verify"));
  });
});
