import { useState } from "react";

import {
  AsyncSelect,
  Checkbox,
  CheckboxGroup,
  FileDropzone,
  FileInput,
  FileUpload,
  MultiSelect,
  RadioGroup,
  SearchInput,
  Select,
  Switch,
  TextArea,
  TextInput,
} from "@/index.js";
import type {
  AsyncSelectLoadRequest,
  AsyncSelectOption,
  AsyncSelectPage,
  CheckboxGroupOption,
  MultiSelectOption,
  RadioGroupOption,
  SelectOption,
} from "@/index.js";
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
 * Priority options shared by select documentation playgrounds.
 */
const selectPlaygroundOptions: readonly SelectOption<string>[] = [
  { label: "All activity", value: "all" },
  { label: "Balanced", value: "balanced" },
  { label: "Mentions only", value: "mentions" },
];

/**
 * Channel options shared by multi-select documentation playgrounds.
 */
const multiSelectPlaygroundOptions: readonly MultiSelectOption<string>[] = [
  { label: "Email", value: "email" },
  { label: "Product updates", value: "product" },
  { label: "SMS", value: "sms" },
];

/**
 * Async option fixture used by the AsyncSelect documentation playground.
 */
const asyncSelectPlaygroundOptions: readonly AsyncSelectOption<string>[] = [
  {
    description: "Crisp orchard fruit.",
    label: "Apple",
    value: "apple",
  },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  {
    description: "A long description that truncates within the row.",
    label: "Dragon fruit and seasonal preserves",
    value: "dragon-fruit",
  },
  { label: "Elderberry", value: "elderberry" },
];

/**
 * Loads a filtered page for the interactive AsyncSelect documentation preview.
 *
 * @param request - Search, page, page size, and cancellation signal.
 * @returns A page of matching options.
 */
async function loadAsyncSelectPlaygroundPage(
  request: AsyncSelectLoadRequest,
): Promise<AsyncSelectPage<string>> {
  const normalizedSearch = request.search.trim().toLocaleLowerCase();
  const matchingOptions = asyncSelectPlaygroundOptions.filter((option) =>
    `${option.label} ${option.description ?? ""}`
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );
  const totalPages = Math.ceil(matchingOptions.length / request.pageSize);
  const startIndex = (request.page - 1) * request.pageSize;
  return {
    options: matchingOptions.slice(startIndex, startIndex + request.pageSize),
    page: request.page,
    totalPages,
  };
}

/**
 * Renders an AsyncSelect preview for the selected playground values.
 *
 * @param props - Current playground control values.
 * @returns A searchable select preview backed by the fixture loader.
 */
function AsyncSelectPlayground({ values }: PlaygroundRenderProps) {
  const [selectedValue, setSelectedValue] = useState("");
  const debounceMs = Number(
    readPlaygroundOption(
      values,
      "debounce",
      ["0", "250", "500"] as const,
      "250",
    ),
  );
  const pageSize = Number(
    readPlaygroundOption(values, "pageSize", ["2", "5", "10"] as const, "5"),
  );
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <AsyncSelect
      debounceMs={debounceMs}
      disabled={readPlaygroundBoolean(values, "disabled")}
      {...(invalid
        ? { errorMessage: "Choose fruit from the loaded options." }
        : {})}
      label="Workspace fruit"
      loadOptions={loadAsyncSelectPlaygroundPage}
      onValueChange={setSelectedValue}
      pageSize={pageSize}
      searchLabel="Search fruit"
      searchPlaceholder="Search fruit"
      value={selectedValue}
    />
  );
}

/**
 * Notification options shared by checkbox group playgrounds.
 */
const checkboxGroupPlaygroundOptions: readonly CheckboxGroupOption<string>[] = [
  { label: "Email", value: "email" },
  { label: "Product updates", value: "product" },
  { disabled: true, label: "SMS (unavailable)", value: "sms" },
];

/**
 * Priority options shared by radio group playgrounds.
 */
const radioGroupPlaygroundOptions: readonly RadioGroupOption<string>[] = [
  { label: "All activity", value: "all" },
  {
    description: "Only important document events.",
    label: "Balanced",
    value: "balanced",
  },
  { disabled: true, label: "Mentions only", value: "mentions" },
];

/**
 * Renders a TextInput preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A labelled text input preview.
 */
function TextInputPlayground({ values }: PlaygroundRenderProps) {
  return (
    <TextInput
      aria-label="Workspace name"
      defaultValue="Acme Studio"
      disabled={readPlaygroundBoolean(values, "disabled")}
      invalid={readPlaygroundBoolean(values, "invalid")}
      placeholder="Workspace name"
      readOnly={readPlaygroundBoolean(values, "readOnly")}
      scale={readPlaygroundOption(
        values,
        "scale",
        ["sm", "md", "lg"] as const,
        "md",
      )}
      type={readPlaygroundOption(
        values,
        "type",
        ["email", "search", "tel", "text", "url"] as const,
        "text",
      )}
    />
  );
}

/**
 * Renders a TextArea preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A labelled multiline text preview.
 */
function TextAreaPlayground({ values }: PlaygroundRenderProps) {
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <TextArea
      {...(invalid ? { errorMessage: "Enter a description." } : {})}
      autoResize={readPlaygroundBoolean(values, "autoResize")}
      characterCountLabel={(count, maxLength) =>
        count + " / " + String(maxLength ?? 120) + " characters"
      }
      defaultValue="Quarterly report draft"
      disabled={readPlaygroundBoolean(values, "disabled")}
      invalid={invalid}
      label="Description"
      maxLength={120}
      maxRows={6}
      minRows={Number(
        readPlaygroundOption(values, "minRows", ["2", "3", "5"] as const, "3"),
      )}
    />
  );
}

/**
 * Renders a FileInput preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A labelled file input preview.
 */
function FileInputPlayground({ values }: PlaygroundRenderProps) {
  const accept = readPlaygroundOption(
    values,
    "accept",
    ["any", "application/pdf", "image/*"] as const,
    "any",
  );
  return (
    <FileInput
      {...(accept === "any" ? {} : { accept })}
      disabled={readPlaygroundBoolean(values, "disabled")}
      label="Choose a document"
      multiple={readPlaygroundBoolean(values, "multiple")}
    />
  );
}

/**
 * Renders a FileDropzone preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A dropzone preview.
 */
function FileDropzonePlayground({ values }: PlaygroundRenderProps) {
  return (
    <FileDropzone
      accept="application/pdf,image/*"
      description="PDF or image files"
      disabled={readPlaygroundBoolean(values, "disabled")}
      draggingLabel="Release to add files"
      label="Choose or drop files"
      multiple={readPlaygroundBoolean(values, "multiple")}
    />
  );
}

/**
 * Renders a FileUpload preview for the selected status and progress.
 *
 * @param props - Current playground control values.
 * @returns A selected-file row preview.
 */
function FileUploadPlayground({ values }: PlaygroundRenderProps) {
  const status = readPlaygroundOption(
    values,
    "status",
    ["idle", "uploading", "success", "error"] as const,
    "uploading",
  );
  const statusLabels = {
    error: "Upload failed",
    idle: "Ready to upload",
    success: "Upload complete",
    uploading: "Uploading",
  } as const;
  const progress = Number(
    readPlaygroundOption(
      values,
      "progress",
      ["25", "65", "100"] as const,
      "65",
    ),
  );
  return (
    <FileUpload
      {...(status === "error"
        ? {
            errorMessage: "The upload failed. Check the connection and retry.",
            onRetry: () => undefined,
          }
        : {})}
      {...(status === "uploading" ? { progress } : {})}
      disabled={readPlaygroundBoolean(values, "disabled")}
      file={
        new File(["example"], "quarterly-report.pdf", {
          type: "application/pdf",
        })
      }
      onRemove={() => undefined}
      progressLabel="Uploading quarterly report"
      removeLabel="Remove quarterly report"
      retryLabel="Retry"
      sizeLabel="1 KB"
      status={status}
      statusLabel={statusLabels[status]}
    />
  );
}

