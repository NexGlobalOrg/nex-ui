import { useState } from "react";

import {
  Button,
  Card,
  CircularProgress,
  EmptyState,
  LoadingState,
  ProgressBar,
  Skeleton,
  SkeletonGrid,
  SkeletonList,
  SkeletonRegion,
  SkeletonTable,
  SkeletonText,
  Spinner,
  Toast,
} from "@/index.js";
import type { SkeletonTableColumn } from "@/index.js";
import type {
  ComponentDocumentation,
  PlaygroundRenderProps,
} from "@showcase/documentation/documentation-model.js";
import {
  jsxSnippet,
  readPlaygroundBoolean,
  readPlaygroundOption,
} from "@showcase/documentation/documentation-model.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

/**
 * Placeholder headings for the SkeletonTable documentation playground.
 */
const skeletonTableColumns: readonly SkeletonTableColumn[] = [
  {
    alignment: "left",
    id: "document",
    label: "Document",
    shape: "avatar-text",
  },
  { alignment: "left", id: "recipient", label: "Recipient" },
  { alignment: "center", id: "status", label: "Status", shape: "badge" },
  { alignment: "center", id: "action", label: "Actions", shape: "action" },
];

/**
 * Renders the EmptyState playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns An empty state preview.
 */
function EmptyStatePlayground({ values }: PlaygroundRenderProps) {
  const icon = readPlaygroundOption(
    values,
    "icon",
    ["filter", "file-text", "search"] as const,
    "filter",
  );
  return (
    <EmptyState
      {...(readPlaygroundBoolean(values, "showDetail")
        ? { detail: "Adjust the search or create a new item." }
        : {})}
      {...(readPlaygroundBoolean(values, "showAction")
        ? { action: <Button variant="outline">Clear filters</Button> }
        : {})}
      icon={icon}
      title="No results"
    />
  );
}

/**
 * Renders the Spinner playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A spinner preview.
 */
function SpinnerPlayground({ values }: PlaygroundRenderProps) {
  const size = readPlaygroundOption(
    values,
    "size",
    ["16", "24", "32"] as const,
    "24",
  );
  return (
    <Spinner
      {...(readPlaygroundBoolean(values, "showLabel")
        ? { label: "Loading components" }
        : {})}
      size={Number(size)}
    />
  );
}

/**
 * Renders the Skeleton playground preview for selected shape and height.
 *
 * @param props - Current playground control values.
 * @returns A skeleton shape preview.
 */
function SkeletonPlayground({ values }: PlaygroundRenderProps) {
  const shape = readPlaygroundOption(
    values,
    "shape",
    ["text", "rectangular", "circular"] as const,
    "text",
  );
  const height = readPlaygroundOption(
    values,
    "height",
    ["1rem", "2rem", "4rem"] as const,
    "1rem",
  );
  return <Skeleton height={height} shape={shape} width="12rem" />;
}

/**
 * Renders the SkeletonText playground preview for the selected line count.
 *
 * @param props - Current playground control values.
 * @returns A skeleton text preview.
 */
function SkeletonTextPlayground({ values }: PlaygroundRenderProps) {
  const lines = Number(
    readPlaygroundOption(values, "lines", ["2", "3", "5"] as const, "3"),
  );
  return <SkeletonText lines={lines} />;
}

/**
 * Renders the SkeletonList playground preview for selected properties.
 *
 * @param props - Current playground control values.
 * @returns A skeleton list preview.
 */
function SkeletonListPlayground({ values }: PlaygroundRenderProps) {
  const rows = Number(
    readPlaygroundOption(values, "rows", ["2", "4"] as const, "3"),
  );
  const linesValue = readPlaygroundOption(
    values,
    "lines",
    ["1", "2"] as const,
    "2",
  );
  const lines = linesValue === "1" ? 1 : 2;
  return (
    <SkeletonList
      label="Loading recent documents"
      leading={readPlaygroundBoolean(values, "leading")}
      lines={lines}
      rows={rows}
      trailing={readPlaygroundBoolean(values, "trailing")}
    />
  );
}

/**
 * Renders the SkeletonGrid playground preview for the selected card count.
 *
 * @param props - Current playground control values.
 * @returns A skeleton card grid preview.
 */
function SkeletonGridPlayground({ values }: PlaygroundRenderProps) {
  const count = Number(
    readPlaygroundOption(values, "count", ["2", "3", "4"] as const, "3"),
  );
  return (
    <SkeletonGrid label="Loading summary cards">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index}>
          <SkeletonText lines={2} />
        </Card>
      ))}
    </SkeletonGrid>
  );
}

/**
 * Renders the SkeletonTable playground preview for selected dimensions.
 *
 * @param props - Current playground control values.
 * @returns A skeleton table preview.
 */
function SkeletonTablePlayground({ values }: PlaygroundRenderProps) {
  const rows = Number(
    readPlaygroundOption(values, "rows", ["3", "6"] as const, "3"),
  );
  const columnCount = Number(
    readPlaygroundOption(values, "columns", ["2", "4"] as const, "4"),
  );
  return (
    <SkeletonTable
      columns={skeletonTableColumns.slice(0, columnCount)}
      label="Loading table records"
      rows={rows}
    />
  );
}

/**
 * Renders the SkeletonRegion playground preview for the selected tab index.
 *
 * @param props - Current playground control values.
 * @returns A skeleton region preview.
 */
function SkeletonRegionPlayground({ values }: PlaygroundRenderProps) {
  const tabIndex = Number(
    readPlaygroundOption(values, "tabIndex", ["0", "-1"] as const, "0"),
  );
  return (
    <SkeletonRegion label="Loading dashboard" tabIndex={tabIndex}>
      <div className="showcaseColumn">
        <SkeletonText lines={2} />
        <Skeleton height="4rem" shape="rectangular" width="100%" />
      </div>
    </SkeletonRegion>
  );
}

/**
 * Renders the LoadingState playground preview for selected option values.
 *
 * @param props - Current playground control values.
 * @returns A loading state preview.
 */
function LoadingStatePlayground({ values }: PlaygroundRenderProps) {
  return (
    <LoadingState
      {...(readPlaygroundBoolean(values, "showDetail")
        ? { detail: "This can take a moment." }
        : {})}
      label="Loading records"
    />
  );
}

/**
 * Renders the ProgressBar playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A measured or indeterminate progress bar preview.
 */
