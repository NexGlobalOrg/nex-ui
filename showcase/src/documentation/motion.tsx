import { MotionPresence, MotionProvider } from "@/index.js";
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
 * Renders the MotionProvider playground preview for the selected mode.
 *
 * @param props - Current playground control values.
 * @returns A provider-wrapped presence preview.
 */
function MotionProviderPlayground({ values }: PlaygroundRenderProps) {
  const mode = readPlaygroundOption(
    values,
    "mode",
    ["system", "reduced", "none"] as const,
    "system",
  );
  return (
    <MotionProvider mode={mode}>
      <MotionPresence
        className="showcaseMotionSurface"
        preset="fade-up"
        visible
      >
        <p>Motion follows the provider mode.</p>
      </MotionPresence>
    </MotionProvider>
  );
}

/**
 * Renders the MotionPresence playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A live presence preview.
 */
function MotionPresencePlayground({ values }: PlaygroundRenderProps) {
  const preset = readPlaygroundOption(
    values,
    "preset",
    ["fade", "fade-up", "scale", "slide-up"] as const,
    "fade-up",
  );
  return (
    <MotionPresence
      className="showcaseMotionSurface"
      preset={preset}
      visible={readPlaygroundBoolean(values, "visible")}
    >
      <p>Presence remains mounted during its enter and exit transition.</p>
    </MotionPresence>
  );
}

/**
 * Renders a reduced-motion provider around a presence surface.
 *
 * @returns A provider and presence composition with reduced motion.
 */
function MotionProviderExample() {
  return (
    <MotionProvider mode="reduced">
      <MotionPresence
        className="showcaseMotionSurface"
        preset="fade-up"
        visible
      >
        <p>Reduced motion keeps content available without travel.</p>
      </MotionPresence>
    </MotionProvider>
  );
}

/**
 * Documentation entries for motion provider and presence components.
 */
