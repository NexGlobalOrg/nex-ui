import { useState } from "react";

import {
  AlertDialog,
  Button,
  Dialog,
  DropdownMenu,
  Popover,
  TextInput,
} from "@/index.js";
import type { DropdownMenuItem } from "@/index.js";
import type {
  ComponentDocumentation,
  PlaygroundRenderProps,
} from "@showcase/documentation/documentation-model.js";
import {
  readPlaygroundBoolean,
  readPlaygroundOption,
} from "@showcase/documentation/documentation-model.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

/**
 * Renders the Dialog playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A trigger and controlled dialog.
 */
function DialogPlayground({ values }: PlaygroundRenderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const size = readPlaygroundOption(
    values,
    "size",
    ["sm", "md", "lg"] as const,
    "md",
  );
  const showFooter = readPlaygroundBoolean(values, "showFooter");
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open dialog</Button>
      <Dialog
        closeLabel="Close example dialog"
        description="This modal is a generic Nex UI surface."
        {...(showFooter
          ? {
              footer: (
                <>
                  <Button onClick={() => setIsOpen(false)} variant="secondary">
                    Cancel
                  </Button>
                  <Button onClick={() => setIsOpen(false)}>Save example</Button>
                </>
              ),
            }
          : {})}
        onOpenChange={setIsOpen}
        open={isOpen}
        size={size}
        title="Example dialog"
      >
        <div className="showcaseColumn">
          <label className="showcaseField">
            Example name
            <TextInput defaultValue="Example document" />
          </label>
          <p>
            Dialog body content scrolls independently while the header and
            footer remain available.
          </p>
        </div>
      </Dialog>
    </>
  );
}

/**
 * Renders the AlertDialog playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A trigger and controlled confirmation dialog.
 */
function AlertDialogPlayground({ values }: PlaygroundRenderProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="secondary">
        Open alert dialog
      </Button>
      <AlertDialog
        cancelLabel="Cancel"
        confirmLabel="Delete document"
        confirmLoading={readPlaygroundBoolean(values, "confirmLoading")}
        confirmLoadingLabel="Deleting document"
        description="The consumer owns the confirmation consequence and performs the request."
        destructive={readPlaygroundBoolean(values, "destructive")}
        onCancel={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
        onOpenChange={setIsOpen}
        open={isOpen}
        title="Delete document?"
      />
    </>
  );
}

/**
 * Renders the Popover playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A trigger and anchored popover.
 */
function PopoverPlayground({ values }: PlaygroundRenderProps) {
  const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const side = readPlaygroundOption(
    values,
    "side",
    ["bottom", "top", "left", "right"] as const,
    "bottom",
  );
  const align = readPlaygroundOption(
    values,
    "align",
    ["start", "center", "end"] as const,
    "start",
  );
  const placementStrategy = readPlaygroundOption(
    values,
    "placementStrategy",
    ["flip", "auto"] as const,
    "flip",
  );
  return (
    <>
      <Button
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        id="showcase-popover-playground-trigger"
        onClick={(event) => {
          const isSameAnchor = anchorElement === event.currentTarget;
          setAnchorElement(event.currentTarget);
          setIsOpen(isSameAnchor ? !isOpen : true);
        }}
        variant="outline"
      >
        Anchored popover
      </Button>
      {anchorElement === null ? null : (
        <Popover
          align={align}
          anchorElement={anchorElement}
          id="showcase-popover-playground"
          labelledBy="showcase-popover-playground-trigger"
          onClose={() => setIsOpen(false)}
          open={isOpen}
          placementStrategy={placementStrategy}
          side={side}
        >
          <div className="showcaseColumn">
            <p>
              The popover follows its anchor and flips or scrolls within the
              available viewport space.
            </p>
          </div>
        </Popover>
      )}
    </>
  );
}

/**
 * Renders the DropdownMenu playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A contextual menu trigger with action feedback.
 */
