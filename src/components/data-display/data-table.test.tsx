import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DataTable,
  type DataTableColumn,
} from "@/components/data-display/data-table.component.js";
import { dataTableColumnAlignments } from "@/components/data-display/data-table-layout.js";
import { MotionProvider } from "@/providers/motion-provider.js";

/**
 * Minimal row shape used to exercise generic column rendering and sorting.
 *
 * @remarks
 * The table receives records from callers and treats identifiers as stable keys.
 */
interface DocumentRow {
  /** Stable record key used by the controlled table renderer. */
  readonly id: string;
  /** User-visible record name rendered by the first column. */
  readonly title: string;
  /** User-visible lifecycle value rendered by the second column. */
  readonly status: string;
}

const rows: readonly DocumentRow[] = [
  { id: "doc-1", title: "Agreement", status: "Draft" },
  { id: "doc-2", title: "Proposal", status: "Complete" },
];

const columns: readonly DataTableColumn<DocumentRow>[] = [
  {
    header: "Title",
    id: "title",
    renderCell: (row) => row.title,
    sortKey: "title",
  },
  {
    header: "Status",
    id: "status",
    renderCell: (row) => row.status,
  },
];

describe("DataTable", () => {
  it("renders stable rows and emits controlled sort changes", () => {
    const onSortChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        label="Documents"
        onSortChange={onSortChange}
        rows={rows}
      />,
    );

    expect(screen.getByRole("table", { name: "Documents" })).toBeVisible();
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("row", { name: /Agreement Draft/ })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /Title/ }));
    expect(onSortChange).toHaveBeenLastCalledWith({
      direction: "asc",
      key: "title",
    });

    rerender(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        label="Documents"
        onSortChange={onSortChange}
        rows={rows}
        sort={{ direction: "asc", key: "title" }}
      />,
    );
    expect(screen.getByRole("columnheader", { name: /Title/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    fireEvent.click(screen.getByRole("button", { name: /Title/ }));
    expect(onSortChange).toHaveBeenLastCalledWith({
      direction: "desc",
      key: "title",
    });
  });

  it("shows a visible descending indicator and marks retained rows busy", () => {
    render(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        isFetching
        label="Documents"
        onSortChange={vi.fn()}
        rows={rows}
        sort={{ direction: "desc", key: "title" }}
      />,
    );

    expect(screen.getByRole("columnheader", { name: /Title/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(screen.getByRole("region", { name: "Documents" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(
      screen.getByRole("button", { name: "Title" }).querySelector("svg"),
    ).toHaveAttribute("aria-hidden", "true");
  });

  it("uses the supplied skeleton while initial rows are unavailable", () => {
    render(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        label="Documents"
        loading={{
          columns: [
            { id: "title", label: "Title", shape: "text" },
            { id: "status", label: "Status", shape: "badge" },
          ],
          label: "Loading documents",
          rows: 2,
        }}
        rows={[]}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Loading documents" }),
    ).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status").closest('[aria-busy="true"]')).toBeNull();
    expect(screen.getByRole("columnheader", { name: "Title" })).toBeVisible();
    expect(document.querySelectorAll("tbody tr")).toHaveLength(2);
  });

  it("keeps configured column sizing on the same header when rows load", () => {
    const sizedColumns: readonly DataTableColumn<DocumentRow>[] = columns.map(
      (column) =>
        column.id === "title"
          ? { ...column, minWidth: "12rem", width: "40%" }
          : column,
    );
    const loading = {
      columns: [
        { id: "title", label: "Title" },
        { id: "status", label: "Status" },
      ],
      label: "Loading documents",
    };
    const { rerender } = render(
      <DataTable
        columns={sizedColumns}
        getRowId={(row) => row.id}
        label="Documents"
        loading={loading}
        rows={[]}
      />,
    );
    const heading = screen.getByRole("columnheader", { name: "Title" });
    expect(heading.style.minWidth).toBe("12rem");
    expect(heading.style.width).toBe("40%");

    rerender(
      <DataTable
        columns={sizedColumns}
        getRowId={(row) => row.id}
        label="Documents"
        loading={loading}
        rows={rows}
      />,
    );
    expect(screen.getByRole("columnheader", { name: "Title" })).toBe(heading);
    expect(heading.style.minWidth).toBe("12rem");
    expect(heading.style.width).toBe("40%");
  });

  it("uses each column's alignment for headings, loaded cells, and skeletons", () => {
    const alignedColumns: readonly DataTableColumn<DocumentRow>[] = [
      {
        alignment: "center",
        header: "Title",
        id: "title",
        minWidth: "12rem",
        renderCell: (row) => row.title,
        sortKey: "title",
      },
      {
        alignment: "right",
        header: "Status",
        id: "status",
        renderCell: (row) => row.status,
      },
      {
        alignment: "left",
        header: "Identifier",
        id: "id",
        renderCell: (row) => row.id,
      },
    ];
    const loading = {
      columns: [{ id: "status", label: "Status", shape: "badge" as const }],
      label: "Loading documents",
      rows: 1,
    };
    const { rerender } = render(
      <DataTable
        columns={alignedColumns}
        getRowId={(row) => row.id}
        label="Documents"
        loading={loading}
        onSortChange={vi.fn()}
        rows={[]}
      />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]?.style.minWidth).toBe("12rem");
    expect(headers[0]?.style.textAlign).toBe("center");
    expect(headers[0]).toHaveAttribute("data-alignment", "center");
    expect(headers[0]?.className).toContain("sortableCell");
    expect(headers[1]?.style.minWidth).toBe("10rem");
    expect(headers[1]?.style.textAlign).toBe("right");
    expect(headers[1]).toHaveAttribute("data-alignment", "right");
    expect(headers[2]?.style.minWidth).toBe("10rem");
    expect(headers[2]?.style.textAlign).toBe("left");
    expect(headers[2]).toHaveAttribute("data-alignment", "left");
    expect(document.querySelectorAll("tbody td")).toHaveLength(3);
    expect(document.querySelectorAll("tbody td")[0]).toHaveAttribute(
      "data-alignment",
      "center",
    );
    expect(document.querySelectorAll("tbody td > span")[0]).toHaveAttribute(
      "data-alignment",
      "center",
    );
    expect(document.querySelectorAll("tbody td > span")[1]).toHaveAttribute(
      "data-alignment",
      "right",
    );
    expect(document.querySelectorAll("tbody td > span")[2]).toHaveAttribute(
      "data-alignment",
      "left",
    );

    rerender(
      <DataTable
        columns={alignedColumns}
        getRowId={(row) => row.id}
        label="Documents"
        onSortChange={vi.fn()}
        rows={rows}
      />,
    );
    const cells = screen.getAllByRole("cell");
    expect(cells[0]?.style.textAlign).toBe("center");
    expect(cells[1]?.style.textAlign).toBe("right");
    expect(cells[2]?.style.textAlign).toBe("left");
    expect(cells[0]).toHaveAttribute("data-alignment", "center");
    expect(cells[1]).toHaveAttribute("data-alignment", "right");
    expect(cells[2]).toHaveAttribute("data-alignment", "left");
    expect(cells[0]?.firstElementChild).toHaveAttribute(
      "data-alignment",
      "center",
    );
    expect(cells[1]?.firstElementChild).toHaveAttribute(
      "data-alignment",
      "right",
    );
    const sortButton = screen.getByRole("button", { name: "Title" });
    expect(sortButton.querySelector("svg")).toHaveAttribute(
      "data-alignment",
      "center",
    );
    expect(
      sortButton.querySelector("svg")?.previousElementSibling,
    ).toHaveTextContent("Title");
    expect(sortButton.className).toContain("sortButton");
  });

  it("defaults columns to left alignment and shares it with sortable headers", () => {
    render(
      <DataTable
        columns={[
          {
            header: "Title",
            id: "title",
            renderCell: (row) => row.title,
            sortKey: "title",
          },
          {
            header: "Status",
            id: "status",
            renderCell: (row) => row.status,
          },
        ]}
        getRowId={(row) => row.id}
        label="Documents"
        onSortChange={vi.fn()}
        rows={rows}
      />,
    );

    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]).toHaveAttribute("data-alignment", "left");
    expect(headers[1]).toHaveAttribute("data-alignment", "left");
    const cells = screen.getAllByRole("cell");
    expect(cells[0]).toHaveAttribute("data-alignment", "left");
    expect(cells[0]?.firstElementChild).toHaveAttribute(
      "data-alignment",
      "left",
    );
    expect(screen.getByRole("button", { name: "Title" })).toHaveAttribute(
      "type",
      "button",
    );
  });

  it("exposes semantic alignment defaults for table column responsibilities", () => {
    expect(dataTableColumnAlignments).toEqual({
      action: "center",
      date: "left",
      default: "left",
      description: "left",
      email: "left",
      number: "right",
      person: "left",
      resource: "left",
      selection: "center",
      status: "center",
    });
  });

  it("preserves the focused sort control while new rows load", () => {
    const loading = {
      columns: [
        { id: "title", label: "Title" },
        { id: "status", label: "Status" },
      ],
      label: "Loading documents",
      rows: 2,
    };
    const onSortChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        label="Documents"
        loading={loading}
        onSortChange={onSortChange}
        rows={rows}
      />,
    );
    const sortButton = screen.getByRole("button", { name: "Title" });
    sortButton.focus();
    fireEvent.click(sortButton);

    rerender(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        label="Documents"
        loading={loading}
        onSortChange={onSortChange}
        rows={[]}
        sort={{ direction: "asc", key: "title" }}
      />,
    );

    expect(sortButton).toHaveFocus();
    expect(screen.getByRole("button", { name: "Title" })).toBe(sortButton);
    expect(screen.getByRole("status")).toHaveTextContent("Loading documents");
    expect(screen.queryByText("Agreement")).not.toBeInTheDocument();
    expect(document.querySelector("tbody")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it.each(["reduced", "none"] as const)(
    "keeps the latest table state interactive with %s motion",
    (mode) => {
      const loading = {
        columns: [{ id: "title", label: "Title" }],
        label: "Loading documents",
      };
      /**
       * Creates a table in the selected motion mode with caller-owned rows.
       *
       * @param visibleRows - Current records supplied to the table.
       * @returns A table within the motion preference scope.
       */
      const renderTable = (visibleRows: readonly DocumentRow[]) => (
        <MotionProvider mode={mode}>
          <DataTable
            animateBodyOnMount
            columns={columns}
            getRowId={(row) => row.id}
            label="Documents"
            loading={loading}
            rows={visibleRows}
          />
        </MotionProvider>
      );
      const { rerender } = render(renderTable([]));
      expect(screen.getByRole("status")).toBeInTheDocument();

      rerender(renderTable(rows));
      expect(screen.getByText("Agreement")).toBeVisible();
      expect(document.querySelector("tbody")).toHaveAttribute(
        "data-nex-motion-reveal",
      );
      expect(document.querySelector("tbody")).toHaveClass("nexMotionReveal");

      rerender(renderTable([]));
      expect(screen.queryByText("Agreement")).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toBeInTheDocument();

      rerender(renderTable(rows.slice(1)));
      expect(screen.queryByText("Agreement")).not.toBeInTheDocument();
      expect(screen.getByText("Proposal")).toBeVisible();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    },
  );

  it("renders caller-owned empty feedback or no table when no state is supplied", () => {
    const { rerender } = render(
      <DataTable
        columns={columns}
        emptyState={<p>No matching documents.</p>}
        getRowId={(row) => row.id}
        label="Documents"
        rows={[]}
      />,
    );

    expect(screen.getByText("No matching documents.")).toBeVisible();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    rerender(
      <DataTable
        columns={columns}
        getRowId={(row) => row.id}
        label="Documents"
        rows={[]}
      />,
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("rejects a table without columns", () => {
    expect(() =>
      DataTable({
        columns: [],
        getRowId: (row: DocumentRow) => row.id,
        label: "Documents",
        rows,
      }),
    ).toThrow("DataTable requires at least one column.");
  });
});
