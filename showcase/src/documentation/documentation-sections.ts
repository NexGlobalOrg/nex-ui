/**
 * Canonical section titles shared by the component documentation template and
 * the generated documentation search index.
 */
export const documentationSectionTitles = {
  /** Top-level overview section heading. */
  overview: "Overview",
  /** Purpose guidance heading. */
  purpose: "Purpose",
  /** Recommended usage heading. */
  whenToUse: "When to use",
  /** Avoidance guidance heading. */
  whenNotToUse: "When not to use",
  /** Import code block heading. */
  import: "Import",
  /** Live examples heading. */
  examples: "Examples",
  /** Variants, sizes, and states metadata heading. */
  variantsSizesAndStates: "Variants, sizes, and states",
  /** Playground primary section heading. */
  playground: "Playground",
  /** API primary section heading. */
  api: "API",
  /** Declared properties table heading. */
  properties: "Properties",
  /** Callback properties table heading. */
  callbacks: "Callbacks",
  /** Exported TypeScript types heading. */
  exportedTypes: "Exported types",
  /** Technical contracts heading. */
  technicalContracts: "Technical contracts",
  /** Keyboard interaction disclosure heading. */
  keyboardInteraction: "Keyboard interaction",
  /** Accessibility considerations disclosure heading. */
  accessibilityConsiderations: "Accessibility considerations",
  /** Responsive behavior disclosure heading. */
  responsiveBehavior: "Responsive behavior",
  /** Theme compatibility disclosure heading. */
  themeCompatibility: "Theme compatibility",
  /** Motion behavior disclosure heading. */
  motionBehavior: "Motion behavior",
  /** Composition patterns disclosure heading. */
  compositionPatterns: "Composition patterns",
  /** Implementation mistakes disclosure heading. */
  implementationMistakes: "Implementation mistakes",
} as const;

/**
 * Stable keys for canonical component documentation section titles.
 */
export type DocumentationSectionKey = keyof typeof documentationSectionTitles;
