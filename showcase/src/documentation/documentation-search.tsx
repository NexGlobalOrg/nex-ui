import { useEffect, useMemo, useState, type ReactNode } from "react";

import {
  Button,
  CommandSearch,
  Icon,
  type CommandSearchGroup,
  type IconName,
} from "@/index.js";
import {
  getDocumentationSearchStatus,
  searchDocumentationIndex,
  type DocumentationSearchEntry,
  type DocumentationSearchKind,
} from "@showcase/documentation/documentation-search-index.js";
import { documentationSearchIndex } from "@showcase/documentation/documentation-search-index.js";

/**
 * Props for the global documentation search command palette.
 */
export interface DocumentationSearchProps {
  /** Navigation callback receiving the selected internal href. */
  readonly onNavigate: (href: string) => void;
  /** Optional prebuilt index override used by tests. */
  readonly index?: readonly DocumentationSearchEntry[];
}

/**
 * Stable dialog/input id shared by the documentation search palette.
 */
const searchId = "documentation-search";

/**
 * Display metadata for one documentation search result kind.
 */
interface DocumentationSearchResultMetadata {
  /** Icon rendered beside one result. */
  readonly icon: IconName;
  /** Short metadata label aligned beside the result. */
  readonly label: string;
}

/**
 * Display metadata and icon mapping for documentation result kinds.
 */
const resultMetadata: Readonly<
  Record<DocumentationSearchKind, DocumentationSearchResultMetadata>
> = {
  category: { icon: "folder-open", label: "Category" },
  component: { icon: "file-text", label: "Component" },
  guide: { icon: "file-text", label: "Guide" },
  property: { icon: "settings", label: "Property" },
  section: { icon: "list-filter", label: "Section" },
};

/**
 * Renders the global documentation search trigger and Cmd/Ctrl+K command palette.
 *
 * @param props - Navigation callback and optional search index override.
 * @returns A topbar search trigger with grouped documentation results.
 */
export function DocumentationSearch({
  index = documentationSearchIndex,
  onNavigate,
}: DocumentationSearchProps): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = useMemo(
    () => searchDocumentationIndex(index, query),
    [index, query],
  );
  const searchStatus = getDocumentationSearchStatus(query, results);
  const groups: readonly CommandSearchGroup<string>[] = results.groups.map(
    (group) => ({
      id: group.id,
      items: group.items.map((entry) => ({
        description: entry.description,
        icon: resultMetadata[entry.kind].icon,
        id: entry.id,
        label: entry.title,
        metadata: resultMetadata[entry.kind].label,
        value: entry.href,
      })),
      label: group.label,
    }),
  );

  useEffect(() => {
    /**
     * Opens the documentation search palette for Cmd+K or Ctrl+K.
     *
     * @param event - Global keyboard event.
     * @returns No value; prevents the browser shortcut and opens the palette.
     */
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.key.toLowerCase() !== "k"
      ) {
        return;
      }
      event.preventDefault();
      setIsOpen(true);
      document.getElementById(`${searchId}-input`)?.focus();
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  return (
    <CommandSearch
      clearLabel="Clear documentation search"
      groups={groups}
      id={searchId}
      inputLabel="Search documentation"
      instructionsLabel="Arrow keys navigate, Enter opens, Escape closes."
      label="Search documentation"
      onOpenChange={(nextOpen) => {
        setIsOpen(nextOpen);
        if (!nextOpen) {
          setQuery("");
        }
      }}
      onSelect={(item) => {
        onNavigate(item.value);
      }}
      onValueChange={setQuery}
      open={isOpen}
      placeholder="Search components, sections, and properties"
      renderTrigger={(triggerProps) => (
        <Button
          {...triggerProps}
          aria-keyshortcuts="Meta+K Control+K"
          aria-label="Search documentation"
          className="showcaseSearchTrigger"
          contentLayout="custom"
          size="sm"
          variant="outline"
        >
          <Icon aria-hidden="true" name="search" size={16} />
          <span aria-hidden="true">Search</span>
          <span aria-hidden="true" className="showcaseSearchShortcut">
            ⌘K
          </span>
        </Button>
      )}
      resultsLabel="Documentation search results"
      status={searchStatus.status}
      statusMessage={searchStatus.statusMessage}
      value={query}
    />
  );
}
