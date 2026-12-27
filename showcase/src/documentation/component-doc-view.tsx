import { useId, useState, type ReactNode } from "react";

import { Button, Icon } from "@/index.js";
import { ApiPropertyTable } from "@showcase/documentation/api-property-table.js";
import { DocumentationCodeBlock } from "@showcase/documentation/code-block.js";
import { ComponentPlayground } from "@showcase/documentation/component-playground.js";
import { documentationSectionTitles } from "@showcase/documentation/documentation-sections.js";
import type { ComponentDocumentation } from "@showcase/documentation/documentation-model.js";
import { slugifyDocumentationHeading } from "@showcase/documentation/outline.js";
import {
  componentReference,
  type ComponentPropertyReference,
} from "@showcase/generated/component-reference.js";

/**
 * Props for one rendered component documentation entry.
 */
export interface ComponentDocViewProps {
  /** Documentation metadata, examples, and interactive playground. */
  readonly doc: ComponentDocumentation;
}

/**
 * Renders one progressive-disclosure technical contract panel.
 *
 * @param props - Disclosure heading and contract content.
 * @returns A keyboard-accessible disclosure closed by default.
 */
function DocDisclosure({
  children,
  title,
}: {
  /** Technical contract content revealed when the disclosure is open. */
  readonly children: ReactNode;
  /** Visible disclosure trigger label. */
  readonly title: string;
}): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const baseId = useId();
  const contentId = `${baseId}-content`;
  const triggerId = `${baseId}-trigger`;
  const headingId = slugifyDocumentationHeading(title);

  return (
    <div className="showcaseDisclosure">
      <h4 className="showcaseDisclosureHeading" id={headingId}>
        <Button
          aria-controls={contentId}
          aria-expanded={isOpen}
          className="showcaseDisclosureTrigger"
          contentLayout="custom"
          id={triggerId}
          onClick={() => {
            setIsOpen((current) => !current);
          }}
          size="sm"
          variant="ghost"
        >
          <span>{title}</span>
          <Icon
            className="showcaseDisclosureIcon"
            name="chevron-right"
            size={16}
          />
        </Button>
      </h4>
      <div
        aria-labelledby={triggerId}
        className="showcaseDisclosureContent"
        hidden={!isOpen}
        id={contentId}
        role="region"
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Renders one bulleted documentation guidance list.
 *
 * @param props - Guidance items rendered in order.
 * @returns A semantic bulleted guidance list.
 */
function DocList({
  items,
}: {
  /** Guidance items rendered in order. */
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
 * Renders variants, sizes, and states as concise metadata facts.
 *
 * @param props - Documented variants, sizes, and states.
 * @returns A description list of component metadata.
 */
function DocFacts({
  sizes,
  states,
  variants,
}: {
  /** Supported component sizes. */
  readonly sizes: readonly string[];
  /** Supported component states. */
  readonly states: readonly string[];
  /** Supported component variants. */
  readonly variants: readonly string[];
}): ReactNode {
  return (
    <dl className="showcaseDocFacts">
      <div className="showcaseDocFact">
        <dt>Variants</dt>
        <dd>
          {variants.length === 0
            ? "No visual variants; the component follows semantic tokens and caller content."
            : variants.join(", ")}
        </dd>
      </div>
      <div className="showcaseDocFact">
        <dt>Sizes</dt>
        <dd>
          {sizes.length === 0
            ? "No fixed size variants; dimensions follow content or caller layout."
            : sizes.join(", ")}
        </dd>
      </div>
      <div className="showcaseDocFact">
        <dt>States</dt>
        <dd>
          <ul className="showcaseDocList">
            {states.map((state) => (
              <li key={state}>{state}</li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  );
}

/**
 * Renders the properties and callbacks tables for one component API.
 *
 * @param props - Component name and declared property reference entries.
 * @returns Partitioned properties, callbacks, and exported-type guidance.
 */
function ComponentApiReference({
  componentName,
  properties,
}: {
  /** Exported component name shown in table captions. */
  readonly componentName: string;
  /** Declared public property reference entries. */
  readonly properties: readonly ComponentPropertyReference[];
}): ReactNode {
  const propertiesWithoutCallbacks = properties.filter(
    (property) => !property.callback,
  );
  const callbacks = properties.filter((property) => property.callback);

  return (
    <>
      <section className="showcaseDocSection">
        <h3>{documentationSectionTitles.properties}</h3>
        {propertiesWithoutCallbacks.length === 0 ? (
          <p className="showcaseDocText">
            This contract declares no non-callback own properties; inherited
            element attributes remain available through the exported props type.
          </p>
        ) : (
          <ApiPropertyTable
            caption={`${componentName} declared properties`}
            properties={propertiesWithoutCallbacks}
          />
        )}
      </section>
      <section className="showcaseDocSection">
        <h3>{documentationSectionTitles.callbacks}</h3>
        {callbacks.length === 0 ? (
          <p className="showcaseDocText">
            This contract declares no callback props.
          </p>
        ) : (
          <ApiPropertyTable
            caption={`${componentName} callback props`}
            properties={callbacks}
          />
        )}
      </section>
    </>
  );
}

/**
 * Renders a component documentation entry using the shared three-section
 * Overview, Playground, and API template.
 *
 * @param props - Documentation metadata for one public component.
 * @returns A complete standardized documentation article.
 */
export function ComponentDocView({ doc }: ComponentDocViewProps): ReactNode {
  const reference = componentReference[doc.componentName];
  const titleId = `showcase-doc-${doc.slug}`;
  const properties = reference?.properties ?? [];

  return (
    <article aria-labelledby={titleId} className="showcaseDoc" id={doc.slug}>
      <header className="showcaseDocHeader">
        <p className="showcaseDocCategory">{doc.category}</p>
        <h1 id={titleId}>{doc.componentName}</h1>
        <p className="showcaseDocSummary">{doc.summary}</p>
      </header>

      <section
        className="showcaseDocSection showcaseDocPrimarySection"
        data-doc-section="overview"
      >
        <h2>{documentationSectionTitles.overview}</h2>
        <section className="showcaseDocSection">
          <h3>{documentationSectionTitles.purpose}</h3>
          <p className="showcaseDocText">{doc.purpose}</p>
        </section>
        <div className="showcaseDocColumns">
          <section className="showcaseDocSection">
            <h3>{documentationSectionTitles.whenToUse}</h3>
            <DocList items={doc.usage} />
          </section>
          <section className="showcaseDocSection">
            <h3>{documentationSectionTitles.whenNotToUse}</h3>
            <DocList items={doc.avoid} />
          </section>
        </div>
        <section className="showcaseDocSection">
          <h3>{documentationSectionTitles.import}</h3>
          <DocumentationCodeBlock
            code={doc.importExample}
            label={`${doc.componentName} import`}
            language="typescript"
          />
        </section>
        <section className="showcaseDocSection">
          <h3>{documentationSectionTitles.examples}</h3>
          <div className="showcaseDocExamples">
            {doc.examples.map((example) => (
              <div className="showcaseDocExample" key={example.id}>
                <h4>{example.title}</h4>
                <p className="showcaseDocText">{example.description}</p>
                <div className="showcaseDocPreview">{example.render()}</div>
                <DocumentationCodeBlock
                  code={example.code}
                  label={`${doc.componentName} ${example.title} example`}
                  language="tsx"
                />
              </div>
            ))}
          </div>
        </section>
        <section className="showcaseDocSection">
          <h3>{documentationSectionTitles.variantsSizesAndStates}</h3>
          <DocFacts
            sizes={doc.sizes}
            states={doc.states}
            variants={doc.variants}
          />
        </section>
      </section>

      <section
        className="showcaseDocSection showcaseDocPrimarySection"
        data-doc-section="playground"
      >
        <h2>{documentationSectionTitles.playground}</h2>
        {doc.playground === undefined ? (
          <p className="showcaseDocText">
            This component exposes no interactive playground properties; the
            live examples in Overview demonstrate its usage.
          </p>
        ) : (
          <ComponentPlayground
            componentName={doc.componentName}
            key={doc.componentName}
            playground={doc.playground}
          />
        )}
      </section>

      <section
        className="showcaseDocSection showcaseDocPrimarySection"
        data-doc-section="api"
      >
        <h2>{documentationSectionTitles.api}</h2>
        <ComponentApiReference
          componentName={doc.componentName}
          properties={properties}
        />
        <section className="showcaseDocSection">
          <h3>{documentationSectionTitles.exportedTypes}</h3>
          <p className="showcaseDocText">
            Declared public props come from{" "}
            <code>{reference?.propsType ?? `${doc.componentName}Props`}</code>
            {reference?.foreignAttributes
              ? ` and inherit ${reference.foreignAttributes}`
              : ""}
            .
          </p>
          <p className="showcaseDocText">
            Related exported types:{" "}
            {doc.propsTypes.map((typeName, index) => (
              <span key={typeName}>
                <code>{typeName}</code>
                {index === doc.propsTypes.length - 1 ? "." : ", "}
              </span>
            ))}
          </p>
        </section>
        <section className="showcaseDocSection">
          <h3>{documentationSectionTitles.technicalContracts}</h3>
          <p className="showcaseDocText">
            Expand a contract for keyboard, accessibility, responsive, theme,
            motion, composition, and implementation guidance.
          </p>
          <div className="showcaseDocDisclosures">
            <DocDisclosure
              title={documentationSectionTitles.keyboardInteraction}
            >
              <DocList items={doc.keyboard} />
            </DocDisclosure>
            <DocDisclosure
              title={documentationSectionTitles.accessibilityConsiderations}
            >
              <DocList items={doc.accessibility} />
            </DocDisclosure>
            <DocDisclosure
              title={documentationSectionTitles.responsiveBehavior}
            >
              <p className="showcaseDocText">{doc.responsive}</p>
            </DocDisclosure>
            <DocDisclosure
              title={documentationSectionTitles.themeCompatibility}
            >
              <p className="showcaseDocText">{doc.theme}</p>
            </DocDisclosure>
            <DocDisclosure title={documentationSectionTitles.motionBehavior}>
              <p className="showcaseDocText">{doc.motion}</p>
            </DocDisclosure>
            <DocDisclosure
              title={documentationSectionTitles.compositionPatterns}
            >
              <p className="showcaseDocText">{doc.composition}</p>
              <h5>Recommended patterns</h5>
              <DocList items={doc.recommended} />
              <h5>Discouraged patterns</h5>
              <DocList items={doc.discouraged} />
            </DocDisclosure>
            <DocDisclosure
              title={documentationSectionTitles.implementationMistakes}
            >
              <DocList items={doc.mistakes} />
            </DocDisclosure>
          </div>
        </section>
      </section>
    </article>
  );
}