function ProgressBarPlayground({ values }: PlaygroundRenderProps) {
  const indeterminate = readPlaygroundBoolean(values, "indeterminate");
  const value = Number(
    readPlaygroundOption(
      values,
      "value",
      ["0", "40", "70", "100"] as const,
      "70",
    ),
  );
  return (
    <ProgressBar
      {...(indeterminate ? {} : { value })}
      label="Preparing report"
    />
  );
}

/**
 * Renders the CircularProgress playground preview for selected values.
 *
 * @param props - Current playground control values.
 * @returns A circular progress preview.
 */
function CircularProgressPlayground({ values }: PlaygroundRenderProps) {
  const value = Number(
    readPlaygroundOption(
      values,
      "value",
      ["25", "50", "75", "100"] as const,
      "70",
    ),
  );
  const size = Number(
    readPlaygroundOption(values, "size", ["32", "48"] as const, "48"),
  );
  return <CircularProgress label="Upload progress" size={size} value={value} />;
}

/**
 * Renders the Toast playground preview with a trigger and local visibility state.
 *
 * @param props - Current playground control values.
 * @returns A trigger and controlled toast.
 */
function ToastPlayground({ values }: PlaygroundRenderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const variant = readPlaygroundOption(
    values,
    "variant",
    ["neutral", "success", "warning", "danger", "info"] as const,
    "success",
  );
  const position = readPlaygroundOption(
    values,
    "position",
    ["top-right", "bottom-right", "top-left", "bottom-left"] as const,
    "bottom-right",
  );
  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="outline">
        Show toast
      </Button>
      <Toast
        actionLabel="Undo"
        closeLabel="Dismiss notification"
        description="The example change was saved."
        duration={0}
        onAction={() => setIsOpen(false)}
        onClose={() => setIsOpen(false)}
        onOpenChange={setIsOpen}
        open={isOpen}
        position={position}
        title="Saved"
        variant={variant}
      />
    </>
  );
}

/**
 * Renders a controlled toast example with a trigger button.
 *
 * @returns A toast trigger and notification.
 */
function ToastExample() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="outline">
        Show saved toast
      </Button>
      <Toast
        actionLabel="Undo"
        closeLabel="Dismiss notification"
        description="The example change was saved."
        duration={0}
        onAction={() => setIsOpen(false)}
        onClose={() => setIsOpen(false)}
        onOpenChange={setIsOpen}
        open={isOpen}
        title="Saved"
        variant="success"
      />
    </>
  );
}

/**
 * Documentation entries for feedback components.
 */
