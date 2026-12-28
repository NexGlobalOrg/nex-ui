import { Button, PageHeader } from "@/index.js";
import type {
  ComponentDocumentation,
  PlaygroundRenderProps,
} from "@showcase/documentation/documentation-model.js";
import { readPlaygroundBoolean } from "@showcase/documentation/documentation-model.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

/**
 * Renders the PageHeader playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A page header with optional slots toggled.
 */
function PageHeaderPlayground({ values }: PlaygroundRenderProps) {
  const showActions = readPlaygroundBoolean(values, "showActions");
  const showBreadcrumbs = readPlaygroundBoolean(values, "showBreadcrumbs");
  const showContext = readPlaygroundBoolean(values, "showContext");
  return (
    <PageHeader
      {...(showActions
        ? {
            actions: (
              <>
                <Button variant="outline">Export</Button>
                <Button>New document</Button>
              </>
            ),
          }
        : {})}
      {...(showBreadcrumbs
        ? {
            breadcrumbs: (
              <nav aria-label="Breadcrumb">
                <ol className="showcaseBreadcrumbs">
                  <li>
                    <a href="#/docs/page-header">Workspace</a>
                  </li>
                  <li aria-current="page">Documents</li>
                </ol>
              </nav>
            ),
          }
        : {})}
      {...(showContext ? { context: <span>Updated just now</span> } : {})}
      description="Supporting copy explains the page purpose and current workspace context."
      eyebrow="CURRENT WORKSPACE"
      title="Documents"
    />
  );
}

/**
 * Documentation entries for layout components.
 */
