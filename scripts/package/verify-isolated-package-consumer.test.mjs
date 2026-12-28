import { describe, expect, it } from "vitest";

import { readRegistryVersion } from "./verify-isolated-package-consumer.mjs";

describe("consumer registry verification arguments", () => {
  it("returns the published version requested with --registry", () => {
    expect(readRegistryVersion(["--registry", "0.13.1"])).toBe("0.13.1");
    expect(readRegistryVersion(["--registry", "0.14.0-rc.1"])).toBe(
      "0.14.0-rc.1",
    );
  });

  it("keeps packed verification when no registry flag is supplied", () => {
    expect(readRegistryVersion([])).toBeUndefined();
  });

  it("rejects a registry flag without a version value", () => {
    expect(() => readRegistryVersion(["--registry"])).toThrow(
      "--registry requires a published package version.",
    );
    expect(() => readRegistryVersion(["--registry", "--other"])).toThrow(
      "--registry requires a published package version.",
    );
  });
});