export const motionDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not use MotionProvider to change unrelated styling or to hide content when motion is disabled.",
      "Do not mount a separate provider per component; scope it around the region that shares a preference.",
    ],
    accessibility: [
      "System preferences are read through matchMedia and remain the default when mode is system.",
      "Reduced or disabled preferences are shared with components so they can substitute non-moving states.",
    ],
    category: "motion",
    componentName: "MotionProvider",
    composition:
      "Wrap the application root or an isolated preview region, and override mode only for explicit user settings. Components such as MotionPresence, Toast, and overlays consume the resolved preference.",
    discouraged: [
      "Disabling motion globally to work around one poorly behaving transition instead of fixing the component.",
      "Reading matchMedia separately in each component instead of sharing the provider preference.",
    ],
    examples: [
      {
        code: `<MotionProvider mode="reduced">
  <MotionPresence preset="fade-up" visible>
    <p>Reduced motion keeps content available without travel.</p>
  </MotionPresence>
</MotionProvider>`,
        description:
          "A provider mode overrides the OS preference for its descendant motion components.",
        id: "motion-provider-reduced",
        render: () => <MotionProviderExample />,
        title: "Reduced motion scope",
      },
    ],
    importExample: 'import { MotionProvider } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "MotionProvider adds no keyboard interaction; keyboard behavior belongs to the components inside it.",
    ],
    mistakes: [
      'Assuming mode="system" always enables motion; the operating system preference can resolve to reduced.',
      "Remounting providers on every render and re-subscribing to media queries.",
    ],
    motion:
      "Shares system, reduced, or disabled motion preference and scopes motion token overrides to its subtree.",
    playground: {
      code: (values) => {
        const mode = readPlaygroundOption(
          values,
          "mode",
          ["system", "reduced", "none"] as const,
          "system",
        );
        return jsxSnippet(
          "MotionProvider",
          { mode },
          '<MotionPresence visible preset="fade-up"><p>Motion follows the provider mode.</p></MotionPresence>',
        );
      },
      controls: [
        {
          defaultValue: "system",
          id: "mode",
          kind: "select",
          label: "Mode",
          options: ["system", "reduced", "none"],
        },
      ],
      description:
        "Switch the provider mode while observing the presence surface behavior.",
      render: MotionProviderPlayground,
    },
    propsTypes: [
      "MotionProviderProps",
      "MotionMode",
      "MotionPreference",
      "ResolvedMotionPreference",
    ],
    purpose:
      "Shares a resolved motion preference and scopes motion token overrides for descendant Nex UI components.",
    recommended: [
      "Mount one provider at the application root and use system mode by default.",
      "Use explicit reduced or none modes only for user-controlled motion settings.",
    ],
    responsive:
      "The provider renders no layout; contained components keep their own responsive behavior.",
    sizes: [],
    slug: "motion-provider",
    states: [
      "System mode resolves standard or reduced from the operating-system reduce-motion preference.",
      "Reduced and none modes override the system preference and update descendant components immediately.",
      "System preference changes are observed while mounted.",
    ],
    summary:
      "Application motion preference provider and scoped motion token overrides.",
    theme:
      "Does not alter color tokens; motion token overrides compose independently with light and dark themes.",
    usage: [
      "Provide a shared motion preference for component transitions and presence behavior.",
      "Scope an explicit reduced or disabled mode for an embedded region or settings preview.",
    ],
    variants: ["system", "reduced", "none"],
  },
  {
    avoid: [
      "Do not use MotionPresence for content that must stay mounted or interactive while hidden; unmount or disable inert content yourself.",
      "Do not rely on exit animation to perform data cleanup; use onExitComplete for post-exit effects.",
    ],
    accessibility: [
      "Exiting content is hidden from assistive technology and made inert by default so focus cannot enter it.",
      "Reduced and disabled motion remove the content immediately without a spatial transition.",
    ],
    category: "motion",
    componentName: "MotionPresence",
    composition:
      "Wrap dismissible surfaces and status cards whose presence changes, such as Toast, inline notices, or reversible panels. Combine with MotionProvider to verify reduced-motion behavior.",
    discouraged: [
      "Applying MotionPresence to every static element and adding unnecessary transition wrappers.",
      "Implementing custom enter/exit timers that ignore the shared motion preference.",
    ],
    examples: [
      storyExample(
        "motion-presence",
        "motion-presence-preferences",
        "Presence under each motion preference",
        "Toggle a surface while switching between system, reduced, and disabled motion preferences.",
        `const [isVisible, setIsVisible] = useState(true);

<MotionProvider mode={motionMode}>
  <Button onClick={() => setIsVisible((current) => !current)}>
    {isVisible ? "Close surface" : "Open surface"}
  </Button>
  <MotionPresence className="showcaseMotionSurface" preset="fade-up" visible={isVisible}>
    <p>Motion follows the latest state and remains reversible.</p>
  </MotionPresence>
</MotionProvider>`,
      ),
    ],
    importExample: 'import { MotionPresence } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "MotionPresence does not intercept keyboard input; exiting content becomes inert so focus cannot remain inside it.",
    ],
    mistakes: [
      "Reading animation duration from consumer constants instead of motion tokens.",
      "Expecting onExitComplete to fire when reduced motion removes content immediately without an exit effect.",
    ],
    motion:
      "Keeps controlled content mounted for interruptible enter/exit transitions, uses preset motion tokens, and removes content immediately when motion is reduced or disabled.",
    playground: {
      code: (values) =>
        jsxSnippet(
          "MotionPresence",
          {
            preset: readPlaygroundOption(
              values,
              "preset",
              ["fade", "fade-up", "scale", "slide-up"] as const,
              "fade-up",
            ),
            visible: readPlaygroundBoolean(values, "visible"),
          },
          "<p>Presence remains mounted during its enter and exit transition.</p>",
        ),
      controls: [
        {
          defaultValue: "fade-up",
          id: "preset",
          kind: "select",
          label: "Preset",
          options: ["fade", "fade-up", "scale", "slide-up"],
        },
        {
          defaultValue: true,
          id: "visible",
          kind: "boolean",
          label: "Visible",
        },
      ],
      description:
        "Toggle visibility and choose a motion preset to inspect enter and exit states.",
      render: MotionPresencePlayground,
    },
    propsTypes: [
      "MotionPresenceProps",
      "MotionPresencePreset",
      "MotionPresenceRenderState",
    ],
    purpose:
      "Keeps controlled content mounted long enough for an enter or exit transition while respecting the shared motion preference.",
    recommended: [
      "Use for dismissible overlays and status surfaces that enter and leave the DOM.",
      "Use the render-state children form when exiting content needs to disable itself.",
      "Keep the visible prop controlled by consumer state.",
    ],
    responsive:
      "Presence wraps caller content without its own layout; the content's responsive sizing remains intact during transitions.",
    sizes: [],
    slug: "motion-presence",
    states: [
      "Visible content enters with the selected preset.",
      "Exiting content stays mounted for the exit transition, becomes inert and hidden when configured, and unmounts after completion.",
      "Reduced or disabled motion unmounts content immediately.",
    ],
    summary:
      "Controlled presence wrapper for interruptible enter and exit transitions.",
    theme:
      "Presence changes opacity and transform through shared motion tokens; colors come from caller content.",
    usage: [
      "Animate cards, notices, and overlays as they enter and exit the interface.",
      "Coordinate cleanup with onExitComplete when mounted content must finish an effect before removal.",
    ],
    variants: ["fade", "fade-up", "scale", "slide-up"],
  },
];
