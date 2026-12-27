import type { ReactNode } from "react";

import type { ComponentExample } from "@showcase/documentation/documentation-model.js";
import { componentStories } from "@showcase/stories.js";

/**
 * Resolves one existing gallery story renderer by catalog slug.
 *
 * @param slug - Story slug recorded in the showcase story catalog.
 *
 * @throws {Error} When no gallery story matches the supplied slug.
 *
 * @returns The story renderer reused by a documentation entry.
 */
function resolveStoryRenderer(slug: string): () => ReactNode {
  const story = componentStories.find((candidate) => candidate.slug === slug);
  if (story === undefined) {
    throw new Error(
      `Showcase story "${slug}" is missing from the component story catalog.`,
    );
  }
  return story.render;
}

/**
 * Builds a live documentation example from one existing story demonstration.
 *
 * @param slug - Story slug in the gallery story catalog.
 * @param id - Stable documentation example identifier.
 * @param title - Visible example heading.
 * @param description - Scenario describing the realistic demonstration.
 * @param code - Copyable source matching the rendered story.
 * @returns A documentation example backed by the existing live story renderer.
 */
export function storyExample(
  slug: string,
  id: string,
  title: string,
  description: string,
  code: string,
): ComponentExample {
  return {
    code,
    description,
    id,
    render: resolveStoryRenderer(slug),
    title,
  };
}
