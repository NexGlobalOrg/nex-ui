import type { ReactNode } from "react";

import { DocumentationCodeBlock } from "@showcase/documentation/code-block.js";
import { getShowcaseGuide, type ShowcaseGuideId } from "@showcase/routing.js";

/**
 * Renders one paragraph inside a guide section.
 *
 * @param props - Paragraph text content.
 * @returns Styled guide paragraph.
 */
function GuideText({
  children,
}: {
  /** Paragraph content rendered as documentation body text. */
  readonly children: ReactNode;
}): ReactNode {
  return <p className="showcaseDocText">{children}</p>;
}

/**
 * Renders one bulleted guidance list inside a guide section.
 *
 * @param props - List items in display order.
 * @returns Styled guide list.
 */
function GuideList({
  items,
}: {
  /** List items rendered in display order. */
  readonly items: readonly string[];
}): ReactNode {
  return (
    <ul className="showcaseDocList">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * Renders one titled guide section.
 *
 * @param props - Section heading and section content.
 * @returns A guide content section with a level-two heading.
 */
function GuideSection({
  children,
  title,
}: {
  /** Guide section content rendered inside the shared document body. */
  readonly children: ReactNode;
  /** Visible section heading. */
  readonly title: string;
}): ReactNode {
  return (
    <section className="showcaseDocSection">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/**
 * Renders the shared guide page frame with a page-level heading.
 *
 * @param props - Guide identifier, summary, and guide sections.
 * @returns The complete guide page.
 */
function GuideArticle({
  children,
  guideId,
}: {
  /** Guide sections rendered inside the shared document body. */
  readonly children: ReactNode;
  /** Canonical guide identifier used to resolve title and description. */
  readonly guideId: ShowcaseGuideId;
}): ReactNode {
  const guide = getShowcaseGuide(guideId);
  if (guide === undefined) {
    return null;
  }
  return (
    <article className="showcaseDoc">
      <header className="showcaseDocHeader">
        <p className="showcaseDocCategory">Guide</p>
        <h1>{guide.label}</h1>
        <p className="showcaseDocSummary">{guide.description}</p>
      </header>
      {children}
    </article>
  );
}

/**
 * Renders the Getting started guide content.
 *
 * @returns Adoption guidance for the package.
 */
export function GettingStartedGuide(): ReactNode {
  return (
    <GuideArticle guideId="getting-started">
      <GuideSection title="Adopt the package">
        <GuideText>
          Nex UI is an independent React component package. Install it with its
          React peer dependencies, import the stylesheet once at the application
          root, and wrap the application in a theme provider.
        </GuideText>
        <DocumentationCodeBlock
          code={`import { Button, ThemeProvider } from "@nexglobalorg/nex-ui";
import "@nexglobalorg/nex-ui/styles.css";

export function App() {
  return (
    <ThemeProvider defaultMode="system">
      <Button>Create envelope</Button>
    </ThemeProvider>
  );
}`}
          filename="App.tsx"
          label="Getting started example"
          language="tsx"
          showLineNumbers
        />
      </GuideSection>
      <GuideSection title="Theme the application">
        <GuideText>
          ThemeProvider establishes light, dark, or system mode on the document
          root. Components consume semantic tokens, so every page follows the
          active theme without mode-specific component styles.
        </GuideText>
      </GuideSection>
      <GuideSection title="Browse components">
        <GuideText>
          Every public component has its own documentation page in the
          Components section, including live examples, interactive property
          controls, and generated TypeScript properties.
        </GuideText>
        <GuideList
          items={[
            "Choose a category in the sidebar to compare related components.",
            "Open a component page directly to review behavior, keyboard support, and states.",
            "Read the Composition patterns guide before building product layouts.",
          ]}
        />
      </GuideSection>
    </GuideArticle>
  );
}

/**
 * Renders the Installation guide content.
 *
 * @returns Installation and setup instructions.
 */
export function InstallationGuide(): ReactNode {
  return (
    <GuideArticle guideId="installation">
      <GuideSection title="Install the package">
        <GuideText>
          Install the package from the configured registry with the React
          runtime. React and React DOM 18.3 or newer are peer dependencies.
        </GuideText>
        <DocumentationCodeBlock
          code={`pnpm add @nexglobalorg/nex-ui`}
          label="Install command"
          language="bash"
        />
      </GuideSection>
      <GuideSection title="Import the stylesheet">
        <GuideText>
          The package ships ESM, TypeScript declarations, and one stylesheet
          entry point. Import the stylesheet once in the application entry so
          tokens, component styles, and motion rules are available everywhere.
        </GuideText>
        <DocumentationCodeBlock
          code={`import "@nexglobalorg/nex-ui/styles.css";`}
          filename="src/main.ts"
          label="Stylesheet import"
          language="typescript"
        />
      </GuideSection>
      <GuideSection title="Use public exports only">
        <GuideText>
          Import components, types, and theme helpers from the package root or
          the documented subpath exports. Private component paths are not part
          of the public contract.
        </GuideText>
        <GuideList
          items={[
            "Keep product workflows, translations, and domain state in the consuming application.",
            "Isolate third-party generic libraries behind package adapters.",
            "Validate light, dark, and system themes after upgrading.",
          ]}
        />
      </GuideSection>
    </GuideArticle>
  );
}

/**
 * Renders the Design tokens guide content.
 *
 * @returns Token hierarchy and customization guidance.
 */
export function DesignTokensGuide(): ReactNode {
  return (
    <GuideArticle guideId="design-tokens">
      <GuideSection title="Token hierarchy">
        <GuideText>
          Tokens live in the package token layer and use the nex namespace.
          Primitive values for typography, spacing, radii, motion, and focus
          feed semantic roles such as surfaces, borders, text, and accents.
          Component styles consume those semantic roles only.
        </GuideText>
      </GuideSection>
      <GuideSection title="Semantic color roles">
        <GuideText>
          Use surface, text, border, accent, and feedback roles instead of
          literal colors or mode-specific selectors. Each role is defined for
          light and dark themes and validated for completeness.
        </GuideText>
        <GuideList
          items={[
            "Surfaces: background, surface, surface-raised, surface-muted",
            "Text: text-primary, text-secondary, text-muted, text-disabled",
            "Borders: border, border-subtle, border-strong",
            "Focus and selection: focus-ring, selection",
          ]}
        />
      </GuideSection>
      <GuideSection title="Spacing, density, and typography">
        <GuideText>
          Spacing follows a 4px scale from space-1 through space-12. Density
          switches between comfortable and compact presets, and typography roles
          cap page titles at the 2xl size while keeping one primary heading per
          page.
        </GuideText>
      </GuideSection>
      <GuideSection title="Customization">
        <GuideText>
          Configure theme and density through ThemeProvider or the theme
          configuration API. Primary-derived roles such as hover, active,
          accent, focus-ring, and selection update together from the primary
          color.
        </GuideText>
        <DocumentationCodeBlock
          code={`<ThemeProvider
  defaultMode="system"
  configuration={{ spacing: "comfortable" }}
>
  <App />
</ThemeProvider>`}
          filename="App.tsx"
          label="Theme configuration"
          language="tsx"
          showLineNumbers
        />
      </GuideSection>
    </GuideArticle>
  );
}

/**
 * Renders the Accessibility guide content.
 *
 * @returns Accessibility expectations for consumers.
 */
export function AccessibilityGuide(): ReactNode {
  return (
    <GuideArticle guideId="accessibility">
      <GuideSection title="Built-in semantics">
        <GuideText>
          Components render native HTML elements with accessible names,
          descriptions, and state attributes. Overlays manage focus placement,
          dismissal, and labeling, while controls expose disabled, invalid, and
          loading states to assistive technology.
        </GuideText>
      </GuideSection>
      <GuideSection title="Labels and descriptions">
        <GuideText>
          Always provide a visible label or an explicit accessible name for
          inputs, icon buttons, dialogs, and menus. Connect helper or error text
          so descriptions are announced with the control.
        </GuideText>
        <GuideList
          items={[
            "Use IconButton label for icon-only actions.",
            "Give every dialog and menu a descriptive title or label.",
            "Keep validation messages next to the field they describe.",
          ]}
        />
      </GuideSection>
      <GuideSection title="Keyboard and focus">
        <GuideText>
          Interactive controls are keyboard reachable and show a visible focus
          ring. Dialogs and menus close with Escape, support arrow-key
          navigation where applicable, and return focus to their trigger after
          dismissal.
        </GuideText>
      </GuideSection>
      <GuideSection title="Motion and contrast">
        <GuideText>
          Motion respects reduced-motion preferences through motion tokens and
          instant transitions. Text, borders, and interactive states use
          semantic color roles designed for both light and dark themes.
        </GuideText>
      </GuideSection>
    </GuideArticle>
  );
}

/**
 * Maps a guide route identifier to its rendered documentation page.
 *
 * @param props - Canonical guide identifier.
 * @returns The matching guide page component.
 */
export function ShowcaseGuidePage({
  guideId,
}: {
  /** Canonical guide identifier selected by the route. */
  readonly guideId: ShowcaseGuideId;
}): ReactNode {
  if (guideId === "getting-started") return <GettingStartedGuide />;
  if (guideId === "installation") return <InstallationGuide />;
  if (guideId === "design-tokens") return <DesignTokensGuide />;
  return <AccessibilityGuide />;
}