/**
 * Renders a controlled SearchInput preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A search field with local text state.
 */
function SearchInputPlayground({ values }: PlaygroundRenderProps) {
  const [query, setQuery] = useState("Quarterly report");
  return (
    <SearchInput
      clearLabel="Clear search"
      disabled={readPlaygroundBoolean(values, "disabled")}
      isPending={readPlaygroundBoolean(values, "isPending")}
      label="Search documents"
      onValueChange={setQuery}
      pendingLabel="Searching"
      placeholder="Search documents"
      value={query}
    />
  );
}

/**
 * Renders a controlled Select preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A select control with local value state.
 */
function SelectPlayground({ values }: PlaygroundRenderProps) {
  const [selected, setSelected] = useState("balanced");
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <Select<string>
      {...(invalid ? { errorMessage: "Select a notification priority." } : {})}
      clearLabel="Clear priority"
      clearable={readPlaygroundBoolean(values, "clearable")}
      disabled={readPlaygroundBoolean(values, "disabled")}
      emptyMessage="No priorities available"
      invalid={invalid}
      label="Notification priority"
      loading={readPlaygroundBoolean(values, "loading")}
      loadingMessage="Loading priorities"
      onValueChange={(nextValue) => {
        setSelected(nextValue);
      }}
      options={selectPlaygroundOptions}
      value={selected}
    />
  );
}

/**
 * Renders a controlled MultiSelect preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A multi-value picker with local selection state.
 */
function MultiSelectPlayground({ values }: PlaygroundRenderProps) {
  const [selected, setSelected] = useState<readonly string[]>(["email"]);
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <MultiSelect<string>
      {...(invalid ? { errorMessage: "Select at least one channel." } : {})}
      description="Choose every channel that should receive updates."
      disabled={readPlaygroundBoolean(values, "disabled")}
      emptyMessage="No channels available"
      invalid={invalid}
      label="Notification channels"
      loading={readPlaygroundBoolean(values, "loading")}
      loadingMessage="Loading channels"
      onValueChange={(nextValue) => {
        setSelected(nextValue);
      }}
      options={multiSelectPlaygroundOptions}
      placeholder="Select channels"
      value={selected}
    />
  );
}

/**
 * Renders a controlled Checkbox preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A checkbox with local checked state.
 */
function CheckboxPlayground({ values }: PlaygroundRenderProps) {
  const [checked, setChecked] = useState(true);
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <Checkbox
      {...(invalid
        ? { errorMessage: "This preference needs your confirmation." }
        : {})}
      checked={checked}
      description="Receive a summary when documents change."
      disabled={readPlaygroundBoolean(values, "disabled")}
      indeterminate={readPlaygroundBoolean(values, "indeterminate")}
      invalid={invalid}
      label="Subscribe to updates"
      loading={readPlaygroundBoolean(values, "loading")}
      onCheckedChange={setChecked}
    />
  );
}

/**
 * Renders a controlled CheckboxGroup preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A checkbox group with local selection state.
 */
function CheckboxGroupPlayground({ values }: PlaygroundRenderProps) {
  const [selected, setSelected] = useState<readonly string[]>(["email"]);
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <CheckboxGroup<string>
      {...(invalid ? { errorMessage: "Select at least one channel." } : {})}
      description="Select every notification channel to receive."
      disabled={readPlaygroundBoolean(values, "disabled")}
      invalid={invalid}
      label="Notifications"
      name="showcase-notifications-playground"
      onValueChange={(nextValue) => {
        setSelected(nextValue);
      }}
      options={checkboxGroupPlaygroundOptions}
      value={selected}
    />
  );
}

/**
 * Renders a controlled Switch preview for the selected property values.
 *
 * @param props - Current playground control values.
 * @returns A switch with local checked state.
 */
function SwitchPlayground({ values }: PlaygroundRenderProps) {
  const [checked, setChecked] = useState(true);
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <Switch
      {...(invalid
        ? { errorMessage: "Choose whether notifications are enabled." }
        : {})}
      checked={checked}
      description="Makes this preference available to the workspace."
      disabled={readPlaygroundBoolean(values, "disabled")}
      invalid={invalid}
      label="Enable notifications"
      loading={readPlaygroundBoolean(values, "loading")}
      onCheckedChange={setChecked}
    />
  );
}

/**
 * Renders a controlled RadioGroup preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A radio group with local selection state.
 */
function RadioGroupPlayground({ values }: PlaygroundRenderProps) {
  const [selected, setSelected] = useState("balanced");
  const invalid = readPlaygroundBoolean(values, "invalid");
  return (
    <RadioGroup<string>
      {...(invalid ? { errorMessage: "Select a notification priority." } : {})}
      description="Choose how this workspace prioritizes notifications."
      disabled={readPlaygroundBoolean(values, "disabled")}
      invalid={invalid}
      label="Notification priority"
      name="showcase-priority-playground"
      onValueChange={(nextValue) => {
        setSelected(nextValue);
      }}
      options={radioGroupPlaygroundOptions}
      required={readPlaygroundBoolean(values, "required")}
      value={selected}
    />
  );
}

/**
 * Renders a controlled notification channel example for CheckboxGroup.
 *
 * @returns A realistic checkbox group composition.
 */
function CheckboxGroupExample() {
  const [selected, setSelected] = useState<readonly string[]>(["email"]);
  return (
    <CheckboxGroup<string>
      description="Select every channel that should receive document updates."
      label="Notifications"
      name="example-notifications"
      onValueChange={(nextValue) => {
        setSelected(nextValue);
      }}
      options={checkboxGroupPlaygroundOptions}
      value={selected}
    />
  );
}

/**
 * Documentation entries for input components.
 */