function DropdownMenuPlayground({ values }: PlaygroundRenderProps) {
  const [lastAction, setLastAction] = useState("No action selected");
  const items: readonly DropdownMenuItem[] = [
    {
      accessibleLabel: "Rename Agreement",
      icon: "pencil",
      id: "rename",
      label: "Rename",
      onSelect: () => {
        setLastAction("Rename selected");
      },
    },
    {
      accessibleLabel: "Duplicate Agreement",
      icon: "copy",
      id: "duplicate",
      label: "Duplicate",
      onSelect: () => {
        setLastAction("Duplicate selected");
      },
    },
    {
      accessibleLabel: "Delete Agreement",
      icon: "trash",
      id: "delete",
      label: "Delete",
      onSelect: () => {
        setLastAction("Delete selected");
      },
      variant: "destructive",
    },
  ];
  return (
    <div className="showcaseRow">
      <DropdownMenu
        align={readPlaygroundOption(
          values,
          "align",
          ["start", "center", "end"] as const,
          "end",
        )}
        disabled={readPlaygroundBoolean(values, "disabled")}
        items={items}
        side={readPlaygroundOption(
          values,
          "side",
          ["bottom", "top", "left", "right"] as const,
          "bottom",
        )}
        triggerLabel="Actions for Agreement"
      />
      <span aria-live="polite">{lastAction}</span>
    </div>
  );
}

/**
 * Renders a controlled destructive confirmation dialog example.
 *
 * @returns A delete action trigger and confirmation dialog.
 */
function AlertDialogExample() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="secondary">
        Delete document
      </Button>
      <AlertDialog
        cancelLabel="Keep document"
        confirmLabel="Delete document"
        description="This example permanently removes the document from the workspace."
        destructive
        onCancel={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
        onOpenChange={setIsOpen}
        open={isOpen}
        title="Delete document?"
      />
    </>
  );
}

/**
 * Documentation entries for overlay components.
 */
