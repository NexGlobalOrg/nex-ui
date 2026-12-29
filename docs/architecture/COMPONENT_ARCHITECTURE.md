# Component architecture

## Stable field and overlay geometry

Single-line controls should retain their outer dimensions as their internal
state changes. Reserve action slots, allow text regions to shrink and truncate,
and keep decorative icons at the trailing edge without shrinking. Selection
overlays use the shared positioning adapter's anchor-width option; generic
popovers may size independently. Motion uses the shared tokens and must not
change layout geometry. Unit tests cover structure and behavior; real rendered
dimensions require manual browser inspection.

Components are grouped by responsibility under `src/components/`: actions,
inputs, data display, feedback, overlays, and theme controls. Accessibility
mechanisms live under `src/accessibility/`; theme contracts and token
application live under `src/themes/` and `src/providers/`.

Product-specific form validation, records, translation keys, API calls,
navigation, and business status mapping belong to consuming applications.
Generic components accept caller-owned text and callbacks and do not know
about NexSignVault.

Before adding a component, inspect the inventory and gallery, check whether
composition meets the requirement, and add an API only for a distinct reusable
responsibility. Every implemented public component requires a story, focused
behavior tests, and theme/accessibility coverage appropriate to its behavior.

See the [component inventory](../design/COMPONENT_INVENTORY.md) and
[reuse-first skill](../../.agents/skills/component-development/SKILL.md).