export const layoutDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not nest a Card inside another Card solely to create padding; use a layout container instead.",
      "Do not use Card as a clickable surface with an onClick handler; use Button or an anchor inside it.",
    ],
    accessibility: [
      "Renders a neutral div surface with native attributes; consumers supply any heading, landmark, or label semantics.",
      "Padding and borders do not affect reading order or focus.",
    ],
    category: "layout",
    componentName: "Card",
    composition:
      "Use Card to group related settings, summary metrics, or form sections on a page. The card owns default internal padding and a border-only neutral surface; compose content within that inset, keep actions in a trailing group or DropdownMenu, and avoid nesting cards.",
    discouraged: [
      "Using Card for every panel and creating a grid of identical elevated boxes.",
      "Attaching click handlers to Card instead of an explicit action control.",
    ],
    examples: [
      storyExample(
        "card",
        "card-surface",
        "Neutral content surface",
        "A bordered neutral surface groups related content without owning layout or interaction.",
        `<Card>Neutral surface</Card>`,
      ),
    ],
    importExample: 'import { Card } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Card is a non-interactive surface; keyboard behavior comes from the controls inside it.",
    ],
    mistakes: [
      "Relying on a click handler on the card while the inner content has no focusable action.",
      "Hardcoding background colors instead of letting the semantic surface token adapt to the theme.",
    ],
    motion:
      "Card adds no motion; content inside owns any loading or presence behavior.",
    propsTypes: ["CardProps"],
    purpose:
      "Provides a composable neutral content surface with default internal padding, a product radius, and border-only semantic surfaces.",
    recommended: [
      "Group related content such as settings sections or summary metrics.",
      "Use the default card padding and avoid adding another padded wrapper or nested card.",
    ],
    responsive:
      "The surface fills its container or grid cell; default padding and content wrap at narrow widths without fixed widths.",
    sizes: [],
    slug: "card",
    states: [
      "The neutral surface adapts to light and dark themes through semantic tokens.",
      "Hover, focus, and selected states do not apply to the static surface.",
    ],
    summary: "Composable neutral content surface for grouping related content.",
    theme:
      "Uses semantic surface and border tokens with product radius in light and dark themes; content cards do not use decorative shadows.",
    usage: [
      "Group related content inside a page section or summary grid.",
      "Provide a neutral container for consumer-composed content.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not render multiple PageHeader components on one page; each renders a level-one heading.",
      "Do not put unrelated promotional or navigation content into the action slot.",
      "Do not replace PageHeader with a styled div when a page needs a single h1 and responsive actions.",
    ],
    accessibility: [
      "Renders the page title as the level-one heading and keeps breadcrumbs in a caller-owned nav landmark.",
      "Consumers own localized breadcrumb labels, action labels, and heading text.",
    ],
    category: "layout",
    componentName: "PageHeader",
    composition:
      "Place once at the top of a page with a concise title, optional description, and a primary action with at most one secondary action. Include breadcrumbs when the page is nested in a workspace hierarchy and context for updated-time metadata.",
    discouraged: [
      "Wrapping PageHeader in another heading region or repeating the h1 elsewhere on the page.",
      "Using the actions slot for destructive entity actions that belong in a menu or confirmation flow.",
    ],
    examples: [
      storyExample(
        "page-header",
        "page-header-responsive",
        "Wide and constrained page headers",
        "A wide header keeps actions beside its content while a constrained header stacks actions below the title.",
        `<PageHeader
  actions={
    <>
      <Button variant="outline">Export</Button>
      <Button>New document</Button>
    </>
  }
  description="Review activity and continue managing the documents in this workspace."
  eyebrow="WORKSPACE OVERVIEW"
  title="A wide page heading keeps related actions beside its content"
/>
<PageHeader
  actions={
    <>
      <Button variant="outline">Export</Button>
      <Button>New document</Button>
    </>
  }
  breadcrumbs={
    <nav aria-label="Breadcrumb">
      <ol>
        <li><a href="#/docs/page-header">Workspace</a></li>
        <li aria-current="page">Documents</li>
      </ol>
    </nav>
  }
  context={<span>Updated just now</span>}
  description="Supporting copy and actions remain readable when the available width is constrained."
  eyebrow="CURRENT WORKSPACE"
  title="A narrow page heading stacks its actions below the title"
/>`,
      ),
    ],
    importExample: 'import { PageHeader } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "PageHeader owns no keyboard interaction; breadcrumbs and action controls keep their native behavior.",
    ],
    mistakes: [
      "Using a second h1 in page content instead of section headings.",
      "Passing more than two competing actions when one primary action and a menu would be clearer.",
      "Relying on fixed widths instead of letting the container-aware layout stack actions.",
    ],
    motion: "PageHeader has no motion behavior; content changes are immediate.",
    playground: {
      code: (values) => {
        const showActions = readPlaygroundBoolean(values, "showActions");
        const showBreadcrumbs = readPlaygroundBoolean(
          values,
          "showBreadcrumbs",
        );
        const showContext = readPlaygroundBoolean(values, "showContext");
        return [
          "<PageHeader",
          '  eyebrow="CURRENT WORKSPACE"',
          '  title="Documents"',
          '  description="Supporting copy explains the page purpose and current workspace context."',
          showBreadcrumbs ? "  breadcrumbs={<Breadcrumbs />}" : "",
          showActions ? "  actions={<PageActions />}" : "",
          showContext ? "  context={<span>Updated just now</span>}" : "",
          "/>",
        ]
          .filter((line) => line.length > 0)
          .join("\n");
      },
      controls: [
        {
          defaultValue: true,
          id: "showActions",
          kind: "boolean",
          label: "Actions",
        },
        {
          defaultValue: false,
          id: "showBreadcrumbs",
          kind: "boolean",
          label: "Breadcrumbs",
        },
        {
          defaultValue: false,
          id: "showContext",
          kind: "boolean",
          label: "Context",
        },
      ],
      description:
        "Show or hide the action, breadcrumb, and context slots on the page header.",
      render: PageHeaderPlayground,
    },
    propsTypes: ["PageHeaderProps"],
    purpose:
      "Renders a semantic page heading with caller-owned breadcrumbs, eyebrow, description, actions, and supplemental context.",
    recommended: [
      "Use one PageHeader per page as the page's level-one heading.",
      "Keep one primary action and at most one secondary action in the action slot.",
      "Use breadcrumbs for hierarchical navigation and context for update metadata.",
    ],
    responsive:
      "Actions move beneath the title when the container is narrow; the header adapts based on its own width rather than the viewport alone.",
    sizes: [],
    slug: "page-header",
    states: [
      "Wide containers place actions beside the content; narrow containers stack actions below the title.",
      "Optional slots render only when supplied.",
    ],
    summary:
      "Semantic page heading with responsive actions, breadcrumbs, eyebrow, description, and context slots.",
    theme:
      "Uses semantic text, border, and surface tokens in light and dark themes.",
    usage: [
      "Introduce a page with a clear title, supporting description, and primary action.",
      "Add breadcrumbs and context for workspace hierarchy and update metadata.",
    ],
    variants: [],
  },
];