export const overlaysDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not build custom modal surfaces for standard dialogs; compose Dialog header, body, and footer slots instead.",
      "Do not use Dialog for non-blocking contextual information; use Popover or DropdownMenu.",
      "Do not put primary navigation inside a modal dialog.",
    ],
    accessibility: [
      "Requires an accessible name through title or titleId; description is associated with the dialog.",
      "Traps focus while open, supports Escape dismissal when enabled, and restores focus on close.",
      "Portalled content mirrors the nearest theme scope and motion preference.",
    ],
    category: "overlays",
    componentName: "Dialog",
    composition:
      "Use for focused tasks and confirmations that require blocking context. Compose body content and a footer with secondary cancel first and a trailing primary action. Use AlertDialog for standard confirmations and DropdownMenu for entity actions.",
    discouraged: [
      "Rendering a custom overlay div with role dialog instead of the public component.",
      "Placing more than one primary action in the footer.",
      "Using product-specific width overrides instead of the size variants.",
    ],
    examples: [
      storyExample(
        "dialog-alert-dialog-toast",
        "dialog-alert-toast-composition",
        "Dialog, AlertDialog, and Toast surfaces",
        "A composed wide dialog with footer actions, a confirmation alert, and a transient toast demonstrate shared overlay feedback.",
        `<Dialog
  closeLabel="Close example dialog"
  description="This modal is a generic Nex UI surface."
  footer={
    <>
      <Button onClick={() => setDialogOpen(false)} variant="secondary">Cancel</Button>
      <Button onClick={() => setDialogOpen(false)}>Save example</Button>
    </>
  }
  open={dialogOpen}
  onOpenChange={setDialogOpen}
  size="lg"
  title="Example dialog"
>
  <p>Long dialog content scrolls inside the body.</p>
</Dialog>`,
      ),
    ],
    importExample: 'import { Dialog } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Escape dismisses the dialog when closeOnEscape is enabled.",
      "Tab and Shift+Tab cycle within the dialog; focus returns to the trigger or returnFocusRef on exit.",
    ],
    mistakes: [
      "Omitting title and titleId, leaving the dialog without an accessible name.",
      "Passing open without updating it through onOpenChange.",
      "Building a custom close button instead of using closeLabel.",
    ],
    motion:
      "Enter and exit use shared overlay motion tokens; reduced and disabled motion remove the dialog immediately.",
    playground: {
      code: (values) => {
        const size = readPlaygroundOption(
          values,
          "size",
          ["sm", "md", "lg"] as const,
          "md",
        );
        const showFooter = readPlaygroundBoolean(values, "showFooter");
        return [
          "<Dialog",
          '  title="Example dialog"',
          '  description="This modal is a generic Nex UI surface."',
          '  closeLabel="Close example dialog"',
          `  size="${size}"`,
          "  open={open}",
          "  onOpenChange={setOpen}",
          showFooter ? "  footer={<DialogActions />}" : "",
          ">",
          "  <DialogBody />",
          "</Dialog>",
        ]
          .filter((line) => line.length > 0)
          .join("\n");
      },
      controls: [
        {
          defaultValue: "md",
          id: "size",
          kind: "select",
          label: "Size",
          options: ["sm", "md", "lg"],
        },
        {
          defaultValue: true,
          id: "showFooter",
          kind: "boolean",
          label: "Footer actions",
        },
      ],
      description: "Change the dialog width variant and footer presence.",
      render: DialogPlayground,
    },
    propsTypes: ["DialogProps"],
    purpose:
      "Renders a named modal surface with header, independently scrolling body, optional footer, size variants, and focus containment through a portal.",
    recommended: [
      "Use for focused tasks, forms, and confirmations that require blocking context.",
      "Provide title and description and keep cancel before the trailing primary action.",
      "Use AlertDialog for standard confirmations and DropdownMenu for entity actions.",
    ],
    responsive:
      "The surface constrains to the viewport, scrolls its body independently, and uses sm/md/lg sizes instead of fixed pixel widths.",
    sizes: ["sm", "md", "lg"],
    slug: "dialog",
    states: [
      "Open mounts the modal and moves focus into it; close requests dismiss through Escape, backdrop, or the header action.",
      "closeDisabled blocks dismissal while a blocking operation is pending.",
      "Exit waits for motion completion unless reduced motion removes it immediately.",
    ],
    summary:
      "Named modal surface with header, scrolling body, footer actions, size variants, and focus containment.",
    theme:
      "Mirrors the nearest theme scope and uses semantic overlay, surface, border, and text tokens in both themes.",
    usage: [
      "Present a focused task or form that requires the user's attention.",
      "Confirm an action with a composed footer and cancel-first action order.",
    ],
    variants: ["sm", "md", "lg"],
  },
  {
    avoid: [
      "Do not use AlertDialog for complex forms or multi-step workflows; use Dialog with composed content.",
      "Do not use it for non-destructive confirmations that need confirmation copy or branding outside the standard footer.",
    ],
    accessibility: [
      "Renders a dialog with alertdialog semantics when required by the component and native cancel and confirm actions.",
      "The title and description name the confirmation and its consequence.",
      "Pending confirmation reports loading through the confirm action.",
    ],
    category: "overlays",
    componentName: "AlertDialog",
    composition:
      "Use for short, consequential yes/no confirmations such as deleting a document. Put the destructive choice in confirmLabel, keep cancel first, and perform the request after onConfirm while setting confirmLoading.",
    discouraged: [
      "Using an alert dialog for routine informational messages that need no decision.",
      "Hiding the consequence in generic copy instead of explaining what happens.",
    ],
    examples: [
      {
        code: `const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)} variant="secondary">
  Delete document
</Button>
<AlertDialog
  cancelLabel="Keep document"
  confirmLabel="Delete document"
  description="This example permanently removes the document from the workspace."
  destructive
  onCancel={() => setIsOpen(false)}
  onConfirm={() => setIsOpen(false)}
  onOpenChange={setIsOpen}
  open={isOpen}
  title="Delete document?"
/>`,
        description:
          "A destructive confirmation explains the consequence and exposes cancel-first actions.",
        id: "alert-dialog-confirmation",
        render: () => <AlertDialogExample />,
        title: "Destructive confirmation",
      },
    ],
    importExample: 'import { AlertDialog } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Escape requests cancellation when enabled; Tab follows the dialog focus containment.",
      "Cancel and confirm actions are native buttons.",
    ],
    mistakes: [
      "Ordering the confirm action before cancel.",
      "Not setting confirmLoading while the consumer requests the confirmation action.",
    ],
    motion:
      "Uses the shared Dialog presence motion and respects reduced-motion preferences.",
    playground: {
      code: (values) => {
        const destructive = readPlaygroundBoolean(values, "destructive");
        const confirmLoading = readPlaygroundBoolean(values, "confirmLoading");
        return [
          "<AlertDialog",
          '  title="Delete document?"',
          '  description="The consumer owns the confirmation consequence and performs the request."',
          '  cancelLabel="Cancel"',
          '  confirmLabel="Delete document"',
          destructive ? "  destructive" : "",
          confirmLoading ? "  confirmLoading" : "",
          "  open={open}",
          "  onOpenChange={setOpen}",
          "  onConfirm={confirmDelete}",
          "  onCancel={() => setOpen(false)}",
          "/>",
        ]
          .filter((line) => line.length > 0)
          .join("\n");
      },
      controls: [
        {
          defaultValue: true,
          id: "destructive",
          kind: "boolean",
          label: "Destructive",
        },
        {
          defaultValue: false,
          id: "confirmLoading",
          kind: "boolean",
          label: "Confirm loading",
        },
      ],
      description:
        "Toggle destructive emphasis and pending confirmation state.",
      render: AlertDialogPlayground,
    },
    propsTypes: ["AlertDialogProps"],
    purpose:
      "Composes a standard confirmation dialog from Dialog with cancel-first native actions, destructive emphasis, and pending confirmation state.",
    recommended: [
      "Use for short consequential decisions with explicit consequence copy.",
      "Order cancel first and confirm last; set destructive for irreversible actions.",
      "Set confirmLoading while the consumer performs the action.",
    ],
    responsive:
      "Inherits Dialog viewport constraints and button reflow in narrow containers.",
    sizes: ["sm", "md", "lg"],
    slug: "alert-dialog",
    states: [
      "Open shows cancel and confirm actions with the confirmation consequence.",
      "confirmLoading disables repeat confirmation while pending.",
      "Destructive uses semantic danger emphasis.",
    ],
    summary:
      "Generic confirmation dialog with cancel-first actions, destructive variant, and pending state.",
    theme:
      "Inherits Dialog semantic overlay and surface tokens in both themes.",
    usage: [
      "Confirm deletion, removal, or other consequential actions.",
      "Ask a short yes/no question before running consumer logic.",
    ],
    variants: ["default", "destructive"],
  },
  {
    avoid: [
      "Do not use Popover for modal tasks that need focus containment and a backdrop; use Dialog.",
      "Do not reimplement positioning, collision handling, or portals with product-specific offsets.",
    ],
    accessibility: [
      "Requires an accessible name through labelledBy and supports dialog, listbox, menu, or presentation roles.",
      "Escape and outside pointer dismissal call onClose; focus ownership is configurable through manageFocus.",
      "Portalled content mirrors the nearest theme scope and motion preference.",
    ],
    category: "overlays",
    componentName: "Popover",
    composition:
      "Use as the anchoring primitive for Select, MultiSelect, DropdownMenu, FilterPopover, and CommandSearch. Compose custom anchored surfaces with an explicit trigger relationship and accessible role.",
    discouraged: [
      "Placing the overlay with absolute positioning in consumer CSS.",
      "Using a popover for full-screen blocking tasks.",
    ],
    examples: [
      storyExample(
        "popover",
        "popover-placement",
        "Placement, collision, and corner behavior",
        "Anchored popover triggers at four corners with side, alignment, and placement strategy controls exercise collision handling.",
        `<Popover
  anchorElement={anchorElement}
  id="example-popover"
  labelledBy="example-popover-trigger"
  open={isOpen}
  onClose={() => setIsOpen(false)}
  side={side}
  align={align}
  placementStrategy={placementStrategy}
>
  <div>Anchored content</div>
</Popover>`,
      ),
    ],
    importExample: 'import { Popover } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Escape closes the surface and invokes onClose.",
      "With manageFocus enabled, focus moves into the surface and returns to its anchor on close.",
    ],
    mistakes: [
      "Passing an anchorElement that is not the trigger rendered in the DOM.",
      "Omitting labelledBy and leaving a dialog-role popover unnamed.",
      "Ignoring the flip or auto strategy and adding manual offsets to compensate for clipping.",
    ],
    motion:
      "Placement-aware enter and exit transitions use shared motion tokens and respect reduced motion.",
    playground: {
      code: (values) =>
        [
          "<Popover",
          "  anchorElement={anchorElement}",
          '  id="example-popover"',
          '  labelledBy="example-popover-trigger"',
          "  open={open}",
          "  onClose={() => setOpen(false)}",
          `  side="${readPlaygroundOption(
            values,
            "side",
            ["bottom", "top", "left", "right"] as const,
            "bottom",
          )}"`,
          `  align="${readPlaygroundOption(
            values,
            "align",
            ["start", "center", "end"] as const,
            "start",
          )}"`,
          `  placementStrategy="${readPlaygroundOption(
            values,
            "placementStrategy",
            ["flip", "auto"] as const,
            "flip",
          )}"`,
          ">",
          "  <div>Anchored content</div>",
          "</Popover>",
        ].join("\n"),
      controls: [
        {
          defaultValue: "bottom",
          id: "side",
          kind: "select",
          label: "Side",
          options: ["bottom", "top", "left", "right"],
        },
        {
          defaultValue: "start",
          id: "align",
          kind: "select",
          label: "Alignment",
          options: ["start", "center", "end"],
        },
        {
          defaultValue: "flip",
          id: "placementStrategy",
          kind: "select",
          label: "Placement",
          options: ["flip", "auto"],
        },
      ],
      description:
        "Change the preferred side, alignment, and collision strategy on the anchored surface.",
      render: PopoverPlayground,
    },
    propsTypes: [
      "PopoverProps",
      "PopoverSide",
      "PopoverAlignment",
      "PopoverPlacementStrategy",
    ],
    purpose:
      "Renders a named trigger-anchored dialog or listbox surface with preferred-side fallback or best-fit placement, shifting, and available-space sizing through a portal.",
    recommended: [
      "Use the shared primitive for anchored overlays instead of custom floating positioning.",
      "Choose side and alignment from caller context and let flip or auto handle collisions.",
      "Set manageFocus and role to match the surface semantics.",
    ],
    responsive:
      "The surface shifts within its collision boundary, constrains to available space, scrolls when needed, and flips on small viewports.",
    sizes: [],
    slug: "popover",
    states: [
      "Open renders the positioned surface; close requests dismissal through Escape, outside pointer, or consumer state.",
      "matchAnchorWidth aligns selection triggers with their anchors.",
      "Reduced motion removes transitions immediately.",
    ],
    summary:
      "Named trigger-anchored overlay with collision-aware placement, portal scoping, and focus ownership.",
    theme:
      "Mirrors the nearest theme scope and motion preference into the portal and uses semantic overlay and surface tokens.",
    usage: [
      "Compose custom anchored surfaces with shared positioning and collision behavior.",
      "Serve as the primitive for selection, menu, filter, and search overlays.",
    ],
    variants: ["flip", "auto"],
  },
  {
    avoid: [
      "Do not use DropdownMenu for primary page navigation or a single obvious action; use a visible Button.",
      "Do not put confirmation flows inside the menu; destructive selection should open an AlertDialog in consumer code.",
    ],
    accessibility: [
      "Renders a localized icon-only trigger and a menu with item labels, icons, destructive separation, disabled, and loading states.",
      "Supports arrow, Home, End, Tab, and Escape keyboard navigation with focus entry and restoration.",
      "Item selection closes the menu and reports status changes through consumer-owned feedback.",
    ],
    category: "overlays",
    componentName: "DropdownMenu",
    composition:
      "Use as the trailing action for a list row, card, or page header entity. Keep the primary action visible and place secondary and destructive entity actions in the menu with a destructive separator.",
    discouraged: [
      "Using a menu for form submission or multi-step flows.",
      "Hiding the page's only primary action inside a three-dot menu.",
    ],
    examples: [
      storyExample(
        "dropdown-menu",
        "dropdown-menu-actions",
        "Contextual actions with destructive separation",
        "A three-dot trigger opens a menu with rename, duplicate, and destructive delete actions and announces the selection.",
        `<DropdownMenu
  items={[
    { id: "rename", label: "Rename", icon: "pencil", accessibleLabel: "Rename Agreement", onSelect: rename },
    { id: "duplicate", label: "Duplicate", icon: "copy", accessibleLabel: "Duplicate Agreement", onSelect: duplicate },
    { id: "delete", label: "Delete", icon: "trash", accessibleLabel: "Delete Agreement", variant: "destructive", onSelect: remove },
  ]}
  triggerLabel="Actions for Agreement"
/>`,
      ),
    ],
    importExample: 'import { DropdownMenu } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter, Space, or Arrow Down opens the menu; arrow keys, Home, and End move between items; Escape or Tab closes it and restores focus to the trigger.",
    ],
    mistakes: [
      "Rendering destructive actions without visual separation or confirmation follow-up.",
      "Using a generic trigger label that does not identify the target entity.",
    ],
    motion:
      "The menu uses shared Popover motion tokens and respects reduced-motion preferences.",
    playground: {
      code: (values) =>
        [
          "<DropdownMenu",
          '  triggerLabel="Actions for Agreement"',
          "  items={items}",
          `  align="${readPlaygroundOption(
            values,
            "align",
            ["start", "center", "end"] as const,
            "end",
          )}"`,
          `  side="${readPlaygroundOption(
            values,
            "side",
            ["bottom", "top", "left", "right"] as const,
            "bottom",
          )}"`,
          readPlaygroundBoolean(values, "disabled") ? "  disabled" : "",
          "/>",
        ]
          .filter((line) => line.length > 0)
          .join("\n"),
      controls: [
        {
          defaultValue: "end",
          id: "align",
          kind: "select",
          label: "Alignment",
          options: ["start", "center", "end"],
        },
        {
          defaultValue: "bottom",
          id: "side",
          kind: "select",
          label: "Side",
          options: ["bottom", "top", "left", "right"],
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Change menu alignment, preferred side, and disabled state.",
      render: DropdownMenuPlayground,
    },
    propsTypes: ["DropdownMenuProps", "DropdownMenuItem"],
    purpose:
      "Renders a localized icon-only three-dot trigger and contextual action menu built on Popover with destructive separation and keyboard navigation.",
    recommended: [
      "Use for secondary entity actions with a target-specific triggerLabel.",
      "Separate destructive items and confirm them through a consumer AlertDialog.",
      "Provide accessibleLabel when the visible item label lacks entity context.",
    ],
    responsive:
      "The menu uses collision-aware portal placement, constrains to available space, keeps token-based item padding for wrapped labels, and scrolls in short viewports.",
    sizes: [],
    slug: "dropdown-menu",
    states: [
      "Closed shows the icon-only trigger; open shows the menu with focus entry.",
      "Disabled prevents opening while keeping the trigger width stable.",
      "Loading items show a decorative spinner and disable activation.",
      "Long item labels wrap inside the padded item while preserving minimum target height.",
    ],
    summary:
      "Contextual three-dot action menu with destructive separation and keyboard navigation.",
    theme:
      "Uses semantic surface, border, text, danger, and focus tokens through the shared Popover portal.",
    usage: [
      "Expose secondary entity actions in list rows, cards, and headers.",
      "Group destructive actions with visual separation and confirmation.",
    ],
    variants: ["default", "destructive"],
  },
  {
    avoid: [
      "Do not use FilterPopover for primary navigation or long forms; it is a short filter surface.",
      "Do not own filter application state inside the popover; keep draft and applied filters in consumer state.",
    ],
    accessibility: [
      "Composes the shared popover with a named dialog, active filter count, and localized clear, cancel, apply, and close labels.",
      "Focus is managed by the shared overlay and restored on close.",
    ],
    category: "overlays",
    componentName: "FilterPopover",
    composition:
      "Anchor FilterPopover to a filter trigger, pass consumer-owned draft filter controls as children, and apply or clear them through callbacks. Pair with FilterChipGroup and FilterCount to show the applied summary.",
    discouraged: [
      "Reimplementing filter positioning and dismissal outside the shared popover.",
      "Applying filters immediately while the user is still editing the draft state without communicating the behavior.",
    ],
    examples: [
      storyExample(
        "filter-popover",
        "filter-popover-chips",
        "Anchored filter dialog with applied chips",
        "A filter trigger opens a controlled popover with a draft checkbox group, apply, clear, cancel, and applied chip summary.",
        `<FilterPopover
  activeCount={activeCount}
  activeCountLabel={activeCount + " statuses selected"}
  anchorElement={anchorElement}
  applyLabel="Apply"
  cancelLabel="Cancel"
  clearLabel="Clear"
  closeLabel="Close filters"
  id="gallery-filter-dialog"
  onApply={() => { setSelectedStatuses(draftStatuses); setIsOpen(false); }}
  onClear={() => setDraftStatuses([])}
  onClose={() => setIsOpen(false)}
  open={isOpen}
  title="Filter documents"
>
  <CheckboxGroup label="Status" options={statusOptions} value={draftStatuses} onValueChange={setDraftStatuses} />
</FilterPopover>`,
      ),
    ],
    importExample: 'import { FilterPopover } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Inherits Popover dismissal and focus behavior; child filter controls keep their own keyboard semantics.",
    ],
    mistakes: [
      "Omitting the active count label or close label from the accessible footer.",
      "Rendering the popover without an anchor element or open state.",
    ],
    motion:
      "Uses the shared Popover placement-aware motion and respects reduced-motion preferences.",
    propsTypes: ["FilterPopoverProps"],
    purpose:
      "Provides a reusable anchored filter surface with draft apply, clear, cancel, close, and active count presentation.",
    recommended: [
      "Use with consumer-owned draft and applied filter state through callbacks.",
      "Pair with FilterChipGroup and FilterCount to summarize applied filters.",
    ],
    responsive:
      "The anchored surface shifts within the viewport, constrains width and height, and scrolls on narrow screens.",
    sizes: [],
    slug: "filter-popover",
    states: [
      "Open shows the filter title, active count, child controls, and apply, clear, cancel, and close actions.",
      "Closed restores focus to the anchor.",
    ],
    summary:
      "Anchored filter dialog with draft apply, clear, cancel, active count, and close actions.",
    theme:
      "Uses semantic surface, border, text, primary, and focus tokens through the shared Popover portal.",
    usage: [
      "Collect a short set of table or list filters behind a filter trigger.",
      "Apply or clear draft filter changes through consumer callbacks.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use CommandSearch as the only navigation; keep primary navigation visible and use it as a shortcut.",
      "Do not implement search filtering or loading inside the component; the consumer owns controlled state and groups.",
    ],
    accessibility: [
      "Implements combobox and listbox semantics with grouped results and explicit selection.",
      "Announces status, statusMessage, resultsLabel, instructionsLabel, and retry states.",
      "Maintains focus and restores it to the trigger on close.",
    ],
    category: "overlays",
    componentName: "CommandSearch",
    composition:
      "Render with a consumer trigger via renderTrigger, keep query and groups in consumer state, and provide localized labels, status, and selection feedback. Use for document or page jump search, not for full navigation.",
    discouraged: [
      "Rendering a custom unlabeled combobox that ignores result statuses.",
      "Awarding success without explicit selection on Enter.",
    ],
    examples: [
      storyExample(
        "command-search",
        "command-search-groups",
        "Grouped document search",
        "A triggered command search filters grouped document and page results with keyboard navigation and status messaging.",
        `<CommandSearch
  clearLabel="Clear search"
  groups={matchingGroups}
  id="gallery-command-search"
  inputLabel="Search documents and pages"
  instructionsLabel="Use the arrow keys to navigate, Enter to open, and Escape to close."
  label="Search everything"
  onSelect={(item) => setSelectedValue(item.value)}
  onValueChange={setQuery}
  placeholder="Search documents, recipients, and pages"
  renderTrigger={(triggerProps) => <Button {...triggerProps}>Open command search</Button>}
  resultsLabel="Search results"
  status={status}
  statusMessage={statusMessage}
  value={query}
/>`,
      ),
    ],
    importExample: 'import { CommandSearch } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Arrow keys move through results; Enter selects the active item; Escape closes and restores focus; typing filters through consumer state.",
    ],
    mistakes: [
      "Passing empty resultsLabel or statusMessage and losing accessible status context.",
      "Ignoring status and showing stale result groups while loading or in error.",
    ],
    motion:
      "The dialog uses shared overlay motion tokens and removes immediately under reduced motion.",
    propsTypes: [
      "CommandSearchProps",
      "CommandSearchGroup",
      "CommandSearchItem",
      "CommandSearchStatus",
      "CommandSearchTriggerProps",
    ],
    purpose:
      "Renders a generic caller-controlled, grouped search surface anchored to a rendered trigger with combobox and listbox semantics.",
    recommended: [
      "Use for jump-to-entity search with consumer-owned query state and groups.",
      "Provide explicit localized labels, status messages, and a trigger from renderTrigger.",
      "Support idle, results, empty, loading, and error states.",
    ],
    responsive:
      "The anchored dialog constrains to the viewport, keeps token padding and group-heading alignment with option content at narrow widths, scrolls results, and keeps the trigger available on narrow screens.",
    sizes: [],
    slug: "command-search",
    states: [
      "Idle explains how to search; results shows grouped matches; empty and error show status messages.",
      "Loading marks pending search; retrying shows retry progress while preserving error context.",
      "Open and closed manage focus on the trigger and dialog.",
      "Long group headings and option labels wrap within consistent internal padding.",
    ],
    summary:
      "Trigger-anchored grouped command search with combobox semantics and consumer-owned results.",
    theme:
      "Uses semantic trigger, dialog, surface, text, and focus tokens through the shared Popover portal.",
    usage: [
      "Let users jump to documents or pages from a command shortcut.",
      "Present grouped search results with explicit selection and status feedback.",
    ],
    variants: [],
  },
];
