import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Pagination,
  type PaginationLabels,
} from "@/components/data-display/pagination.component.js";

const labels: PaginationLabels = {
  firstPage: "First page",
  lastPage: "Last page",
  navigation: "Result pages",
  nextPage: "Next page",
  page: (pageNumber) => `Page ${pageNumber}`,
  pageSize: "Rows per page",
  previousPage: "Previous page",
  range: ({ from, to, total }) => `Showing ${from}-${to} of ${total}`,
};

describe("Pagination", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the visible range, current page, and boundary navigation", () => {
    const onPageChange = vi.fn();

    render(
      <Pagination
        labels={labels}
        onPageChange={onPageChange}
        onPageSizeChange={vi.fn()}
        page={2}
        pageSize={25}
        pageSizeOptions={[10, 25, 50, 100]}
        totalItems={127}
      />,
    );

    expect(screen.getByText("Showing 26-50 of 127")).toBeVisible();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "First page" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Last page" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "First page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(6);
  });

  it("requests a page size selected through the public combobox", async () => {
    const user = userEvent.setup();
    const onPageSizeChange = vi.fn();

    render(
      <Pagination
        labels={labels}
        onPageChange={vi.fn()}
        onPageSizeChange={onPageSizeChange}
        page={1}
        pageSize={25}
        pageSizeOptions={[10, 25, 50]}
        totalItems={127}
      />,
    );

    await user.click(screen.getByRole("combobox", { name: /Rows per page/ }));
    await user.click(await screen.findByRole("option", { name: "50" }));

    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });

  it("shows first and last boundaries and ellipses for a large page range", () => {
    render(
      <Pagination
        labels={labels}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
        page={4}
        pageSize={10}
        pageSizeOptions={[10]}
        totalItems={100}
      />,
    );

    expect(screen.getByRole("button", { name: "Page 1" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Page 2" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Page 10" })).toBeVisible();
    expect(screen.getAllByText("…")).toHaveLength(1);
  });

  it("keeps all navigation disabled and reports a zero range for an empty collection", () => {
    render(
      <Pagination
        labels={labels}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
        page={1}
        pageSize={10}
        pageSizeOptions={[10]}
        totalItems={0}
      />,
    );

    expect(screen.getByText("Showing 0-0 of 0")).toBeVisible();
    expect(screen.getByRole("button", { name: "First page" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Last page" })).toBeDisabled();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("clamps the displayed range while the owner corrects an expired page", async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        labels={labels}
        onPageChange={onPageChange}
        onPageSizeChange={vi.fn()}
        page={9}
        pageSize={10}
        pageSizeOptions={[10]}
        totalItems={15}
      />,
    );

    expect(screen.getByText("Showing 11-15 of 15")).toBeVisible();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });
  });

  it("renders localized compact and tablet layouts from container width", async () => {
    /**
     * Supplies a 400px ResizeObserver measurement in jsdom.
     */
    class MockResizeObserver {
      /** Callback receiving observed container dimensions. */
      readonly callback: ResizeObserverCallback;
      /**
       * Stores the callback used to publish the compact container width.
       *
       * @param callback - ResizeObserver notification callback.
       */
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }
      /**
       * Publishes one 400px compact measurement.
       *
       * @param element - Observed pagination element.
       * @returns No value.
       */
      observe(element: Element): void {
        this.callback(
          [
            {
              contentRect: { width: 400 } as DOMRectReadOnly,
              target: element,
            } as ResizeObserverEntry,
          ],
          this as unknown as ResizeObserver,
        );
      }
      /**
       * Releases the mock observer.
       *
       * @returns No value.
       */
      disconnect(): void {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
    const onPageChange = vi.fn();

    const { rerender } = render(
      <Pagination
        labels={{
          ...labels,
          currentPage: (pageNumber, pageCount) =>
            `Página ${pageNumber} de ${pageCount}`,
        }}
        onPageChange={onPageChange}
        onPageSizeChange={vi.fn()}
        page={3}
        pageSize={10}
        pageSizeOptions={[10, 25]}
        totalItems={70}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Página 3 de 7");
    });
    expect(
      screen.queryByRole("button", { name: "Page 1" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
    rerender(
      <Pagination
        labels={{
          ...labels,
          page: (pageNumber) => `Página ${pageNumber}`,
        }}
        onPageChange={onPageChange}
        onPageSizeChange={vi.fn()}
        page={3}
        pageSize={10}
        pageSizeOptions={[10, 25]}
        totalItems={70}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Página 3 / 7");
  });

  it("uses reduced tablet page tokens inside a 600px container", async () => {
    /**
     * Supplies a 600px ResizeObserver measurement in jsdom.
     */
    class TabletResizeObserver {
      /** Callback receiving observed container dimensions. */
      readonly callback: ResizeObserverCallback;
      /**
       * Stores the callback used to publish the tablet container width.
       *
       * @param callback - ResizeObserver notification callback.
       */
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }
      /**
       * Publishes one 600px tablet measurement.
       *
       * @param element - Observed pagination element.
       * @returns No value.
       */
      observe(element: Element): void {
        this.callback(
          [
            {
              contentRect: { width: 600 } as DOMRectReadOnly,
              target: element,
            } as ResizeObserverEntry,
          ],
          this as unknown as ResizeObserver,
        );
      }
      /**
       * Releases the mock observer.
       *
       * @returns No value.
       */
      disconnect(): void {}
    }
    vi.stubGlobal("ResizeObserver", TabletResizeObserver);
    const onPageChange = vi.fn();

    render(
      <Pagination
        labels={labels}
        onPageChange={onPageChange}
        onPageSizeChange={vi.fn()}
        page={4}
        pageSize={10}
        pageSizeOptions={[10, 25]}
        totalItems={100}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Page 4" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });
    expect(screen.getByRole("button", { name: "Previous page" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: "First page" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Last page" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(5);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("rejects unsafe page counts and page sizes", () => {
    expect(() =>
      Pagination({
        labels,
        onPageChange: vi.fn(),
        onPageSizeChange: vi.fn(),
        page: 1,
        pageSize: 0,
        pageSizeOptions: [10],
        totalItems: 10,
      }),
    ).toThrow("Pagination requires safe, positive page values.");
  });

  it("keeps the shared footer root and control groups while preserving caller classes", () => {
    render(
      <Pagination
        className="table-pagination"
        labels={labels}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
        page={1}
        pageSize={10}
        pageSizeOptions={[10, 25]}
        totalItems={68}
      />,
    );

    const navigation = screen.getByRole("navigation", { name: "Result pages" });
    expect(navigation.className).toContain("table-pagination");
    expect(navigation.className).toContain("root");
    expect(navigation.querySelectorAll("button").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("combobox", { name: /Rows per page/ }),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute(
      "data-size",
      "sm",
    );
  });
});