export const feedbackDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not use EmptyState for an error that needs retry; show a specific error state with an action instead of a generic no-results message.",
      "Do not place a primary button in EmptyState when the empty state is decorative or transient.",
    ],
    accessibility: [
      "The icon is decorative; the title and detail carry the message without false live-region announcements.",
      "Any action is rendered through consumer-provided controls with their own accessible names.",
    ],
    category: "feedback",
    componentName: "EmptyState",
    composition:
      "Use in tables, lists, or search results when a query returns nothing. Pair with a clear next step such as clearing filters or creating the first item.",
    discouraged: [
      "Showing an empty state while data is still loading.",
      "Using a generic message that does not explain why the region is empty or what to do next.",
    ],
    examples: [
      storyExample(
        "empty-state",
        "empty-state-basic",
        "No-results empty state",
        "A decorative icon, title, detail, and action explain how to recover from an empty view.",
        `<EmptyState
  detail="Adjust the search or create a new item."
  icon="filter"
  title="No results"
/>`,
      ),
    ],
    importExample: 'import { EmptyState } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "EmptyState owns no keyboard behavior; the optional action receives its own native keyboard support.",
    ],
    mistakes: [
      "Using an icon-only empty state without a meaningful title.",
      "Showing no-results copy during the initial loading state instead of a skeleton or loading state.",
    ],
    motion: "EmptyState is static and adds no motion.",
    playground: {
      code: (values) => {
        const icon = readPlaygroundOption(
          values,
          "icon",
          ["filter", "file-text", "search"] as const,
          "filter",
        );
        const attributes: Record<string, string | boolean | undefined> = {
          detail: readPlaygroundBoolean(values, "showDetail")
            ? "Adjust the search or create a new item."
            : undefined,
          icon,
          title: "No results",
        };
        return jsxSnippet("EmptyState", attributes);
      },
      controls: [
        {
          defaultValue: "filter",
          id: "icon",
          kind: "select",
          label: "Icon",
          options: ["filter", "file-text", "search"],
        },
        {
          defaultValue: true,
          id: "showDetail",
          kind: "boolean",
          label: "Detail",
        },
        {
          defaultValue: false,
          id: "showAction",
          kind: "boolean",
          label: "Action",
        },
      ],
      description:
        "Choose the decorative icon and toggle detail copy and an action slot.",
      render: EmptyStatePlayground,
    },
    propsTypes: ["EmptyStateProps"],
    purpose:
      "Renders a generic empty or no-results state with a decorative icon, title, optional detail, and optional action.",
    recommended: [
      "Use a specific title and detail that explain why the region is empty.",
      "Provide one clear recovery action when the consumer can resolve the empty state.",
    ],
    responsive:
      "The state centers within its container and wraps long copy without fixed widths.",
    sizes: [],
    slug: "empty-state",
    states: [
      "No-results copy and icon render when no content is available.",
      "Optional detail and action slots render only when supplied.",
      "The component does not announce itself as a live region.",
    ],
    summary:
      "Generic empty or no-results feedback with icon, optional detail, and optional action.",
    theme:
      "Uses semantic text, muted text, surface, and icon tokens in both themes.",
    usage: [
      "Show an empty result inside a table, list, or search area.",
      "Guide users to clear filters or create the first item.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Spinner as the only indication of measured progress; use ProgressBar or CircularProgress.",
      "Do not omit a label when the spinner represents a visible user-status change.",
    ],
    accessibility: [
      "When labelled, the spinner exposes an accessible status with the supplied label; without a label it is decorative and hidden from assistive technology.",
      "Reduced-motion preferences replace rotation with a static or reduced indicator.",
    ],
    category: "feedback",
    componentName: "Spinner",
    composition:
      "Use inside buttons, search inputs, and compact loading states where an inline indeterminate indicator is enough. For page-level pending content use LoadingState or skeletons.",
    discouraged: [
      "Showing multiple competing spinners for one operation.",
      "Using a spinner without a text label as the only explanation of what is happening.",
    ],
    examples: [
      storyExample(
        "spinner",
        "spinner-basic",
        "Labelled loading spinner",
        "A compact spinner announces its accessible label while representing uncertain work.",
        `<Spinner label="Loading components" size={24} />`,
      ),
    ],
    importExample: 'import { Spinner } from "@nexglobalorg/nex-ui";',
    keyboard: ["Spinner is non-interactive and exposes no keyboard behavior."],
    mistakes: [
      "Stretching or shrinking the spinner in a way that shifts surrounding layout.",
      "Using a colour not derived from the semantic tokens or status role.",
    ],
    motion:
      "Rotation follows shared motion tokens and stops or simplifies under reduced and disabled motion.",
    playground: {
      code: (values) =>
        jsxSnippet("Spinner", {
          label: readPlaygroundBoolean(values, "showLabel")
            ? "Loading components"
            : undefined,
          size: Number(
            readPlaygroundOption(
              values,
              "size",
              ["16", "24", "32"] as const,
              "24",
            ),
          ),
        }),
      controls: [
        {
          defaultValue: "24",
          id: "size",
          kind: "select",
          label: "Size",
          options: ["16", "24", "32"],
        },
        {
          defaultValue: true,
          id: "showLabel",
          kind: "boolean",
          label: "Accessible label",
        },
      ],
      description: "Change the spinner size and accessible label presence.",
      render: SpinnerPlayground,
    },
    propsTypes: ["SpinnerProps"],
    purpose:
      "Renders an indeterminate loading indicator with optional accessible status text.",
    recommended: [
      "Use for short inline or action-level pending work.",
      "Provide a localized label whenever the spinner is the primary feedback for an operation.",
    ],
    responsive:
      "The spinner keeps its requested pixel size and can sit inside control action slots.",
    sizes: ["16", "24", "32"],
    slug: "spinner",
    states: [
      "Labelled renders accessible status text; unlabelled is decorative.",
      "Reduced motion stops continuous rotation.",
    ],
    summary:
      "Indeterminate loading spinner with optional accessible label and reduced-motion support.",
    theme: "Uses semantic primary and text tokens in both themes.",
    usage: [
      "Indicate compact, indeterminate pending work in controls or inline status.",
      "Pair with a label when the spinner communicates an operation state.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use a skeleton for an action-level pending state where a button spinner or LoadingState is clearer.",
      "Do not expose placeholder rows as interactive controls or links.",
    ],
    accessibility: [
      "Skeleton shapes are decorative and hidden from assistive technology.",
      "Composed skeletons announce their busy region label through a polite status.",
      "Placeholder rows never become interactive and remain hidden from the accessibility tree.",
    ],
    category: "feedback",
    componentName: "Skeleton",
    composition:
      "Use Skeleton shapes inside structured compositions such as SkeletonText, SkeletonList, SkeletonGrid, or SkeletonTable that mirror the loaded content geometry. Keep request state and replacement timing in the consumer.",
    discouraged: [
      "Switching to a spinner when the loaded content shape is predictable.",
      "Using a skeleton with different geometry than the final content, causing layout shift.",
    ],
    examples: [
      storyExample(
        "skeleton",
        "skeleton-compositions",
        "Structured skeleton compositions under motion preferences",
        "Grid cards, list rows, and a table skeleton render while the motion preference control verifies reduced-motion behavior.",
        `<SkeletonGrid label="Loading summary cards">
  {[0, 1, 2].map((index) => (
    <Card key={index}>
      <SkeletonText lines={2} />
    </Card>
  ))}
</SkeletonGrid>
<SkeletonList label="Loading recent results" leading lines={2} rows={3} trailing />
<SkeletonTable
  columns={[
    { alignment: "left", id: "document", label: "Document", shape: "avatar-text" },
    { alignment: "left", id: "recipient", label: "Recipient" },
    { alignment: "center", id: "status", label: "Status", shape: "badge" },
    { alignment: "center", id: "action", label: "Actions", shape: "action" },
  ]}
  label="Loading table records"
/>`,
      ),
    ],
    importExample: 'import { Skeleton } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Skeleton shapes have no keyboard interaction; SkeletonTable exposes its own scroll region.",
    ],
    mistakes: [
      "Animating skeletons without respecting reduced motion.",
      "Putting real focusable controls inside skeleton placeholders.",
    ],
    motion:
      "Shimmer and pulse effects follow shared motion tokens and become static under reduced or disabled motion.",
    playground: {
      code: (values) =>
        jsxSnippet("Skeleton", {
          height: readPlaygroundOption(
            values,
            "height",
            ["1rem", "2rem", "4rem"] as const,
            "1rem",
          ),
          shape: readPlaygroundOption(
            values,
            "shape",
            ["text", "rectangular", "circular"] as const,
            "text",
          ),
          width: "12rem",
        }),
      controls: [
        {
          defaultValue: "text",
          id: "shape",
          kind: "select",
          label: "Shape",
          options: ["text", "rectangular", "circular"],
        },
        {
          defaultValue: "1rem",
          id: "height",
          kind: "select",
          label: "Height",
          options: ["1rem", "2rem", "4rem"],
        },
      ],
      description: "Change the decorative placeholder shape and height.",
      render: SkeletonPlayground,
    },
    propsTypes: ["SkeletonProps", "SkeletonShape"],
    purpose:
      "Renders a decorative theme-aware shape for one unavailable content unit and serves as the base primitive for skeleton compositions.",
    recommended: [
      "Use Skeleton compositions that mirror the loaded layout.",
      "Keep placeholders inert and hidden from assistive technology.",
    ],
    responsive:
      "Skeletons size from width and height props or their container; composed skeletons adapt to the responsive layout of the content they replace.",
    sizes: [],
    slug: "skeleton",
    states: [
      "Pending content shows shimmer or static shapes depending on the motion preference.",
      "Placeholder content is hidden from assistive technology.",
    ],
    summary:
      "Theme-aware decorative shape and base for structured skeleton compositions.",
    theme: "Uses semantic skeleton token in light and dark themes.",
    usage: [
      "Reserve predictable content geometry while data loads.",
      "Compose with SkeletonText, SkeletonList, SkeletonGrid, SkeletonTable, or SkeletonRegion.",
    ],
    variants: ["text", "rectangular", "circular"],
  },
  {
    avoid: [
      "Do not use SkeletonText for content that is not text-like or for arbitrary large blocks; use SkeletonRegion with composed shapes.",
      "Do not pass zero or negative line counts; the contract rejects invalid counts.",
    ],
    accessibility: [
      "The skeleton lines are decorative and hidden from assistive technology; wrap in SkeletonRegion when a pending announcement is needed.",
    ],
    category: "feedback",
    componentName: "SkeletonText",
    composition:
      "Place inside cards, list rows, or detail views where paragraph text is expected. Use SkeletonRegion around composed placeholders when the region should announce a busy label.",
    discouraged: [
      "Putting interactive controls inside SkeletonText.",
      "Using the final content text height without matching line spacing.",
    ],
    examples: [
      {
        code: `<SkeletonText lines={3} />`,
        description:
          "Three placeholder text lines with a shortened final line reserve paragraph rhythm.",
        id: "skeleton-text-basic",
        render: () => <SkeletonText lines={3} />,
        title: "Paragraph placeholder",
      },
    ],
    importExample: 'import { SkeletonText } from "@nexglobalorg/nex-ui";',
    keyboard: ["SkeletonText is decorative and exposes no keyboard behavior."],
    mistakes: [
      "Wrapping SkeletonText in a decorative container that adds focusable behavior.",
      "Using a single long skeleton line for multiline content.",
    ],
    motion:
      "Shimmer follows the shared motion preference and becomes static under reduced or disabled motion.",
    playground: {
      code: (values) =>
        jsxSnippet("SkeletonText", {
          lines: Number(
            readPlaygroundOption(
              values,
              "lines",
              ["2", "3", "5"] as const,
              "3",
            ),
          ),
        }),
      controls: [
        {
          defaultValue: "3",
          id: "lines",
          kind: "select",
          label: "Lines",
          options: ["2", "3", "5"],
        },
      ],
      description: "Change the number of placeholder text lines.",
      render: SkeletonTextPlayground,
    },
    propsTypes: ["SkeletonTextProps"],
    purpose:
      "Reserves a configurable number of text lines with a shortened final line for pending paragraph content.",
    recommended: [
      "Match the line count and container width of the final text.",
      "Compose inside cards and list rows alongside other skeleton primitives.",
    ],
    responsive:
      "Lines fill their container width and wrap rhythm follows the container without fixed widths.",
    sizes: [],
    slug: "skeleton-text",
    states: [
      "Pending renders decorative lines; invalid line counts are rejected by the contract.",
    ],
    summary:
      "Configurable decorative paragraph placeholder with a shortened final line.",
    theme: "Uses semantic skeleton tokens in light and dark themes.",
    usage: [
      "Reserve text rhythm while paragraph, description, or detail content loads.",
      "Compose inside cards and list placeholders.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use placeholder rows as options, buttons, or links.",
      "Do not use SkeletonList when the pending content is not a clear list of rows.",
    ],
    accessibility: [
      "The list announces its busy status through the required label.",
      "Placeholder rows are inert and hidden from assistive technology.",
    ],
    category: "feedback",
    componentName: "SkeletonList",
    composition:
      "Use for results, messages, or records that load as a repeated row list. Combine leading avatar and trailing action shapes when the loaded row includes them, and announce loading through the label.",
    discouraged: [
      "Rendering clickable placeholder rows.",
      "Changing row height between skeleton and loaded states.",
    ],
    examples: [
      {
        code: `<SkeletonList
  label="Loading recent results"
  leading
  lines={2}
  rows={3}
  trailing
/>`,
        description:
          "Three result rows with leading and trailing shapes mirror a loaded record list.",
        id: "skeleton-list-basic",
        render: () => (
          <SkeletonList
            label="Loading recent results"
            leading
            lines={2}
            rows={3}
            trailing
          />
        ),
        title: "Result list placeholder",
      },
    ],
    importExample: 'import { SkeletonList } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "SkeletonList adds no keyboard interaction; placeholder rows are not focusable.",
    ],
    mistakes: [
      "Omitting the required label and leaving the busy region unnamed.",
      "Using dynamic row content that changes width during loading.",
    ],
    motion:
      "Row shimmer follows shared motion tokens and becomes static under reduced or disabled motion.",
    playground: {
      code: (values) =>
        jsxSnippet("SkeletonList", {
          label: "Loading recent documents",
          leading: readPlaygroundBoolean(values, "leading"),
          lines: Number(
            readPlaygroundOption(values, "lines", ["1", "2"] as const, "2"),
          ),
          rows: Number(
            readPlaygroundOption(values, "rows", ["2", "4"] as const, "3"),
          ),
          trailing: readPlaygroundBoolean(values, "trailing"),
        }),
      controls: [
        {
          defaultValue: "3",
          id: "rows",
          kind: "select",
          label: "Rows",
          options: ["2", "4"],
        },
        {
          defaultValue: "2",
          id: "lines",
          kind: "select",
          label: "Text lines",
          options: ["1", "2"],
        },
        {
          defaultValue: true,
          id: "leading",
          kind: "boolean",
          label: "Leading shape",
        },
        {
          defaultValue: true,
          id: "trailing",
          kind: "boolean",
          label: "Trailing shape",
        },
      ],
      description:
        "Change row count, text line count, and leading or trailing placeholder shapes.",
      render: SkeletonListPlayground,
    },
    propsTypes: ["SkeletonListProps"],
    purpose:
      "Reserves inert result rows with optional leading and trailing shapes and announces a localized busy state.",
    recommended: [
      "Provide a specific label describing what is loading.",
      "Match row shape to the final loaded list.",
    ],
    responsive:
      "Rows fill the container width and wrap their trailing shapes at narrow widths.",
    sizes: [],
    slug: "skeleton-list",
    states: [
      "Pending announces the busy region label while rows remain inert.",
      "Leading and trailing shapes render only when enabled.",
    ],
    summary:
      "Inert result-row skeleton list with optional leading and trailing shapes and busy label.",
    theme: "Uses semantic skeleton and surface tokens in both themes.",
    usage: [
      "Reserve list or result rows while records load.",
      "Mirror list items that include avatars or trailing actions.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use SkeletonGrid for text-only content; use SkeletonText inside the appropriate container.",
      "Do not put interactive controls inside skeleton cards.",
    ],
    accessibility: [
      "The grid announces its busy region label; composed placeholder children remain hidden from assistive technology.",
    ],
    category: "feedback",
    componentName: "SkeletonGrid",
    composition:
      "Use for summary cards, dashboard tiles, or media cards that load as a responsive grid. Compose Card and SkeletonText children matching the final card geometry and label the pending region.",
    discouraged: [
      "Duplicating the grid's responsive breakpoints in consumer CSS.",
      "Creating inconsistent card heights between skeleton and loaded states.",
    ],
    examples: [
      {
        code: `<SkeletonGrid label="Loading summary cards">
  {[0, 1, 2].map((index) => (
    <Card key={index}>
      <SkeletonText lines={2} />
    </Card>
  ))}
</SkeletonGrid>`,
        description:
          "Three responsive card placeholders compose Card and SkeletonText inside a labelled busy grid.",
        id: "skeleton-grid-basic",
        render: () => (
          <SkeletonGrid label="Loading summary cards">
            {[0, 1, 2].map((cardIndex) => (
              <Card key={cardIndex}>
                <SkeletonText lines={2} />
              </Card>
            ))}
          </SkeletonGrid>
        ),
        title: "Summary card grid placeholder",
      },
    ],
    importExample: 'import { SkeletonGrid } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "SkeletonGrid adds no keyboard interaction; placeholder cards are not focusable.",
    ],
    mistakes: [
      "Leaving the required label empty so the busy grid has no accessible context.",
      "Changing the number of columns between loading and loaded states.",
    ],
    motion:
      "Child skeleton shimmer follows shared motion tokens and becomes static under reduced or disabled motion.",
    playground: {
      code: (values) =>
        `<SkeletonGrid label="Loading summary cards">
  {Array.from({ length: ${readPlaygroundOption(
    values,
    "count",
    ["2", "3", "4"] as const,
    "3",
  )} }, (_, index) => (
    <Card key={index}>
      <SkeletonText lines={2} />
    </Card>
  ))}
</SkeletonGrid>`,
      controls: [
        {
          defaultValue: "3",
          id: "count",
          kind: "select",
          label: "Cards",
          options: ["2", "3", "4"],
        },
      ],
      description: "Change the number of placeholder cards in the grid.",
      render: SkeletonGridPlayground,
    },
    propsTypes: ["SkeletonGridProps"],
    purpose:
      "Responsively arranges caller-composed card and tile placeholders and announces a localized busy state.",
    recommended: [
      "Compose realistic placeholder cards that match the final card structure.",
      "Provide a specific busy label.",
    ],
    responsive:
      "The grid adapts columns to available width and keeps placeholder cards consistent with loaded behavior.",
    sizes: [],
    slug: "skeleton-grid",
    states: [
      "Pending announces the busy label while children remain decorative.",
      "Children are hidden from assistive technology.",
    ],
    summary:
      "Responsive skeleton grid for caller-composed card and tile placeholders with busy label.",
    theme: "Uses semantic skeleton and surface tokens in both themes.",
    usage: [
      "Reserve summary cards or dashboard tiles while data loads.",
      "Compose Card and SkeletonText placeholders matching the final grid.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use SkeletonTable when the table has not yet been defined; define real columns first so headings remain meaningful.",
      "Do not make placeholder rows focusable or render fake actions inside them.",
    ],
    accessibility: [
      "Real column headings remain available while placeholder rows are hidden from assistive technology.",
      "The pending table region announces its localized label and owns a keyboard-focusable scrolling region.",
    ],
    category: "feedback",
    componentName: "SkeletonTable",
    composition:
      "Use while a DataTable's first rows load, matching the loaded columns' widths and minimum widths so headings and skeleton cells align. Keep consumer pagination outside the scrolling region.",
    discouraged: [
      "Changing column widths between the skeleton table and loaded DataTable.",
      "Using a generic spinner instead of a table skeleton when columns are predictable.",
    ],
    examples: [
      {
        code: `<SkeletonTable
  label="Loading table records"
  columns={[
    { alignment: "left", id: "document", label: "Document", shape: "avatar-text" },
    { alignment: "left", id: "recipient", label: "Recipient" },
    { alignment: "center", id: "status", label: "Status", shape: "badge" },
    { alignment: "center", id: "action", label: "Actions", shape: "action" },
  ]}
/>`,
        description:
          "Retained headings and decorative skeleton rows mirror the loaded table structure.",
        id: "skeleton-table-basic",
        render: () => (
          <SkeletonTable
            columns={skeletonTableColumns}
            label="Loading table records"
          />
        ),
        title: "Table placeholder with retained headings",
      },
    ],
    importExample: 'import { SkeletonTable } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "The table region is keyboard-focusable so keyboard users can scroll overflow; placeholder rows are not interactive.",
    ],
    mistakes: [
      "Hiding headings while loading and losing the table structure for assistive technology.",
      "Rendering fake row actions that look clickable.",
    ],
    motion:
      "Row shimmer follows shared motion tokens and becomes static under reduced or disabled motion.",
    playground: {
      code: (values) =>
        `<SkeletonTable
  label="Loading table records"
  rows={${readPlaygroundOption(values, "rows", ["3", "6"] as const, "3")}}
  columns={columns}
/>`,
      controls: [
        {
          defaultValue: "3",
          id: "rows",
          kind: "select",
          label: "Rows",
          options: ["3", "6"],
        },
        {
          defaultValue: "4",
          id: "columns",
          kind: "select",
          label: "Columns",
          options: ["2", "4"],
        },
      ],
      description: "Change placeholder row and column counts.",
      render: SkeletonTablePlayground,
    },
    propsTypes: ["SkeletonTableProps", "SkeletonTableColumn"],
    purpose:
      "Retains semantic table headings and substitutes a decorative shaped loading body while records load.",
    recommended: [
      "Reuse the same column labels and geometry as the loaded DataTable.",
      "Provide a localized label describing the pending table.",
    ],
    responsive:
      "The table scrolls horizontally inside its own region and keeps column sizing aligned with the loaded table.",
    sizes: [],
    slug: "skeleton-table",
    states: [
      "Pending keeps real headings available and announces the busy region.",
      "Placeholder rows remain decorative and non-interactive.",
    ],
    summary:
      "Table loading placeholder retaining real headings and decorative body rows.",
    theme:
      "Uses semantic skeleton, surface, border, and text tokens in both themes.",
    usage: [
      "Show a structured table loading state when column geometry is known.",
      "Keep headings available for assistive technology while rows load.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use SkeletonRegion for predictable content that matches SkeletonList, SkeletonGrid, or SkeletonTable.",
      "Do not put interactive controls inside SkeletonRegion.",
    ],
    accessibility: [
      "Announces a named busy region through the required label while children remain hidden from assistive technology.",
      "The optional tabIndex supports keyboard scrolling for contained layouts when needed.",
    ],
    category: "feedback",
    componentName: "SkeletonRegion",
    composition:
      "Use around consumer-composed placeholders that do not fit a predefined skeleton composition, such as a detail pane or dashboard section. Keep the label specific and the inner shapes decorative.",
    discouraged: [
      "Using SkeletonRegion for everything and ignoring the structured skeleton compositions.",
      "Nesting multiple busy regions for one loading request.",
    ],
    examples: [
      {
        code: `<SkeletonRegion label="Loading dashboard">
  <SkeletonText lines={2} />
  <Skeleton height="4rem" shape="rectangular" width="100%" />
</SkeletonRegion>`,
        description:
          "A labelled busy region wraps consumer-composed placeholder shapes.",
        id: "skeleton-region-basic",
        render: () => (
          <SkeletonRegion label="Loading dashboard">
            <div className="showcaseColumn">
              <SkeletonText lines={2} />
              <Skeleton height="4rem" shape="rectangular" width="100%" />
            </div>
          </SkeletonRegion>
        ),
        title: "Composed placeholder region",
      },
    ],
    importExample: 'import { SkeletonRegion } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Non-interactive by default; the optional tabIndex allows keyboard scrolling when the region contains overflowing content.",
    ],
    mistakes: [
      "Hiding the region label and leaving assistive technology without a pending announcement.",
      "Mixing real content and placeholder shapes in the same busy region.",
    ],
    motion:
      "Contained skeleton shimmer respects shared motion tokens and becomes static under reduced motion.",
    playground: {
      code: (values) =>
        jsxSnippet(
          "SkeletonRegion",
          {
            label: "Loading dashboard",
            tabIndex: Number(
              readPlaygroundOption(
                values,
                "tabIndex",
                ["0", "-1"] as const,
                "0",
              ),
            ),
          },
          "<SkeletonText lines={2} />",
        ),
      controls: [
        {
          defaultValue: "0",
          id: "tabIndex",
          kind: "select",
          label: "Tab index",
          options: ["0", "-1"],
        },
      ],
      description: "Change whether the busy region is keyboard-focusable.",
      render: SkeletonRegionPlayground,
    },
    propsTypes: ["SkeletonRegionProps"],
    purpose:
      "Announces a localized pending state around consumer-composed placeholders for layouts outside the predefined skeleton compositions.",
    recommended: [
      "Use when content layout does not match SkeletonList, SkeletonGrid, or SkeletonTable.",
      "Keep the label specific to the region being loaded.",
    ],
    responsive:
      "The region wraps its children without owning their layout; composed placeholders follow the container.",
    sizes: [],
    slug: "skeleton-region",
    states: [
      "Pending announces the busy region label; children remain hidden from assistive technology.",
      "Optional tabIndex enables keyboard scrolling for overflowing content.",
    ],
    summary: "Named busy region for consumer-composed placeholder layouts.",
    theme:
      "Uses semantic surface tokens and passes through consumer placeholder styling in both themes.",
    usage: [
      "Wrap custom composed placeholders for detail panes or dashboard sections.",
      "Provide a localized pending label around the loading region.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use LoadingState when the pending content has a predictable structure; use a skeleton composition instead.",
      "Do not omit the label or use generic copy that does not describe what is loading.",
    ],
    accessibility: [
      "Renders a polite status region with busy state, a decorative spinner, and the supplied label and detail.",
    ],
    category: "feedback",
    componentName: "LoadingState",
    composition:
      "Use for unstructured loading areas where a skeleton would be misleading. Place it where the pending content will appear and keep the label specific to the operation.",
    discouraged: [
      "Rendering a spinner without any explanatory label for page-level loading.",
      "Using LoadingState for individual button actions where Button loading is sufficient.",
    ],
    examples: [
      storyExample(
        "loading-state",
        "loading-state-basic",
        "Labelled loading state",
        "A polite status region shows a decorative spinner with a label and supporting detail.",
        `<LoadingState detail="This can take a moment." label="Loading records" />`,
      ),
    ],
    importExample: 'import { LoadingState } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "LoadingState is non-interactive and exposes no keyboard behavior.",
    ],
    mistakes: [
      "Using LoadingState for content whose final shape is already known.",
      "Leaving the label generic when the consumer knows which records are loading.",
    ],
    motion:
      "The spinner respects reduced and disabled motion; status text remains available.",
    playground: {
      code: (values) =>
        jsxSnippet("LoadingState", {
          detail: readPlaygroundBoolean(values, "showDetail")
            ? "This can take a moment."
            : undefined,
          label: "Loading records",
        }),
      controls: [
        {
          defaultValue: true,
          id: "showDetail",
          kind: "boolean",
          label: "Detail copy",
        },
      ],
      description: "Toggle the optional supporting detail text.",
      render: LoadingStatePlayground,
    },
    propsTypes: ["LoadingStateProps"],
    purpose:
      "Renders a generic pending status with a localized label, optional detail, and a decorative spinner.",
    recommended: [
      "Use for unstructured loading where a skeleton is not appropriate.",
      "Describe the specific operation in the label.",
    ],
    responsive:
      "The status centers in its container and wraps long messages without fixed widths.",
    sizes: [],
    slug: "loading-state",
    states: [
      "Pending shows a polite busy status with label and optional detail.",
      "Reduced motion simplifies the spinner.",
    ],
    summary:
      "Generic pending status region with localized label, optional detail, and decorative spinner.",
    theme:
      "Uses semantic text, muted text, surface, and primary tokens in both themes.",
    usage: [
      "Show an unstructured pending area while content loads.",
      "Pair the status with an operation-specific label and optional detail.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use SplashScreen for page-section loading or inline operations; reserve it for blocking application startup.",
      "Do not fabricate readiness delays or progress values.",
      "Do not use it for transient toast or notification feedback.",
    ],
    accessibility: [
      "Uses caller-owned branding and localized copy with indeterminate or measured progress while the application initializes.",
      "Pass progress and progressMax only for measured startup stages; omitting progress exposes native indeterminate semantics.",
      "Optional recovery content is rendered through caller-provided children.",
      "Reduced-motion preferences simplify progress and exit transitions.",
    ],
    category: "feedback",
    componentName: "SplashScreen",
    composition:
      "Mount at the application root while startup prerequisites are genuinely blocking, provide the application name and optional logo, and dismiss it from consumer state once the application is ready.",
    discouraged: [
      "Keeping a splash screen visible after the application is interactive.",
      "Using it as a decorative intro animation on every navigation.",
      "Inventing a fixed delay before hiding it.",
    ],
    examples: [
      storyExample(
        "splash-screen",
        "splash-screen-preview",
        "Blocking startup splash preview",
        "A preview trigger opens the full-surface splash with caller branding and an accessible progress label.",
        `const [visible, setVisible] = useState(false);

<Button onClick={() => setVisible(true)}>Preview startup</Button>
<SplashScreen
  appName="Example application"
  logo={<Icon name="file-text" size={32} />}
  visible={visible}
>
  <ProgressBar label="Preparing application" />
  <Button onClick={() => setVisible(false)}>Close preview</Button>
</SplashScreen>`,
      ),
    ],
    importExample: 'import { SplashScreen } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Focusable recovery content in children keeps native keyboard behavior; the splash itself owns no shortcuts.",
    ],
    mistakes: [
      "Showing a splash before any blocking work exists.",
      "Hiding startup failures behind an infinite splash instead of exposing recovery actions.",
    ],
    motion:
      "Enter and exit transitions use shared motion tokens and respect reduced and disabled motion preferences.",
    propsTypes: ["SplashScreenProps"],
    purpose:
      "Provides a brand-neutral full-viewport startup surface for blocking initialization with caller-owned branding, copy, and recovery content.",
    recommended: [
      "Use only while startup is genuinely blocking readiness.",
      "Supply the application name and optional logo and message.",
      "Dismiss it from consumer state as soon as the application is interactive.",
    ],
    responsive:
      "The surface fills the viewport and centers responsive branding and recovery content on narrow and large screens.",
    sizes: [],
    slug: "splash-screen",
    states: [
      "Visible shows the startup surface with indeterminate or measured progress.",
      "Hidden unmounts the surface after the exit motion or immediately under reduced motion.",
      "Optional children provide recovery or preview actions.",
    ],
    summary:
      "Brand-neutral blocking startup splash with caller branding, progress, and recovery content.",
    theme:
      "Uses semantic background, text, surface, and primary tokens in light and dark themes.",
    usage: [
      "Cover the application during blocking startup initialization.",
      "Show branded startup messaging with an accessible progress indicator.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use ProgressBar without a real measured value; omit value for indeterminate work instead of inventing percentages.",
      "Do not omit the accessible label; progress needs context for assistive technology.",
    ],
    accessibility: [
      "Uses native progress semantics with the caller-provided accessible label.",
      "Indeterminate mode exposes an unnamed-value progress state.",
    ],
    category: "feedback",
    componentName: "ProgressBar",
    composition:
      "Use for measurable operations such as uploads, imports, or multi-step processing where progress is known. Pair with consumer status text and never fabricate progress when value is unknown.",
    discouraged: [
      "Showing a progress bar that animates artificially while no real progress exists.",
      "Replacing an action-level loading button with a full-width progress bar for a quick request.",
    ],
    examples: [
      {
        code: `<ProgressBar label="Preparing report" value={70} />`,
        description:
          "A measured progress bar exposes a labelled native progress value.",
        id: "progress-bar-measured",
        render: () => <ProgressBar label="Preparing report" value={70} />,
        title: "Measured progress",
      },
      storyExample(
        "progress",
        "progress-linear-circular",
        "Linear and circular progress composition",
        "Linear and circular progress indicators render together with shared labels and values.",
        `<div className="showcaseProgress">
  <ProgressBar label="Example measured progress" value={70} />
  <CircularProgress label="Example measured progress" value={70} />
</div>`,
      ),
    ],
    importExample: 'import { ProgressBar } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "ProgressBar is non-interactive and exposes no keyboard behavior.",
    ],
    mistakes: [
      "Hardcoding max values without matching the consumer's measurement scale.",
      "Showing 0% during an indeterminate request instead of omitting value.",
    ],
    motion:
      "Indeterminate animation follows shared motion tokens and respects reduced motion.",
    playground: {
      code: (values) => {
        const indeterminate = readPlaygroundBoolean(values, "indeterminate");
        const value = readPlaygroundOption(
          values,
          "value",
          ["0", "40", "70", "100"] as const,
          "70",
        );
        return jsxSnippet("ProgressBar", {
          label: "Preparing report",
          value: indeterminate ? undefined : Number(value),
        });
      },
      controls: [
        {
          defaultValue: "70",
          id: "value",
          kind: "select",
          label: "Value",
          options: ["0", "40", "70", "100"],
        },
        {
          defaultValue: false,
          id: "indeterminate",
          kind: "boolean",
          label: "Indeterminate",
        },
      ],
      description: "Change measured progress or render an indeterminate bar.",
      render: ProgressBarPlayground,
    },
    propsTypes: ["ProgressBarProps"],
    purpose:
      "Renders a native determinate or indeterminate progress bar with a caller-provided accessible label.",
    recommended: [
      "Use value for real measured progress and omit it for indeterminate work.",
      "Provide a specific label describing the operation.",
    ],
    responsive:
      "Bars fill their container width in responsive layouts and align with surrounding progress controls.",
    sizes: [],
    slug: "progress-bar",
    states: [
      "Measured progress exposes the current value and max, including zero.",
      "Indeterminate mode omits value and renders a moving track indicator.",
      "Reduced motion stops indeterminate movement and simplifies transitions.",
    ],
    summary:
      "Native determinate or indeterminate progress bar with accessible label.",
    theme: "Uses semantic primary, track, and text tokens in both themes.",
    usage: [
      "Show measurable progress for uploads, imports, or processing tasks.",
      "Use indeterminate mode when progress cannot be measured.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use CircularProgress for long text or complex progress regions; use ProgressBar.",
      "Do not invent values when progress is unknown.",
    ],
    accessibility: [
      "Exposes progressbar semantics with a required accessible label and clamped value.",
    ],
    category: "feedback",
    componentName: "CircularProgress",
    composition:
      "Use in compact spaces where a circular indicator fits, such as upload tiles or dashboard metrics. Pair with explicit status text when the value has a numeric meaning.",
    discouraged: [
      "Rendering multiple circular progress indicators for one action.",
      "Using circular progress for inline button loading; Button owns its loading indicator.",
    ],
    examples: [
      {
        code: `<CircularProgress label="Upload progress" value={70} />`,
        description:
          "A labelled SVG progress indicator shows a measured value in a compact space.",
        id: "circular-progress-measured",
        render: () => <CircularProgress label="Upload progress" value={70} />,
        title: "Measured circular progress",
      },
    ],
    importExample: 'import { CircularProgress } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "CircularProgress is non-interactive and exposes no keyboard behavior.",
    ],
    mistakes: [
      "Passing values outside the progress range without relying on the component's clamp.",
      "Omitting the required label.",
    ],
    motion:
      "Updates are immediate; no rotation animation is attached to measured progress.",
    playground: {
      code: (values) =>
        jsxSnippet("CircularProgress", {
          label: "Upload progress",
          size: Number(
            readPlaygroundOption(values, "size", ["32", "48"] as const, "48"),
          ),
          value: Number(
            readPlaygroundOption(
              values,
              "value",
              ["25", "50", "75", "100"] as const,
              "75",
            ),
          ),
        }),
      controls: [
        {
          defaultValue: "70",
          id: "value",
          kind: "select",
          label: "Value",
          options: ["25", "50", "75", "100"],
        },
        {
          defaultValue: "48",
          id: "size",
          kind: "select",
          label: "Size",
          options: ["32", "48"],
        },
      ],
      description: "Change measured value and indicator size.",
      render: CircularProgressPlayground,
    },
    propsTypes: ["CircularProgressProps"],
    purpose:
      "Renders an SVG determinate progress indicator with progressbar semantics, clamped value, and caller-provided label.",
    recommended: [
      "Use for compact measured progress where a circular indicator communicates the metric.",
      "Always provide a localized label.",
    ],
    responsive:
      "The indicator keeps its requested size and aligns within compact tiles or toolbar slots.",
    sizes: ["32", "48"],
    slug: "circular-progress",
    states: [
      "Measured progress shows the clamped value and accessible label.",
      "No indeterminate mode; use Spinner for unknown progress.",
    ],
    summary:
      "Compact SVG determinate progress indicator with accessible label and clamped value.",
    theme: "Uses semantic primary and track tokens in both themes.",
    usage: [
      "Show compact measured progress in tiles, upload rows, or dashboards.",
      "Use with a clear numeric or status context.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Toast for errors that require user action or form validation; show inline feedback or a Dialog.",
      "Do not stack multiple toasts for one event or rely on auto-dismiss for critical information.",
    ],
    accessibility: [
      "Uses semantic status or alert roles with the supplied title, description, and optional action labels.",
      "Actions and close controls are native buttons; timers can be disabled through duration={0} for persistent messages.",
      "Motion respects reduced-motion preferences during enter and exit.",
    ],
    category: "feedback",
    componentName: "Toast",
    composition:
      "Use for transient confirmation such as a saved change with an optional Undo action. Keep open state in the consumer, provide localized labels, and pair with a stable toast area for multiple notifications.",
    discouraged: [
      "Using toasts for validation errors that belong next to the fields.",
      "Auto-dismissing notifications that contain irreversible consequences without user confirmation.",
    ],
    examples: [
      {
        code: `const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)} variant="outline">
  Show saved toast
</Button>
<Toast
  actionLabel="Undo"
  closeLabel="Dismiss notification"
  description="The example change was saved."
  duration={0}
  onAction={() => setIsOpen(false)}
  onClose={() => setIsOpen(false)}
  onOpenChange={setIsOpen}
  open={isOpen}
  title="Saved"
  variant="success"
/>`,
        description:
          "A controlled success toast confirms a change and offers an undo action and dismissal.",
        id: "toast-controlled",
        render: () => <ToastExample />,
        title: "Saved confirmation with undo",
      },
    ],
    importExample: 'import { Toast } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Toast actions and the close control are native buttons; Escape dismissal behavior follows the consumer configuration.",
    ],
    mistakes: [
      "Omitting closeLabel or actionLabel while rendering those controls.",
      "Using duration={0} but never updating open state when the user dismisses.",
    ],
    motion:
      "Enter and exit motion follows the shared motion preference and removes immediately under reduced motion.",
    playground: {
      code: (values) =>
        `<Toast
  open={open}
  onOpenChange={setOpen}
  title="Saved"
  description="The example change was saved."
  variant="${readPlaygroundOption(
    values,
    "variant",
    ["neutral", "success", "warning", "danger", "info"] as const,
    "success",
  )}"
  position="${readPlaygroundOption(
    values,
    "position",
    ["top-right", "bottom-right", "top-left", "bottom-left"] as const,
    "bottom-right",
  )}"
  duration={0}
  actionLabel="Undo"
  closeLabel="Dismiss notification"
/>`,
      controls: [
        {
          defaultValue: "success",
          id: "variant",
          kind: "select",
          label: "Variant",
          options: ["neutral", "success", "warning", "danger", "info"],
        },
        {
          defaultValue: "bottom-right",
          id: "position",
          kind: "select",
          label: "Position",
          options: ["top-right", "bottom-right", "top-left", "bottom-left"],
        },
      ],
      description: "Change the semantic variant and fixed viewport position.",
      render: ToastPlayground,
    },
    propsTypes: ["ToastProps", "ToastVariant", "ToastPosition"],
    purpose:
      "Renders a generic transient status notification with semantic variants, optional action, timed or controlled close, and fixed viewport positioning.",
    recommended: [
      "Use for transient success or informational confirmation with an optional undo.",
      "Keep open state in consumer code and provide localized title, description, action, and close labels.",
      "Use duration={0} for persistent messages.",
    ],
    responsive:
      "Toasts anchor to the configured viewport corner within safe margins and fit narrow screens without covering primary controls.",
    sizes: [],
    slug: "toast",
    states: [
      "Open shows the notification with its variant, title, description, optional action, and close action.",
      "Closed unmounts after the exit motion or immediately under reduced motion.",
      "Duration controls timed dismissal; duration={0} keeps it visible until closed.",
    ],
    summary:
      "Transient status notification with semantic variants, optional action, and viewport positioning.",
    theme:
      "Uses semantic status backgrounds, borders, and text tokens for each variant in both themes.",
    usage: [
      "Confirm a completed action with an optional undo.",
      "Surface non-blocking informational status that the user can dismiss.",
    ],
    variants: ["neutral", "success", "warning", "danger", "info"],
  },
];
