import {
  Activity,
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowDownToLine,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  Copy,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  Clock3,
  CircleHelp,
  Command,
  FileCheck2,
  FilePlus2,
  FileSignature,
  FileText,
  Filter,
  FolderOpen,
  LayoutDashboard,
  ListFilter,
  LoaderCircle,
  Mail,
  Menu,
  Moon,
  Monitor,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { createElement, type ReactElement, type SVGProps } from "react";

/**
 * Stable Nex UI icon identifiers decoupled from the internal icon vendor.
 */
export type IconName =
  | "activity"
  | "alert-circle"
  | "archive"
  | "archive-restore"
  | "arrow-down-to-line"
  | "arrow-down"
  | "arrow-left"
  | "arrow-right"
  | "arrow-up-right"
  | "arrow-up"
  | "bell"
  | "check"
  | "check-check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "chevrons-up-down"
  | "chevrons-left"
  | "chevrons-right"
  | "clock-3"
  | "circle-help"
  | "command"
  | "copy"
  | "file-check"
  | "file-plus"
  | "file-signature"
  | "file-text"
  | "filter"
  | "folder-open"
  | "layout-dashboard"
  | "list-filter"
  | "loader-circle"
  | "mail"
  | "menu"
  | "moon"
  | "monitor"
  | "more-horizontal"
  | "pencil"
  | "plus"
  | "search"
  | "settings"
  | "shield-check"
  | "sparkles"
  | "sun"
  | "trash"
  | "users"
  | "workflow"
  | "x";

/**
 * Attributes accepted by the private icon rendering adapter.
 */
export type IconRenderAttributes = Omit<
  SVGProps<SVGSVGElement>,
  "strokeWidth"
> & {
  /** Icon size passed through to the SVG renderer. */
  readonly size?: number | string;
  /** SVG stroke width for the selected icon. */
  readonly strokeWidth?: number;
};

const iconComponents = {
  activity: Activity,
  "alert-circle": AlertCircle,
  archive: Archive,
  "archive-restore": ArchiveRestore,
  "arrow-down-to-line": ArrowDownToLine,
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  "arrow-up": ArrowUp,
  bell: Bell,
  check: Check,
  "check-check": CheckCheck,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevrons-up-down": ChevronsUpDown,
  "chevrons-left": ChevronsLeft,
  "chevrons-right": ChevronsRight,
  "clock-3": Clock3,
  "circle-help": CircleHelp,
  command: Command,
  copy: Copy,
  "file-check": FileCheck2,
  "file-plus": FilePlus2,
  "file-signature": FileSignature,
  "file-text": FileText,
  filter: Filter,
  "folder-open": FolderOpen,
  "layout-dashboard": LayoutDashboard,
  "list-filter": ListFilter,
  "loader-circle": LoaderCircle,
  mail: Mail,
  menu: Menu,
  moon: Moon,
  monitor: Monitor,
  "more-horizontal": MoreHorizontal,
  pencil: Pencil,
  plus: Plus,
  search: Search,
  settings: Settings2,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  sun: Sun,
  trash: Trash2,
  users: Users,
  workflow: Workflow,
  x: X,
} satisfies Record<IconName, typeof Activity>;

/**
 * Renders an approved vendor icon through a Nex UI-owned name and prop API.
 *
 * @param name - Stable public icon identifier.
 * @param attributes - Accessible SVG and sizing attributes.
 * @returns The selected icon rendered as an SVG element.
 */
export function renderIcon(
  name: IconName,
  attributes: IconRenderAttributes,
): ReactElement {
  const SelectedIcon = iconComponents[name];

  return createElement(SelectedIcon, attributes);
}
