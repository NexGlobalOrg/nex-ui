# Public API

The supported entry points are:

- `@nexglobalorg/nex-ui` for components, theme contracts, and
  preference hooks.
- `@nexglobalorg/nex-ui/styles.css` for the required token and
  component styles.

The current public components are `Button`, `IconButton`, `Icon`, `TextInput`, `TextArea`, `FileInput`,
`FileDropzone`, `FileUpload`,
`AsyncSelect`, `Select`, `MultiSelect`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`,
`Badge`, `Card`,
`PageHeader`, `EmptyState`, `Spinner`, `Skeleton`, `SkeletonText`, `SkeletonRegion`,
`SkeletonList`, `SkeletonGrid`, `SkeletonTable`, `LoadingState`, `ProgressBar`,
`CircularProgress`, `Popover`, `CommandSearch`,
`Pagination`, `DataTable`, `ThemeProvider`, `ThemeScope`, and `ThemeSwitcher`. Their TypeScript
declarations are emitted from the build. Internal adapters, focus hooks, and
component files are not package exports.

`CommandSearch` renders caller-controlled, grouped options in a named,
trigger-anchored dialog. Consumers own filtering, loading, errors, localized
copy, and selected values; the component owns combobox keyboard navigation,
focus restoration, and responsive overlay presentation.

`AsyncSelect<Value>` provides a generic searchable selection control whose
options are loaded asynchronously by a consumer callback. It owns configurable
search debouncing, page resets on search changes, near-bottom pagination,
stale/duplicate request guards with abort signals, selected-value preservation
outside the loaded page, loading skeletons, empty/error/retry states,
active-descendant keyboard navigation, and custom option rendering through the
shared `Popover`. It performs no HTTP requests or product data mapping.

`Select<Value>` provides a typed, controlled or uncontrolled selection value
through a select-only combobox. It keeps DOM focus on the trigger while an
active descendant moves through enabled options, supports typeahead and
grouped options, and can render a clear choice, custom option content,
loading/empty states, and associated validation copy. Its listbox uses the
shared `Popover` placement, theme, portal, and motion infrastructure; a hidden
input serializes a named value for native form submission.

`MultiSelect<Value>` provides multiple selection through a named, anchored
dialog containing Nex UI checkboxes. It supports controlled or uncontrolled
values, repeated native form values, a caller-localized trigger summary, and
disabled, loading, empty, descriptive, and validation states. Filtering and
option fetching remain consumer responsibilities. An optional `form` ID
associates its serialized values with a form outside the component's ancestry.
Both selection controls show a decorative spinner in the trigger while
`loading` is true; their expanded surfaces announce the localized loading
message separately from the busy options region.

`TextInput` accepts only text-entry modes (`email`, `search`, `tel`, `text`, and
`url`). Date, time, color, file, range, number, and password presentation
require dedicated components rather than inheriting browser-specific picker
or spinner UI from the generic text field.

`TextArea` wraps a semantic native textarea with Nex UI-owned styling and
supports controlled or uncontrolled values, labels, descriptions, error
messages, required, disabled, read-only, and invalid states, `minRows` and
`maxRows` bounds, an optional `autoResize` height that follows content within
those bounds, and an optional localized `characterCountLabel` counter that
reports the current character count and optional native `maxLength` limit. It
prevents horizontal resizing and overflow, forwards its native ref, and keeps
caller `aria-describedby` associations alongside its own feedback ids.

`FileInput` preserves native file selection, form attributes, keyboard focus,
and file change events behind a theme-aware action. The caller supplies its
localized label and owns file validation, selected-file feedback, and uploads.

`FileDropzone` extends the native file-selection contract with drag enter,
leave, and drop feedback. `onValidate` separates accepted and rejected browser
files; accepted and rejected callbacks report each set. The dropzone owns no
upload state or product copy.

`FileUpload` presents caller-owned file metadata and operation status. It
composes native measured or indeterminate progress, accessible removal, status
copy, error copy, and retry actions. Consumers supply filenames, sizes,
translations, request state, progress values, and upload behavior.

`Checkbox` supports controlled or uncontrolled state, indeterminate display,
loading/disabled states, descriptions, and associated validation feedback.
Its visually hidden native input retains checkbox semantics, form submission,
and focus behavior while Nex UI renders the visible indicator. `CheckboxGroup`
composes that public primitive inside a labelled fieldset and submits checked
values under a shared name.

`RadioGroup<Value>` presents typed choices in a labelled fieldset. Shared
native radio inputs retain arrow-key navigation, required selection, and form
semantics; options can be disabled independently, and group-level descriptions
and errors are associated with the controls.

`Switch` exposes a boolean preference as a native checkbox with the ARIA
`switch` role. It preserves native form submission and keyboard behavior while
Nex UI owns the track, thumb, loading, disabled, focus, and validation visuals.
Controlled and uncontrolled values are supported; loading disables changes.

`Skeleton` is the decorative shape primitive. `SkeletonText` reserves text-line
rhythm; `SkeletonList` reserves non-interactive result rows;
`SkeletonGrid` arranges consumer-composed cards responsively; `SkeletonTable`
retains real column headings while hiding placeholder rows from assistive
technology. `SkeletonRegion` supports consumer-owned layouts that do not match
those compositions. Each labelled composition reports a busy region but leaves
request state, localized copy, and replacement timing to the consumer.
`SkeletonTable` owns a named keyboard-focusable scrolling region.
`SkeletonTableColumn` and `DataTableColumn` accept optional `width` and
`minWidth` values; configure matching values for independent loading and
loaded tables. `DataTable` retains its own sized headings while replacing
only the body with skeleton rows.

`Popover` exposes a preferred `side` and alignment, then uses `flip` placement
by default. Set `placementStrategy="auto"` to choose the side with the best
available space; optional `fallbackSides` limits candidate sides. Both
strategies shift the surface within its collision boundary and constrain its
scrollable size as the viewport, anchor, or surrounding layout changes. The
default body-level portal escapes clipping ancestors and mirrors the nearest
theme scope's attributes and inline Nex UI variables, plus the nearest motion
preference. An explicit `portalRoot` is available when the consumer owns a
suitable host. Dialogs retain focus management by default; listbox composites
may keep focus on their trigger and control their active descendant.

`DropdownMenu` renders a localized icon-only trigger and a contextual action
menu built on `Popover`. It supports item labels, optional contextual
accessible labels, approved icons, disabled and loading states, destructive
variant separation, arrow/Home/End/Tab/Escape keyboard behavior, focus
restoration, collision-aware placement and portal stacking. Choosing an item
closes the menu and invokes the caller action; destructive confirmation remains
consumer-owned.

`Dialog` renders a named modal surface structured into a header, an
independently scrollable body, and an optional `footer`. Its header composes
caller-owned title and description content with an optional localized close
action (`closeLabel`, disabled through `closeDisabled`). The `footer` slot owns
action controls; place cancel before the primary action so the primary action
trails in left-to-right layouts and actions wrap in narrow containers. `size`
selects `sm`, `md` (default), or `lg` widths while keeping the surface within
the viewport height and constraining the body scroll. Focus trapping, focus
restoration, overlay layering, motion, reduced-motion behavior, and portal
theme mirroring remain owned by the component. `AlertDialog` composes `Dialog`
and renders its cancel and confirmation actions through the shared footer.

Public properties are Nex UI-owned. Icons use `IconName` rather than Lucide
types. Status badges use generic variants; callers own domain-to-variant
mapping. Theme switcher labels are supplied by the consumer.

Loading labels are supplied by consumers so applications can localize them.
Use `Button.loading` and `IconButton.loading` for pending actions, `LoadingState`
for an unknown or unstructured pending operation, and structured skeletons
when the expected content geometry is known. Use `ProgressBar` or
`CircularProgress` when a measured progress value is available; leave
`ProgressBar.value` unset for indeterminate work. Decorative indicators do
not own product copy or request state.

`PageHeader` renders one level-one heading with optional caller-composed
breadcrumbs, eyebrow, supporting description, actions, and contextual content.
Its action area wraps children and moves below the heading when the component's
container is narrow. Consumers own breadcrumb semantics, localization, action
priority, and action behavior; the component does not infer a viewport size or
hide lower-priority actions.

`Pagination` adapts by the width of its own named container. Desktop containers
show first, previous, numbered, next and last controls; tablet containers reduce
the page sequence and keep ellipses; mobile containers show previous, a localized
current-page indicator and next controls without wrapping. The result range and
page-size selector remain available. `PaginationLabels.currentPage` optionally
supplies localized compact copy; otherwise the component uses a neutral fallback.
Controlled state, boundary disabling and page-change callbacks are unchanged.

Consumers must import the stylesheet and place components under a
`ThemeProvider` when they need preference controls. See the [README](../../README.md)
for minimal usage and [theme architecture](../design/theme-architecture.md)
for preference behavior.
Every exported public UI component is documented in the standalone showcase
(`showcase/src/documentation/`), which is the authoritative usage reference
for its purpose, examples, interactive property controls, states, keyboard and
accessibility behavior, responsive, theme, and motion guidance, and TypeScript
properties generated from the exported `*Props` contracts. `pnpm
docs:components` fails when a public component lacks documentation or when the
generated property reference is stale.