export const inputsDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not use TextInput for date, time, file, number, range, password, or color modes that need dedicated pickers and validation.",
      "Do not hide validation messages inside placeholder text; associate visible error copy through the consumer's field composition.",
    ],
    accessibility: [
      "Preserves native input semantics, autofill, form submission, and mobile keyboard behavior.",
      "Consumers supply a visible label or aria-label and associate descriptions or errors with the input.",
      "Invalid state exposes aria-invalid and visible semantic focus and border states.",
    ],
    category: "inputs",
    componentName: "TextInput",
    composition:
      "Wrap TextInput in a consumer-owned label or field container and pair it with Select, SearchInput, or action Buttons in forms. It is the base field used by search and form compositions rather than a complete form field.",
    discouraged: [
      "Adding a second native input behind the component for styling.",
      'Passing type="number" or type="date" outside the supported TextInputType union.',
    ],
    examples: [
      storyExample(
        "text-input",
        "text-input-basic",
        "Labelled workspace text field",
        "A consumer label wraps the public text input with autofill and native attributes intact.",
        `<label>
  Workspace name
  <TextInput defaultValue="Acme Studio" />
</label>`,
      ),
      storyExample(
        "form-control-alignment",
        "text-input-aligned-form",
        "Aligned form row composition",
        "A workspace field, search input, and apply action share an aligned form row with stable edges.",
        `<div className="showcaseFormRow">
  <label>
    Workspace
    <TextInput placeholder="Workspace name" />
  </label>
  <div>
    <label htmlFor="aligned-search">Search</label>
    <SearchInput
      clearLabel="Clear aligned search"
      id="aligned-search"
      isPending={false}
      label="Search"
      onValueChange={setQuery}
      pendingLabel="Searching"
      placeholder="Search documents"
      value={query}
    />
  </div>
  <Button>Apply</Button>
</div>`,
      ),
    ],
    importExample: 'import { TextInput } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Native text-editing keys, selection, clipboard, and form navigation behave as usual.",
    ],
    mistakes: [
      "Using an aria-label that duplicates visible label text or omitting the accessible name entirely.",
      "Relying on border color only for invalid feedback without copy or aria-invalid context.",
    ],
    motion:
      "TextInput has no decorative motion; focus and state changes are immediate.",
    playground: {
      code: (values) =>
        jsxSnippet("TextInput", {
          "aria-label": "Workspace name",
          defaultValue: "Acme Studio",
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: readPlaygroundBoolean(values, "invalid"),
          readOnly: readPlaygroundBoolean(values, "readOnly"),
          scale: readPlaygroundOption(
            values,
            "scale",
            ["sm", "md", "lg"] as const,
            "md",
          ),
          type: readPlaygroundOption(
            values,
            "type",
            ["email", "search", "tel", "text", "url"] as const,
            "text",
          ),
        }),
      controls: [
        {
          defaultValue: "text",
          id: "type",
          kind: "select",
          label: "Type",
          options: ["email", "search", "tel", "text", "url"],
        },
        {
          defaultValue: "md",
          id: "scale",
          kind: "select",
          label: "Scale",
          options: ["sm", "md", "lg"],
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
        {
          defaultValue: false,
          id: "readOnly",
          kind: "boolean",
          label: "Read only",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
      ],
      description:
        "Change the supported input type, scale, and native read-only, disabled, and invalid states.",
      render: TextInputPlayground,
    },
    propsTypes: ["TextInputProps", "TextInputType"],
    purpose:
      "Styles a single-line native text input for text-entry modes while preserving browser form, autofill, and accessibility behavior.",
    recommended: [
      "Use for text, email, search, telephone, and URL entry with a consumer-owned label.",
      "Compose with a field layout when descriptions or errors are needed.",
      "Use defaultValue for uncontrolled forms and value with onChange for controlled state.",
    ],
    responsive:
      "The input fills its container width and keeps stable control height across scales; at narrow widths the surrounding form stacks actions.",
    sizes: ["sm", "md", "lg"],
    slug: "text-input",
    states: [
      "Disabled and read-only states use native semantics and distinct tokens.",
      "Invalid state sets aria-invalid and semantic border and focus feedback.",
      "Focus-visible uses the shared focus-ring token.",
    ],
    summary:
      "Styled single-line text input preserving native semantics, autofill, and validation state.",
    theme:
      "Uses semantic input background, border, text, placeholder, and focus tokens in light and dark themes.",
    usage: [
      "Collect single-line text values in forms and settings.",
      "Compose search-like fields with SearchInput when clear and pending actions are needed.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use TextArea for single-line values or for rich text editing; it remains a styled native textarea.",
      "Do not hide validation errors in placeholder text or rely on maxLength alone for validation.",
    ],
    accessibility: [
      "Preserves native textarea semantics, ref forwarding, required, disabled, read-only, and invalid states.",
      "Associates label, description, error message, and character count through generated ids and aria-describedby.",
      "Caller aria-describedby entries are preserved alongside owned feedback ids.",
    ],
    category: "inputs",
    componentName: "TextArea",
    composition:
      "Use inside forms for multiline notes, descriptions, or comments. Pair with a clear label, optional description, and errorMessage when validation fails; combine autoResize with minRows and maxRows to bound growth.",
    discouraged: [
      "Setting horizontal resize through consumer CSS or allowing overflow beyond the container.",
      "Building a separate counter without characterCountLabel when the component already owns the accessible counter.",
    ],
    examples: [
      storyExample(
        "text-area",
        "text-area-states",
        "Counters, auto-resize, and validation states",
        "Controlled counts, auto-resizing notes, required invalid feedback, read-only, and disabled states render together.",
        `<TextArea
  characterCountLabel={(count, maxLength) => count + " / " + (maxLength ?? 120) + " characters"}
  description="Write, paste, or expand text up to 120 characters."
  label="Description"
  maxLength={120}
  maxRows={6}
  minRows={3}
  value={description}
  onChange={(event) => setDescription(event.currentTarget.value)}
/>
<TextArea autoResize label="Auto-resizing notes" maxRows={5} minRows={2} />
<TextArea errorMessage="Enter a description." invalid required label="Invalid description" />
<TextArea defaultValue="Stored description" disabled label="Disabled description" />`,
      ),
    ],
    importExample: 'import { TextArea } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Native textarea editing, selection, clipboard, and Tab navigation apply; Enter inserts a newline.",
    ],
    mistakes: [
      "Using rows directly instead of minRows and maxRows bounds.",
      "Showing a character counter without a localized characterCountLabel.",
      "Letting autoResize grow without a maxRows limit in constrained dialogs.",
    ],
    motion:
      "Auto-resize height follows content within bounds without decorative transition; reduced motion behavior is inherited from global styles.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          autoResize: readPlaygroundBoolean(values, "autoResize"),
          defaultValue: "Quarterly report draft",
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: invalid || undefined,
          label: "Description",
          maxLength: "120",
          minRows: readPlaygroundOption(
            values,
            "minRows",
            ["2", "3", "5"] as const,
            "3",
          ),
        };
        return jsxSnippet("TextArea", attributes);
      },
      controls: [
        {
          defaultValue: "3",
          id: "minRows",
          kind: "select",
          label: "Minimum rows",
          options: ["2", "3", "5"],
        },
        {
          defaultValue: false,
          id: "autoResize",
          kind: "boolean",
          label: "Auto resize",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description:
        "Adjust row bounds, auto-resize, invalid, and disabled behavior on the live textarea.",
      render: TextAreaPlayground,
    },
    propsTypes: ["TextAreaProps"],
    purpose:
      "Provides a themed multiline native textarea with label, description, validation feedback, row bounds, optional auto-resize, and a localized character counter.",
    recommended: [
      "Use for comments, notes, and descriptions that need multiple lines.",
      "Provide characterCountLabel and maxLength together when the limit matters.",
      "Bound auto-resize with minRows and maxRows inside dialogs and narrow containers.",
    ],
    responsive:
      "The textarea fills its container, never scrolls horizontally, and keeps auto-resize height bounded; dialogs remain scrollable through their body.",
    sizes: [],
    slug: "text-area",
    states: [
      "Required, disabled, read-only, and invalid states use native attributes and semantic tokens.",
      "errorMessage renders an associated error and sets invalid state.",
      "Character counter reflects the current count with the optional maxLength limit.",
    ],
    summary:
      "Themed multiline textarea with validation, row bounds, auto-resize, and accessible character counter.",
    theme:
      "Uses semantic input, surface, border, error, and focus tokens with light and dark parity.",
    usage: [
      "Collect multiline descriptions, notes, and comments in forms.",
      "Use autoResize with bounded rows for compact notes and dialog bodies.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use FileInput when file validation results must be displayed inline; pair it with consumer feedback or use FileDropzone/FileUpload.",
      "Do not rely on the visual button alone for validation or upload progress.",
    ],
    accessibility: [
      "Preserves native file input semantics, keyboard activation, focus-visible, and disabled behavior.",
      "The caller supplies a localized label used as the accessible name.",
    ],
    category: "inputs",
    componentName: "FileInput",
    composition:
      "Use FileInput inside consumer forms where native file selection is enough, with consumer-owned validation and selected-file feedback. Use FileDropzone for drag-and-drop and FileUpload to present upload state.",
    discouraged: [
      "Putting a hidden native file input in consumer markup with custom styling.",
      "Using FileInput to fake an upload without file selection semantics.",
    ],
    examples: [
      storyExample(
        "file-input",
        "file-input-states",
        "Enabled and unavailable file selection",
        "A standard PDF picker alongside a disabled file selection state.",
        `<FileInput accept="application/pdf" label="Choose a PDF" />
<FileInput disabled label="File selection unavailable" />`,
      ),
    ],
    importExample: 'import { FileInput } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter and Space open the native file picker; Tab moves focus to and from the control.",
    ],
    mistakes: [
      "Accepting MIME types that the consumer never validates or explains in copy.",
      "Omitting the label prop or using file-input as an unlabeled icon button.",
    ],
    motion: "No decorative motion; focus and disabled states are immediate.",
    playground: {
      code: (values) => {
        const accept = readPlaygroundOption(
          values,
          "accept",
          ["any", "application/pdf", "image/*"] as const,
          "any",
        );
        return jsxSnippet("FileInput", {
          accept: accept === "any" ? undefined : accept,
          disabled: readPlaygroundBoolean(values, "disabled"),
          label: "Choose a document",
          multiple: readPlaygroundBoolean(values, "multiple"),
        });
      },
      controls: [
        {
          defaultValue: "any",
          id: "accept",
          kind: "select",
          label: "Accepted files",
          options: ["any", "application/pdf", "image/*"],
        },
        {
          defaultValue: false,
          id: "multiple",
          kind: "boolean",
          label: "Multiple files",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description:
        "Change accepted file types, multiple selection, and disabled state.",
      render: FileInputPlayground,
    },
    propsTypes: ["FileInputProps"],
    purpose:
      "Presents native file selection behind a theme-aware action while leaving selection feedback and validation to the consumer.",
    recommended: [
      "Use accept to narrow file types and validate files again on selection.",
      "Pair with visible consumer feedback describing selected files and errors.",
    ],
    responsive:
      "The control sizes to its content inside narrow forms and remains keyboard accessible; long labels wrap within the field.",
    sizes: [],
    slug: "file-input",
    states: [
      "Disabled disables native selection and removes it from keyboard interaction.",
      "Selected files are reported through the native change event to the consumer.",
    ],
    summary:
      "Theme-aware native file selection control with localized label and disabled state.",
    theme:
      "Uses semantic surface, border, text, and focus tokens in both themes.",
    usage: [
      "Select one or more files when drag-and-drop is unnecessary.",
      "Collect document uploads in simple consumer forms.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use FileDropzone when drag-and-drop is misleading on the target device; FileInput remains a valid fallback.",
      "Do not implement validation inside the dropzone component; keep consumer rejection rules in onValidate.",
    ],
    accessibility: [
      "Retains an accessible native file input; drag feedback is supplementary, not the only input path.",
      "Consumers provide localized label, description, and draggingLabel copy.",
    ],
    category: "inputs",
    componentName: "FileDropzone",
    composition:
      "Use in document upload dialogs or workspace upload areas. Combine onValidate with onFilesAccepted and onFilesRejected to update consumer state, then render one structured FileUpload item per accepted file so selection and queued files share one visual language.",
    discouraged: [
      "Preventing native file selection or hiding the input behind drag-only interaction.",
      "Using fixed hover colors instead of semantic dragging tokens.",
    ],
    examples: [
      storyExample(
        "file-dropzone",
        "file-dropzone-states",
        "Enabled and unavailable dropzones",
        "A multi-file dropzone with validation callbacks beside a disabled state.",
        `<FileDropzone
  accept="application/pdf,image/*"
  description="PDF or image files"
  draggingLabel="Release to add files"
  label="Choose or drop files"
  multiple
  onValidate={(files) => ({
    accepted: files.filter((file) => file.size <= 10_000_000),
    rejected: files.filter((file) => file.size > 10_000_000),
  })}
/>
<FileDropzone disabled description="Uploads are currently unavailable" label="File selection unavailable" />`,
      ),
    ],
    importExample: 'import { FileDropzone } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter or Space on the native file control opens the picker; drag events are pointer-only enhancement.",
    ],
    mistakes: [
      "Forgetting to report rejected files back to the consumer.",
      "Hardcoding size limits inside UI copy without matching validation logic.",
    ],
    motion:
      "Border and background states transition with shared fast motion tokens; dragging and focus feedback use semantic tokens, and reduced motion removes transitions.",
    playground: {
      code: (values) =>
        jsxSnippet("FileDropzone", {
          accept: "application/pdf,image/*",
          description: "PDF or image files",
          disabled: readPlaygroundBoolean(values, "disabled"),
          draggingLabel: "Release to add files",
          label: "Choose or drop files",
          multiple: readPlaygroundBoolean(values, "multiple"),
        }),
      controls: [
        {
          defaultValue: false,
          id: "multiple",
          kind: "boolean",
          label: "Multiple files",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Toggle multi-file selection and disabled state.",
      render: FileDropzonePlayground,
    },
    propsTypes: ["FileDropzoneProps", "FileValidationResult"],
    purpose:
      "Extends native file selection with a compact, theme-aware drag-and-drop surface, upload affordance, and consumer-owned validation callbacks.",
    recommended: [
      "Provide onValidate to separate accepted and rejected browser files.",
      "Use localized drag copy and keep the native selection path available.",
      "Pair the dropzone with structured FileUpload items for accepted files.",
    ],
    responsive:
      "The compact dropzone fills its container, keeps its upload icon beside the label, and wraps copy at narrow widths; the drag target remains reachable through the native input on touch devices.",
    sizes: [],
    slug: "file-dropzone",
    states: [
      "Idle shows a compact upload affordance icon, label, and optional description.",
      "Drag enter and leave expose dragging feedback and show draggingLabel.",
      "Disabled disables selection and drag interaction.",
      "Accepted and rejected files are reported through callbacks without owning upload state.",
    ],
    summary:
      "Compact native file selection and drag-and-drop surface with upload affordance and consumer-owned validation callbacks.",
    theme:
      "Uses semantic surface-muted, border, border-strong, primary, and focus tokens for idle, hover, dragging, disabled, and focus states.",
    usage: [
      "Let users select or drop one or more files in upload flows.",
      "Validate file counts, types, and size limits through the consumer callback.",
      "Render accepted files beneath the dropzone as structured FileUpload items.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use FileUpload for transport logic; it is presentational and invokes consumer callbacks only.",
      "Do not invent progress values; show indeterminate state when actual progress is unavailable.",
    ],
    accessibility: [
      "Presents file metadata as a named article with a decorative file icon, accessible remove and retry actions, and localized labels.",
      "Progress uses native progress semantics with the supplied progressLabel.",
      "Status and error states keep role status and alert semantics and associate the retry action with the failed item.",
    ],
    category: "inputs",
    componentName: "FileUpload",
    composition:
      "Render one structured FileUpload item per selected file after FileInput or FileDropzone. Each item pairs leading file iconography, name and size/status metadata, a trailing aligned remove action, progress and error rows. Keep upload transport, retries, and removal in consumer state and pass status, progress, and callbacks.",
    discouraged: [
      "Building a separate file row for each status instead of using the component's built-in states.",
      "Omitting removeLabel or retryLabel when the action is present.",
    ],
    examples: [
      storyExample(
        "file-upload",
        "file-upload-states",
        "Uploading and failed file rows",
        "Measured upload progress alongside a failed file with retry and removal actions.",
        `<FileUpload
  file={new File(["example"], "quarterly-report.pdf", { type: "application/pdf" })}
  progress={65}
  progressLabel="Uploading quarterly report"
  removeLabel="Remove quarterly report"
  sizeLabel="1 KB"
  status="uploading"
  statusLabel="Uploading"
/>
<FileUpload
  errorMessage="Upload failed"
  file={new File(["example"], "service-agreement.pdf", { type: "application/pdf" })}
  onRetry={() => undefined}
  removeLabel="Remove service agreement"
  retryLabel="Retry"
  status="error"
/>`,
      ),
    ],
    importExample: 'import { FileUpload } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Remove, retry, and any projected actions are native buttons reachable in reading order.",
    ],
    mistakes: [
      "Showing a 0% progress bar while the upload is actually indeterminate.",
      "Hiding the remove action for failed uploads instead of letting the user clear them.",
    ],
    motion:
      "Border, background, and status colors transition with shared fast motion tokens. Progress and state changes remain immediate, and indeterminate indicators and transitions respect reduced motion.",
    playground: {
      code: (values) => {
        const status = readPlaygroundOption(
          values,
          "status",
          ["idle", "uploading", "success", "error"] as const,
          "uploading",
        );
        return jsxSnippet("FileUpload", {
          disabled: readPlaygroundBoolean(values, "disabled"),
          progress: status === "uploading" ? "65" : undefined,
          removeLabel: "Remove quarterly report",
          status,
          statusLabel: status,
        });
      },
      controls: [
        {
          defaultValue: "uploading",
          id: "status",
          kind: "select",
          label: "Status",
          options: ["idle", "uploading", "success", "error"],
        },
        {
          defaultValue: "65",
          id: "progress",
          kind: "select",
          label: "Progress",
          options: ["25", "65", "100"],
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Change file status, progress, and disabled state.",
      render: FileUploadPlayground,
    },
    propsTypes: ["FileUploadProps", "FileUploadStatus"],
    purpose:
      "Presents a selected file as a structured item with file iconography, caller-supplied status, measured or indeterminate progress, trailing removal, error, and retry controls.",
    recommended: [
      "Map consumer upload state to idle, uploading, success, or error.",
      "Pass real progress values when available and omit progress for indeterminate work.",
      "Provide entity-specific remove and retry labels.",
    ],
    responsive:
      "The item keeps icon, name, and trailing remove action aligned while metadata wraps within narrow containers; long names break within the content column and action targets remain accessible.",
    sizes: [],
    slug: "file-upload",
    states: [
      "Idle shows file icon, name, optional size, and a trailing remove action.",
      "Uploading shows a progress bar with progressLabel and status copy.",
      "Success shows a success status icon and completion copy.",
      "Error shows alert iconography, errorMessage, and an optional secondary retry action with danger border emphasis.",
    ],
    summary:
      "Structured selected-file item with file iconography, metadata, status, progress, retry, and removal states.",
    theme:
      "Uses semantic surface, border, danger-border, success, danger, and text tokens in both themes with reduced-motion transitions.",
    usage: [
      "Show upload state for each selected file after FileInput or FileDropzone.",
      "Expose retry and removal actions for failed and completed files.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use SearchInput for filtering that does not need a clear action or pending feedback; TextInput is sufficient.",
      "Do not let SearchInput own debouncing or requests; the consumer owns the query lifecycle.",
    ],
    accessibility: [
      "Uses a labelled search input, localized clear and pending labels, and status announcements for pending search.",
      "Clearing restores focus to the search field.",
    ],
    category: "inputs",
    componentName: "SearchInput",
    composition:
      "Compose in application headers, table toolbars, and CommandSearch-like surfaces. Own the query in consumer state, pass isPending while a request is in flight, and pair with EmptyState for no-result feedback.",
    discouraged: [
      "Rendering a native search input with custom clear buttons instead of the public component.",
      "Clearing results immediately when the clear button is pressed without defining a consumer state transition.",
    ],
    examples: [
      storyExample(
        "search-input",
        "search-input-states",
        "Editable and pending search states",
        "Empty and filled controlled search fields with localized clear and pending actions.",
        `<SearchInput
  clearLabel="Clear empty search"
  isPending={false}
  label="Empty search"
  onValueChange={setEmptyQuery}
  pendingLabel="Searching"
  value={emptyQuery}
/>
<SearchInput
  clearLabel="Clear search"
  isPending
  label="Search documents"
  onValueChange={setQuery}
  pendingLabel="Searching"
  value={query}
/>`,
      ),
    ],
    importExample: 'import { SearchInput } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Native text editing applies; the clear action is a native button reachable by Tab and restores focus to the input.",
    ],
    mistakes: [
      "Controlling value without updating onValueChange, making the field read-only in practice.",
      "Omitting isPending during debounced or remote search and leaving users without feedback.",
    ],
    motion: "The pending spinner respects reduced and disabled motion.",
    playground: {
      code: (values) =>
        jsxSnippet("SearchInput", {
          clearLabel: "Clear search",
          disabled: readPlaygroundBoolean(values, "disabled"),
          isPending: readPlaygroundBoolean(values, "isPending"),
          label: "Search documents",
          pendingLabel: "Searching",
          placeholder: "Search documents",
          value: "Quarterly report",
        }),
      controls: [
        {
          defaultValue: false,
          id: "isPending",
          kind: "boolean",
          label: "Pending",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Toggle pending feedback and disabled state.",
      render: SearchInputPlayground,
    },
    propsTypes: ["SearchInputProps"],
    purpose:
      "Renders a controlled search field with a localized clear action and an optional pending indicator while the consumer performs the query.",
    recommended: [
      "Use with a consumer-owned query and isPending state for remote or debounced search.",
      "Provide specific clear and pending labels for the search context.",
    ],
    responsive:
      "The field fills available toolbar width and keeps the clear action slot reserved; toolbars can wrap on narrow screens.",
    sizes: [],
    slug: "search-input",
    states: [
      "Empty and filled values toggle the clear action without shifting layout.",
      "Pending shows a decorative spinner and announces pendingLabel.",
      "Disabled and read-only follow TextInput native behavior.",
    ],
    summary:
      "Controlled search field with clear, pending, and accessible status behavior.",
    theme: "Uses semantic input, icon, text, and focus tokens in both themes.",
    usage: [
      "Add search or filtering input to toolbars and page headers.",
      "Show pending search feedback while the consumer debounces or fetches results.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use AsyncSelect for small static option lists; use Select instead.",
      "Do not move HTTP clients, map tile contracts, or application query state into this component; supply a loader callback.",
      "Do not replace the integrated search input or Popover positioning with native select markup.",
    ],
    accessibility: [
      "The trigger opens an anchored dialog containing a labelled search combobox; the results use a named listbox with active-descendant keyboard navigation.",
      "Options expose aria-selected and aria-disabled states, keyboard navigation skips disabled options, and focus returns to the trigger on close.",
      "Loading skeletons, empty feedback, errors, retry actions, and loading-more status use live status or alert semantics.",
    ],
    category: "inputs",
    componentName: "AsyncSelect",
    composition:
      "Use for large or remote option sets in forms and filters where search and pagination are needed. Keep transport, caching, and API query translation inside loadOptions; map server pages to { options, page, totalPages } and provide selectedOption when an externally controlled selection may be outside the loaded page.",
    discouraged: [
      "Implementing a custom remote dropdown with native select, ad-hoc fetch calls, and hand-rolled stale response protection.",
      "Replacing loaded option rows with spinners or allowing placeholder rows to act as selectable options.",
    ],
    examples: [
      storyExample(
        "async-select",
        "async-select-pagination",
        "Searchable pagination and long content",
        "A searchable select loads three-option pages on open, searches with debounce, appends results while scrolling, preserves selected values, and demonstrates custom option rendering.",
        `<AsyncSelect<FruitValue>
  label="Workspace fruit"
  loadOptions={loadAsyncSelectPage}
  onValueChange={setValue}
  pageSize={3}
  searchLabel="Search fruit"
  searchPlaceholder="Search fruit by name"
  value={value}
/>`,
      ),
    ],
    importExample: 'import { AsyncSelect } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter, Space, Arrow Down, or Arrow Up open the popover; the search input receives focus.",
      "Arrow keys move the active option, Home and End jump to ends, Enter selects, and Escape closes and restores trigger focus.",
    ],
    mistakes: [
      "Omitting searchLabel or loading/empty/error copy so the asynchronous states are not announced.",
      "Returning pages without page and totalPages, preventing the next-page calculation.",
      "Building a component that performs HTTP requests or depends on NexSignVault contracts.",
    ],
    motion:
      "The popover uses shared overlay motion; option selection states use shared fast color transitions and respect reduced motion.",
    playground: {
      code: (values) => {
        const attributes: Record<string, string | boolean | undefined> = {
          debounceMs: readPlaygroundOption(
            values,
            "debounce",
            ["0", "250", "500"] as const,
            "250",
          ),
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: readPlaygroundBoolean(values, "invalid") || undefined,
          label: "Workspace fruit",
          pageSize: readPlaygroundOption(
            values,
            "pageSize",
            ["2", "5", "10"] as const,
            "5",
          ),
          searchLabel: "Search fruit",
          searchPlaceholder: "Search fruit",
          value: "[selected value]",
        };
        return jsxSnippet("AsyncSelect", attributes);
      },
      controls: [
        {
          defaultValue: "250",
          id: "debounce",
          kind: "select",
          label: "Debounce",
          options: ["0", "250", "500"],
        },
        {
          defaultValue: "5",
          id: "pageSize",
          kind: "select",
          label: "Page size",
          options: ["2", "5", "10"],
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description:
        "Adjust debounce, page size, invalid, and disabled states on the live async select.",
      render: AsyncSelectPlayground,
    },
    propsTypes: [
      "AsyncSelectProps",
      "AsyncSelectOption",
      "AsyncSelectLoadRequest",
      "AsyncSelectPage",
      "AsyncSelectOptionRenderState",
    ],
    purpose:
      "Provides a generic searchable selection control with consumer-owned asynchronous page loading, debounced search, near-bottom pagination, stale/duplicate request protection, selected-value preservation, and complete state and keyboard feedback.",
    recommended: [
      "Use when options are remote, large, or paginated; use Select for small static lists.",
      "Map paginated API responses to the loader's { options, page, totalPages } contract and keep transport in the consumer.",
      "Provide selectedOption or preserve the selected option metadata when controlled values may fall outside the loaded page.",
    ],
    responsive:
      "The trigger fills its container, the popover matches the anchor width with collision-aware placement, and the results region scrolls independently within the shared max-height; long labels truncate without pushing actions or check indicators.",
    sizes: [],
    slug: "async-select",
    states: [
      "Opening shows non-interactive SkeletonList rows while page one loads.",
      "Loading more appends matching skeleton rows/status without replacing loaded options; near-bottom scroll triggers the next page.",
      "Empty shows the localized empty message and optional description when the current search returns no options.",
      "Load errors show alert copy with a retry action for the initial page or failed next page.",
      "Disabled prevents opening; invalid and errorMessage associate validation feedback with the trigger.",
    ],
    summary:
      "Searchable select with debounced async loading, near-bottom pagination, stale-request protection, and accessible states.",
    theme:
      "Uses semantic input, surface, border, text, accent, danger, focus, and status tokens through CSS Modules and the shared Popover portal in light and dark themes.",
    usage: [
      "Pick one value from a remote or paginated collection in forms and filters.",
      "Search large option sets with a debounced consumer loader.",
      "Load additional pages automatically while scrolling through results.",
      "Preserve a selected value when the current search page no longer contains it.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Select for multi-value choices; use MultiSelect.",
      "Do not use Select when only a few options are always visible; RadioGroup or Switch may be clearer.",
    ],
    accessibility: [
      "Implements select-only combobox semantics with active-descendant navigation, typeahead, and focus kept on the trigger.",
      "Associates label, description, error, loading, and empty messages with the control.",
      "The listbox uses shared Popover placement, theme, portal, and motion behavior.",
    ],
    category: "inputs",
    componentName: "Select",
    composition:
      "Use in forms and filter bars for one value from a known option list. Combine with TextInput and Button in aligned form rows, and provide a name when the value submits with a native form.",
    discouraged: [
      "Wrapping the select in a custom dropdown with raw native select markup.",
      "Using placeholder text as the only indication of the required field.",
    ],
    examples: [
      storyExample(
        "select",
        "select-states",
        "Grouped options and validation states",
        "A controlled select with option groups, clear and loading states, custom option rendering, and error feedback.",
        `<Select<Status>
  label="Document status"
  onValueChange={setStatus}
  options={statusOptions}
  placeholder="Choose a status"
  value={status}
/>`,
      ),
    ],
    importExample: 'import { Select } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter, Space, Arrow Down, or Arrow Up open the listbox; arrow keys move the active option; typeahead matches option labels.",
      "Enter selects the active option, Escape closes it, and Tab leaves the control with focus restored to the trigger.",
    ],
    mistakes: [
      "Setting value without handling onValueChange so the selection never updates.",
      "Ignoring loading or empty states while options are fetched.",
      "Replacing the component with a styled native select that reintroduces browser-default menus.",
    ],
    motion:
      "The listbox animates with the shared Popover motion and respects reduced motion.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          clearLabel: "Clear priority",
          clearable: readPlaygroundBoolean(values, "clearable"),
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: invalid || undefined,
          label: "Notification priority",
          loading: readPlaygroundBoolean(values, "loading"),
          loadingMessage: "Loading priorities",
          value: "balanced",
        };
        return jsxSnippet("Select", attributes);
      },
      controls: [
        {
          defaultValue: false,
          id: "clearable",
          kind: "boolean",
          label: "Clearable",
        },
        {
          defaultValue: false,
          id: "loading",
          kind: "boolean",
          label: "Loading",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description:
        "Toggle clearable, loading, invalid, and disabled states on the live select.",
      render: SelectPlayground,
    },
    propsTypes: ["SelectProps", "SelectOption", "SelectItem", "SelectGroup"],
    purpose:
      "Provides a typed, controlled or uncontrolled select-only combobox with grouped options, custom option rendering, clear action, hidden form value, and loading, empty, and error states.",
    recommended: [
      "Use a typed Select<Value> with options and a matching value or defaultValue.",
      "Provide name when the selected value must submit with a form.",
      "Use invalid with errorMessage for validation failures and loading with loadingMessage while options load.",
    ],
    responsive:
      "The trigger fills its container and the listbox constrains to available space, flips sides, and scrolls when the viewport is short.",
    sizes: [],
    slug: "select",
    states: [
      "Loading shows a decorative spinner in the trigger and announces loadingMessage.",
      "Empty shows emptyMessage when there are no options.",
      "Invalid associates errorMessage and exposes aria-invalid.",
      "Disabled removes the trigger from interaction while keeping layout stable.",
    ],
    summary:
      "Typed select-only combobox with groups, clear action, validation, and collision-aware listbox.",
    theme:
      "Uses semantic trigger, listbox, focus, selected, and border tokens through the shared Popover portal.",
    usage: [
      "Choose one value from a known list of options in forms and filters.",
      "Use grouped options or custom renderOption content for richer choices.",
      "Serialize a named value into native form submission.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use MultiSelect for a long list that needs typeahead search; CommandSearch or a consumer filter flow may fit better.",
      "Do not replace the anchored dialog and public CheckboxGroup with a custom dropdown.",
    ],
    accessibility: [
      "The named trigger opens an anchored dialog containing public CheckboxGroup options with focus management and dismissal.",
      "Selection summary, loading, empty, description, and validation messages are associated with the control.",
    ],
    category: "inputs",
    componentName: "MultiSelect",
    composition:
      "Use for small to medium option sets where several values are selected, such as notification channels or status filters. Keep option fetching, filtering, and submission state in the consumer.",
    discouraged: [
      "Implementing a custom multi-select popover with native checkboxes.",
      "Rendering selected values as a concatenated string without the component's trigger summary semantics.",
    ],
    examples: [
      storyExample(
        "multi-select",
        "multi-select-states",
        "Selection, loading, and validation states",
        "A controlled multi-value picker with repeated form values, loading and empty states, and validation feedback.",
        `<MultiSelect<Channel>
  label="Notification channels"
  name="channels"
  onValueChange={setChannels}
  options={channelOptions}
  value={channels}
/>`,
      ),
    ],
    importExample: 'import { MultiSelect } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter or Space on the trigger opens the dialog; Tab moves through checkbox options; Escape closes and restores focus to the trigger.",
    ],
    mistakes: [
      "Forgetting to handle onValueChange when value is controlled.",
      "Using native select multiple or custom checkboxes instead of the public composition.",
    ],
    motion:
      "The anchored dialog uses shared Popover motion and respects reduced motion.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          description: "Choose every channel that should receive updates.",
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: invalid || undefined,
          label: "Notification channels",
          loading: readPlaygroundBoolean(values, "loading"),
          loadingMessage: "Loading channels",
          value: "[email, product]",
        };
        return jsxSnippet("MultiSelect", attributes);
      },
      controls: [
        {
          defaultValue: false,
          id: "loading",
          kind: "boolean",
          label: "Loading",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description:
        "Toggle loading, invalid, and disabled states on the multi-value picker.",
      render: MultiSelectPlayground,
    },
    propsTypes: ["MultiSelectProps", "MultiSelectOption"],
    purpose:
      "Composes a named trigger, anchored dialog, and public CheckboxGroup for selecting several values with controlled or uncontrolled state and form submission.",
    recommended: [
      "Use when several values from a known option set must be selected.",
      "Provide a description and invalid/errorMessage for validation failures.",
      "Pass name so selected values submit as repeated native values.",
    ],
    responsive:
      "The trigger fills its container and shows a localized summary; the anchored dialog constrains to available space, keeps token-based internal padding around options at narrow container widths, and scrolls.",
    sizes: [],
    slug: "multi-select",
    states: [
      "Loading shows progress feedback in the trigger and announces loadingMessage.",
      "Empty shows emptyMessage when no options are available.",
      "Invalid associates errorMessage and exposes aria-invalid.",
      "Disabled prevents opening while keeping layout stable.",
      "Long option labels wrap inside the padded dialog without touching the boundary or crowding the checkbox control.",
    ],
    summary:
      "Multi-value picker composed from a named trigger, anchored dialog, and public CheckboxGroup.",
    theme:
      "Uses semantic trigger, dialog, checkbox, focus, and validation tokens in both themes.",
    usage: [
      "Choose several options from a compact option list.",
      "Present notification channels, labels, or filter values in forms.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Checkbox for a single boolean preference that reads as an immediate on/off setting; Switch may communicate that behavior more clearly.",
      "Do not use a checkbox to trigger a one-time action; use Button.",
    ],
    accessibility: [
      "Uses a visually hidden native checkbox input with native keyboard, form, and indeterminate semantics.",
      "Associates label, description, error message, and loading status through owned ids.",
      "Focus-visible, indeterminate, disabled, and loading visuals use semantic tokens and forced-colors support.",
    ],
    category: "inputs",
    componentName: "Checkbox",
    composition:
      "Use standalone for consent, acknowledgement, or selection in lists. Use CheckboxGroup when several related options share a label and form name.",
    discouraged: [
      "Recreating the checkmark with a native input plus custom label markup instead of Checkbox.",
      "Using indeterminate as a persisted value instead of a derived mixed state.",
    ],
    examples: [
      storyExample(
        "checkbox",
        "checkbox-states",
        "States and grouped choices",
        "Unchecked, checked, indeterminate, disabled, loading, error, and grouped checkbox controls render together.",
        `<Checkbox label="Subscribe to updates" />
<Checkbox defaultChecked label="Keep me signed in" />
<Checkbox aria-label="Select every document" indeterminate />
<Checkbox disabled label="Unavailable choice" />
<Checkbox loading label="Saving preference" />
<Checkbox errorMessage="This preference needs your confirmation." label="Require additional review" />
<CheckboxGroup
  label="Notifications"
  name="showcase-notifications"
  defaultValue={["email"]}
  options={[
    { label: "Email", value: "email" },
    { label: "Product updates", value: "product" },
    { disabled: true, label: "SMS (unavailable)", value: "sms" },
  ]}
/>`,
      ),
    ],
    importExample: 'import { Checkbox } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Space toggles the focused checkbox through native checkbox behavior; Tab moves between independent checkboxes.",
    ],
    mistakes: [
      "Passing checked without onCheckedChange, which freezes the control.",
      "Using a div with role checkbox instead of the public primitive.",
    ],
    motion:
      "The check indicator transition respects reduced and disabled motion.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          checked: true,
          description: "Receive a summary when documents change.",
          disabled: readPlaygroundBoolean(values, "disabled"),
          indeterminate: readPlaygroundBoolean(values, "indeterminate"),
          invalid: invalid || undefined,
          label: "Subscribe to updates",
          loading: readPlaygroundBoolean(values, "loading"),
        };
        return jsxSnippet("Checkbox", attributes);
      },
      controls: [
        {
          defaultValue: false,
          id: "indeterminate",
          kind: "boolean",
          label: "Indeterminate",
        },
        {
          defaultValue: false,
          id: "loading",
          kind: "boolean",
          label: "Loading",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description:
        "Toggle indeterminate, loading, invalid, and disabled states.",
      render: CheckboxPlayground,
    },
    propsTypes: ["CheckboxProps", "CheckboxGroupProps", "CheckboxGroupOption"],
    purpose:
      "Provides a controlled or uncontrolled checkbox with native form semantics, custom checked and mixed visuals, and loading, disabled, and validation states.",
    recommended: [
      "Use a clear label and optional description that explains the consequence.",
      "Use indeterminate for a derived mixed state, not stored data.",
      "Use onCheckedChange for controlled state and defaultValue for uncontrolled forms.",
    ],
    responsive:
      "The checkbox scales to content width inside forms and lists; long labels wrap without moving the control target.",
    sizes: [],
    slug: "checkbox",
    states: [
      "Unchecked, checked, and indeterminate states render token-backed visuals.",
      "Loading disables changes while reserving the indicator slot.",
      "Invalid associates errorMessage and exposes aria-invalid.",
      "Disabled uses native disabled semantics.",
    ],
    summary:
      "Controlled or uncontrolled checkbox with native semantics, mixed state, validation, and loading states.",
    theme:
      "Uses semantic surface, primary, border, error, focus, and text tokens in both themes.",
    usage: [
      "Collect booleans or independent selections in forms and settings.",
      "Represent selectable rows or acknowledgement choices.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use CheckboxGroup for selecting unrelated options that each need their own label; compose Checkbox controls directly.",
      "Do not include a separate fieldset or legend wrapper around the group; CheckboxGroup owns the group semantics.",
    ],
    accessibility: [
      "Renders a labelled fieldset of public Checkbox controls sharing one form name.",
      "Associates group description and validation error with the options.",
      "Each option keeps its own disabled state and accessible label.",
    ],
    category: "inputs",
    componentName: "CheckboxGroup",
    composition:
      "Use for related multi-select preferences such as notification channels or permissions. Pair with a description and errorMessage, and keep option state in the consumer or uncontrolled default.",
    discouraged: [
      "Building a parallel group with raw native checkboxes and custom error markup.",
      "Using a single checkbox for multiple options via string values.",
    ],
    examples: [
      {
        code: `<CheckboxGroup<string>
  description="Select every channel that should receive document updates."
  label="Notifications"
  name="example-notifications"
  onValueChange={setSelected}
  options={[
    { label: "Email", value: "email" },
    { label: "Product updates", value: "product" },
    { disabled: true, label: "SMS (unavailable)", value: "sms" },
  ]}
  value={selected}
/>`,
        description:
          "A labelled group of notification choices with one disabled option and shared form name.",
        id: "checkbox-group-example",
        render: () => <CheckboxGroupExample />,
        title: "Grouped notification choices",
      },
    ],
    importExample: 'import { CheckboxGroup } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Each checkbox is a separate Tab stop; Space toggles the focused checkbox.",
    ],
    mistakes: [
      "Omitting the label prop and relying on a visual heading outside the fieldset.",
      "Passing value without handling onValueChange.",
    ],
    motion:
      "Option indicators use the shared Checkbox motion and reduced-motion behavior.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          description: "Select every notification channel to receive.",
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: invalid || undefined,
          label: "Notifications",
          name: "showcase-notifications-playground",
          value: "[email]",
        };
        return jsxSnippet("CheckboxGroup", attributes);
      },
      controls: [
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Toggle invalid and disabled group states.",
      render: CheckboxGroupPlayground,
    },
    propsTypes: ["CheckboxGroupProps", "CheckboxGroupOption"],
    purpose:
      "Groups related Checkbox controls under one label, form name, description, and validation message.",
    recommended: [
      "Use typed options with one shared name for form submission.",
      "Show group-level validation feedback through invalid and errorMessage.",
    ],
    responsive:
      "Options stack vertically and fill available form width; long labels wrap without hiding the checkbox target.",
    sizes: [],
    slug: "checkbox-group",
    states: [
      "Selected and unselected options report through onValueChange or native form values.",
      "Disabled applies to the entire group; individual options can still be disabled through options.",
      "Invalid associates group errorMessage and exposes aria-invalid on controls.",
    ],
    summary:
      "Labelled group of related public Checkbox controls sharing validation and form state.",
    theme: "Inherits semantic checkbox and field tokens in both themes.",
    usage: [
      "Collect multiple related choices such as channels or permissions.",
      "Submit repeated values under one shared name.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Switch for choices that require immediate server validation or confirmation; use Checkbox or an explicit action.",
      "Do not label a switch with a question that implies clicking it performs an irreversible action.",
    ],
    accessibility: [
      "Renders a native checkbox with ARIA switch role and exposes checked state to assistive technology.",
      "Associates label, description, and error message; loading disables changes.",
    ],
    category: "inputs",
    componentName: "Switch",
    composition:
      "Use in settings panels and preference rows where a boolean takes effect immediately. Pair with a description explaining the effect and keep persistence in the consumer.",
    discouraged: [
      "Using a styled div with role switch instead of the public primitive.",
      "Using a switch for a value that must be submitted only on Save unless the form clearly communicates immediate effect.",
    ],
    examples: [
      storyExample(
        "switch",
        "switch-states",
        "Preference, loading, and validation states",
        "Checked, described, disabled, invalid, and loading switch states render with native form behavior.",
        `<Switch defaultChecked label="Enable notifications" />
<Switch description="Makes this preference available to the workspace." label="Share with workspace" />
<Switch disabled label="Unavailable preference" />
<Switch errorMessage="Choose whether to allow public access." label="Public access" />
<Switch label="Saving preference" loading />`,
      ),
    ],
    importExample: 'import { Switch } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Space toggles the focused switch through native checkbox behavior; Tab moves between controls.",
    ],
    mistakes: [
      "Handling click on a wrapper div instead of onCheckedChange.",
      "Omitting the label because the switch appears beside a separate text label outside the control.",
    ],
    motion: "The thumb transition respects reduced and disabled motion tokens.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          checked: true,
          description: "Makes this preference available to the workspace.",
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: invalid || undefined,
          label: "Enable notifications",
          loading: readPlaygroundBoolean(values, "loading"),
        };
        return jsxSnippet("Switch", attributes);
      },
      controls: [
        {
          defaultValue: false,
          id: "loading",
          kind: "boolean",
          label: "Loading",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Toggle loading, invalid, and disabled states.",
      render: SwitchPlayground,
    },
    propsTypes: ["SwitchProps"],
    purpose:
      "Presents a boolean preference as a native checkbox with switch semantics and theme-aware track, thumb, loading, disabled, and validation visuals.",
    recommended: [
      "Use for immediate on/off preferences with a clear label and optional description.",
      "Use loading while the consumer persists a change.",
      "Provide errorMessage when a change is rejected.",
    ],
    responsive:
      "The switch row fills available form width, wraps long labels, and keeps a stable thumb and target size.",
    sizes: [],
    slug: "switch",
    states: [
      "Checked and unchecked reflect controlled or uncontrolled value.",
      "Loading disables changes while preserving layout.",
      "Invalid associates errorMessage and exposes aria-invalid.",
      "Disabled uses native disabled semantics.",
    ],
    summary:
      "Boolean preference control with native form semantics, ARIA switch role, and validation states.",
    theme:
      "Uses semantic primary, surface, border, text, focus, and error tokens in both themes.",
    usage: [
      "Toggle settings that take effect immediately.",
      "Expose boolean form values with native submission semantics.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use RadioGroup for independent booleans or multi-select choices; use Checkbox or CheckboxGroup.",
      "Do not use RadioGroup for a long list that needs search or filtering.",
    ],
    accessibility: [
      "Uses native radio inputs inside a labelled fieldset with native arrow-key navigation and form submission.",
      "Associates group description, error message, and required state with the controls.",
      "Per-option description and disabled states remain accessible.",
    ],
    category: "inputs",
    componentName: "RadioGroup",
    composition:
      "Use for a small set of mutually exclusive options with optional descriptions, such as priority or delivery method. Wrap in field layouts with descriptions and validation feedback.",
    discouraged: [
      "Building radio options from buttons or custom divs that lose native arrow-key behavior.",
      "Using a select for two or three always-visible options where radio buttons communicate choices better.",
    ],
    examples: [
      storyExample(
        "radio-group",
        "radio-group-states",
        "Described choices and validation",
        "A described group with a disabled option beside a required invalid group.",
        `<RadioGroup
  defaultValue="balanced"
  description="Choose how this workspace prioritizes notifications."
  label="Notification priority"
  name="showcase-priority"
  options={[
    { label: "All activity", value: "all" },
    { description: "Only important document events.", label: "Balanced", value: "balanced" },
    { disabled: true, label: "Mentions only", value: "mentions" },
  ]}
/>
<RadioGroup
  errorMessage="Select a delivery preference."
  label="Delivery preference"
  options={[
    { label: "Email", value: "email" },
    { label: "Link", value: "link" },
  ]}
/>`,
      ),
    ],
    importExample: 'import { RadioGroup } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Arrow keys move and select among radio options in the focused group; Space selects the focused option.",
    ],
    mistakes: [
      "Using one shared name across two unrelated groups, causing them to conflict.",
      "Passing value without handling onValueChange.",
    ],
    motion: "Selection indicators use shared reduced-motion behavior.",
    playground: {
      code: (values) => {
        const invalid = readPlaygroundBoolean(values, "invalid");
        const attributes: Record<string, string | boolean | undefined> = {
          description: "Choose how this workspace prioritizes notifications.",
          disabled: readPlaygroundBoolean(values, "disabled"),
          invalid: invalid || undefined,
          label: "Notification priority",
          name: "showcase-priority-playground",
          required: readPlaygroundBoolean(values, "required"),
          value: "balanced",
        };
        return jsxSnippet("RadioGroup", attributes);
      },
      controls: [
        {
          defaultValue: false,
          id: "required",
          kind: "boolean",
          label: "Required",
        },
        {
          defaultValue: false,
          id: "invalid",
          kind: "boolean",
          label: "Invalid",
        },
        {
          defaultValue: false,
          id: "disabled",
          kind: "boolean",
          label: "Disabled",
        },
      ],
      description: "Toggle required, invalid, and disabled group states.",
      render: RadioGroupPlayground,
    },
    propsTypes: ["RadioGroupProps", "RadioGroupOption"],
    purpose:
      "Provides a typed, labelled group of mutually exclusive native radio choices with descriptions, required selection, disabled options, and validation.",
    recommended: [
      "Give each group a unique name and a clear label.",
      "Use option descriptions when choices need explanation.",
      "Provide invalid and errorMessage when no option is selected.",
    ],
    responsive:
      "Options stack vertically and fill available form width; long labels and descriptions wrap within the field.",
    sizes: [],
    slug: "radio-group",
    states: [
      "Selected and unselected states use native radio semantics.",
      "Required enables native validation and exposes required semantics.",
      "Disabled applies to the group or individual options.",
      "Invalid associates errorMessage and exposes aria-invalid.",
    ],
    summary:
      "Typed labelled single-choice radio group with descriptions, required state, and validation.",
    theme:
      "Uses semantic primary, surface, border, text, focus, and error tokens in both themes.",
    usage: [
      "Choose one option from a short set of mutually exclusive choices.",
      "Present options with descriptions in forms and settings.",
    ],
    variants: [],
  },
];
