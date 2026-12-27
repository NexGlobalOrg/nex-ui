import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import postcss, { type AtRule, type Declaration, type Rule } from "postcss";
import { expect, it } from "vitest";

/**
 * Parses the shared motion stylesheet to verify reveal behavior and fallback.
 *
 * @returns The stylesheet's parsed rule tree.
 */
function readMotionStyles() {
  return postcss.parse(readFileSync(resolve("src/motion/motion.css"), "utf8"));
}

it("defines reveal keyframes outside motion preference media queries", () => {
  const stylesheet = readMotionStyles();
  const keyframes = stylesheet.nodes.find(
    (node): node is AtRule =>
      node.type === "atrule" && node.name === "keyframes",
  );
  expect(keyframes).toBeDefined();
  expect(keyframes?.parent?.type).toBe("root");

  const bodyRule = stylesheet.nodes.find(
    (node): node is Rule =>
      node.type === "rule" && node.selector === ".nexMotionReveal",
  );
  const animation = bodyRule?.nodes.find(
    (node): node is Declaration =>
      node.type === "decl" && node.prop === "animation",
  );
  expect(animation?.value.split(/\s+/)[0]).toBe(keyframes?.params);
});

it("disables the shared reveal for the system reduced-motion preference", () => {
  const stylesheet = readMotionStyles();
  const reducedMotion = stylesheet.nodes.find(
    (node): node is AtRule =>
      node.type === "atrule" &&
      node.name === "media" &&
      node.params === "(prefers-reduced-motion: reduce)",
  );
  const bodyRule = reducedMotion?.nodes?.find(
    (node): node is Rule =>
      node.type === "rule" && node.selectors.includes(".nexMotionReveal"),
  );
  const animation = bodyRule?.nodes.find(
    (node): node is Declaration =>
      node.type === "decl" && node.prop === "animation",
  );
  expect(animation?.value).toBe("none");
});
