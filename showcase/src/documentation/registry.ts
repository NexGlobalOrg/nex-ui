import { actionsDocs } from "@showcase/documentation/actions.js";
import { dataDisplayDocs } from "@showcase/documentation/data-display.js";
import { feedbackDocs } from "@showcase/documentation/feedback.js";
import { foundationsDocs } from "@showcase/documentation/foundations.js";
import { inputsDocs } from "@showcase/documentation/inputs.js";
import { layoutDocs } from "@showcase/documentation/layout.js";
import { motionDocs } from "@showcase/documentation/motion.js";
import { overlaysDocs } from "@showcase/documentation/overlays.js";
import type { ComponentDocumentation } from "@showcase/documentation/documentation-model.js";
import { showcaseCategories } from "@showcase/documentation/documentation-model.js";

/**
 * Ordered documentation entries for every exported public UI component.
 *
 * @remarks
 * Entries are grouped by canonical category order while preserving the order
 * authored inside each category module.
 */
export const componentDocumentations: readonly ComponentDocumentation[] =
  showcaseCategories.flatMap((category) =>
    [
      ...foundationsDocs,
      ...actionsDocs,
      ...inputsDocs,
      ...dataDisplayDocs,
      ...layoutDocs,
      ...feedbackDocs,
      ...overlaysDocs,
      ...motionDocs,
    ].filter((doc) => doc.category === category.id),
  );
