import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AsyncSelect } from "@/components/inputs/async-select.component.js";
import type {
  AsyncSelectLoadRequest,
  AsyncSelectOption,
  AsyncSelectPage,
} from "@/components/inputs/async-select.component.js";

/**
 * String union shared by the async-select test fixtures.
 */
type FruitValue = "apple" | "banana" | "cherry" | "date";

/**
 * Loader function type used to type Vitest mocks.
 */
type LoadOptionsMock = (
  request: AsyncSelectLoadRequest,
) => Promise<AsyncSelectPage<FruitValue>>;

/**
 * Fixture options covering enabled, disabled, and described rows.
 */
const fruitOptions: readonly AsyncSelectOption<FruitValue>[] = [
  { description: "Crisp orchard fruit", label: "Apple", value: "apple" },
  { disabled: true, label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Date", value: "date" },
];

/**
 * Builds a resolved page for simple component scenarios.
 *
 * @param options - Options returned by the page.
 * @returns A one-page response.
 */
function pageOf(
  options: readonly AsyncSelectOption<FruitValue>[],
): AsyncSelectPage<FruitValue> {
  return { options, page: 1, totalPages: 1 };
}

/**
 * Defers one page resolution for stale-response and loading tests.
 *
 * @returns A promise with a resolver and the captured request.
 */
function createDeferredPage() {
  let capturedRequest: AsyncSelectLoadRequest | undefined;
  let resolvePage: ((value: AsyncSelectPage<FruitValue>) => void) | undefined;
  const promise = new Promise<AsyncSelectPage<FruitValue>>((resolve) => {
    resolvePage = resolve;
  });
  return {
    capture(request: AsyncSelectLoadRequest) {
      capturedRequest = request;
      return promise;
    },
    get request() {
      return capturedRequest;
    },
    resolve(value: AsyncSelectPage<FruitValue>) {
      resolvePage?.(value);
    },
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("AsyncSelect", () => {
  it("loads the first page on open and selects an option", async () => {
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockResolvedValue(pageOf(fruitOptions));
    const handleChange = vi.fn();
    render(
      <AsyncSelect
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
        onValueChange={handleChange}
      />,
    );

    const trigger = screen.getByRole("button", {
      name: "Fruit Select an option",
    });
    fireEvent.click(trigger);

    expect(
      await screen.findByRole("option", { name: "Apple" }),
    ).toBeInTheDocument();
    expect(loadOptions).toHaveBeenCalledWith({
      page: 1,
      pageSize: 25,
      search: "",
      signal: expect.any(AbortSignal),
    });

    fireEvent.click(screen.getByRole("option", { name: "Cherry" }));

    expect(handleChange).toHaveBeenCalledWith("cherry");
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Fruit Cherry" }),
      ).toBeInTheDocument();
    });
  });

  it("debounces search changes and resets pagination to page one", async () => {
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockResolvedValue(pageOf(fruitOptions));
    render(
      <AsyncSelect
        debounceMs={300}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    await screen.findByRole("option", { name: "Apple" });
    expect(loadOptions).toHaveBeenCalledTimes(1);

    vi.useFakeTimers();
    const search = screen.getByRole("combobox", { name: "Search fruit" });
    fireEvent.change(search, { target: { value: "plain" } });
    await act(async () => {
      vi.advanceTimersByTime(299);
    });
    expect(loadOptions).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    await act(async () => {});
    expect(loadOptions).toHaveBeenLastCalledWith({
      page: 1,
      pageSize: 25,
      search: "plain",
      signal: expect.any(AbortSignal),
    });
    vi.useRealTimers();
  });

  it("loads the next page near the bottom and deduplicates options", async () => {
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockImplementation((request) => {
        if (request.page === 1) {
          return Promise.resolve({
            options: fruitOptions.slice(0, 2),
            page: 1,
            totalPages: 3,
          });
        }

        return Promise.resolve({
          options: [fruitOptions[0]!, { label: "Elderberry", value: "date" }],
          page: request.page,
          totalPages: 3,
        });
      });
    render(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
        pageSize={2}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    const listbox = await screen.findByRole("listbox", { name: "Fruit" });
    await screen.findByRole("option", { name: "Apple" });
    const results = listbox.parentElement!;
    Object.defineProperty(results, "scrollHeight", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(results, "clientHeight", {
      configurable: true,
      value: 300,
    });
    results.scrollTop = 100;

    fireEvent.scroll(results);

    expect(
      await screen.findByRole("option", { name: "Elderberry" }),
    ).toBeInTheDocument();
    expect(loadOptions).toHaveBeenLastCalledWith({
      page: 2,
      pageSize: 2,
      search: "",
      signal: expect.any(AbortSignal),
    });
    expect(screen.getAllByRole("option", { name: "Apple" })).toHaveLength(1);
  });

  it("prevents duplicate page requests while one is pending", async () => {
    const deferred = createDeferredPage();
    let pageRequestCount = 0;
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockImplementation((request) => {
        if (request.page === 1) {
          return Promise.resolve({
            options: fruitOptions.slice(0, 1),
            page: 1,
            totalPages: 2,
          });
        }

        pageRequestCount += 1;
        return deferred.capture(request);
      });
    render(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    const listbox = await screen.findByRole("listbox", { name: "Fruit" });
    await screen.findByRole("option", { name: "Apple" });
    const results = listbox.parentElement!;
    Object.defineProperty(results, "scrollHeight", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(results, "clientHeight", {
      configurable: true,
      value: 300,
    });
    results.scrollTop = 100;

    fireEvent.scroll(results);
    fireEvent.scroll(results);
    fireEvent.scroll(results);

    expect(pageRequestCount).toBe(1);
    expect(screen.getByText("Loading more options.")).toBeInTheDocument();
    await act(async () => {
      deferred.resolve({
        options: [{ label: "Banana", value: "banana" }],
        page: 2,
        totalPages: 2,
      });
    });
    expect(
      await screen.findByRole("option", { name: "Banana" }),
    ).toBeInTheDocument();
  });

  it("ignores stale responses and aborts superseded search requests", async () => {
    const firstRequest = createDeferredPage();
    const secondRequest = createDeferredPage();
    let callCount = 0;
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockImplementation((request) => {
        callCount += 1;
        return callCount === 1
          ? firstRequest.capture(request)
          : secondRequest.capture(request);
      });
    render(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    const search = await screen.findByRole("combobox", {
      name: "Search fruit",
    });
    fireEvent.change(search, { target: { value: "cherry" } });
    await waitFor(() => {
      expect(callCount).toBe(2);
    });
    expect(firstRequest.request?.signal.aborted).toBe(true);
    await act(async () => {
      secondRequest.resolve({
        options: [{ label: "Cherry", value: "cherry" }],
        page: 1,
        totalPages: 1,
      });
    });
    expect(
      await screen.findByRole("option", { name: "Cherry" }),
    ).toBeInTheDocument();
    await act(async () => {
      firstRequest.resolve({
        options: [{ label: "Stale apple", value: "apple" }],
        page: 1,
        totalPages: 1,
      });
    });
    expect(screen.queryByText("Stale apple")).not.toBeInTheDocument();
    expect(screen.getAllByRole("option", { name: "Cherry" })).toHaveLength(1);
  });

  it("preserves selected values outside the currently loaded page", async () => {
    const loadOptions = vi.fn<LoadOptionsMock>().mockImplementation((request) =>
      Promise.resolve(
        request.search === "ban"
          ? {
              options: [{ label: "Banana", value: "banana" }],
              page: 1,
              totalPages: 1,
            }
          : pageOf([{ label: "Apple", value: "apple" }]),
      ),
    );
    const { rerender } = render(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    fireEvent.click(await screen.findByRole("option", { name: "Apple" }));
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Fruit Apple" }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Fruit Apple" }));
    const search = await screen.findByRole("combobox", {
      name: "Search fruit",
    });
    fireEvent.change(search, { target: { value: "ban" } });
    expect(
      await screen.findByRole("option", { name: "Banana" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Fruit Apple" }),
    ).toBeInTheDocument();

    rerender(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
        onValueChange={vi.fn()}
        selectedOption={{ label: "External selection", value: "date" }}
        value="date"
      />,
    );
    expect(
      screen.getByRole("button", { name: "Fruit External selection" }),
    ).toBeInTheDocument();
  });

  it("shows skeleton, empty, error, and retry states", async () => {
    const deferred = createDeferredPage();
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockImplementationOnce(deferred.capture)
      .mockResolvedValueOnce(pageOf([]))
      .mockRejectedValueOnce(new Error("load failed"))
      .mockResolvedValueOnce(pageOf([{ label: "Apple", value: "apple" }]));
    render(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        loadErrorMessage="Could not load fruit."
        emptyDescription="Try another search."
        emptyMessage="No fruit found."
        searchLabel="Search fruit"
        loadOptions={loadOptions}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    expect(
      await screen.findByRole("region", { name: "Loading options." }),
    ).toHaveAttribute("aria-busy", "true");
    await act(async () => {
      deferred.resolve(pageOf(fruitOptions.slice(0, 1)));
    });
    expect(
      await screen.findByRole("option", { name: "Apple" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Search fruit" }), {
      target: { value: "none" },
    });
    expect(await screen.findByText("No fruit found.")).toBeInTheDocument();
    expect(screen.getByText("Try another search.")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Search fruit" }), {
      target: { value: "error" },
    });
    expect(
      await screen.findByText("Could not load fruit."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("option", { name: "Apple" }),
    ).toBeInTheDocument();
  });

  it("retries a failed pagination request without losing loaded options", async () => {
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockResolvedValueOnce({
        options: fruitOptions.slice(0, 1),
        page: 1,
        totalPages: 2,
      })
      .mockRejectedValueOnce(new Error("page failed"))
      .mockResolvedValueOnce({
        options: [{ label: "Cherry", value: "cherry" }],
        page: 2,
        totalPages: 2,
      });
    render(
      <AsyncSelect
        debounceMs={0}
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Fruit Select an option" }),
    );
    const listbox = await screen.findByRole("listbox", { name: "Fruit" });
    await screen.findByRole("option", { name: "Apple" });
    const results = listbox.parentElement!;
    Object.defineProperty(results, "scrollHeight", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(results, "clientHeight", {
      configurable: true,
      value: 300,
    });
    results.scrollTop = 100;
    fireEvent.scroll(results);

    expect(
      await screen.findByText("Unable to load options."),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Apple" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("option", { name: "Cherry" }),
    ).toBeInTheDocument();
  });

  it("supports keyboard navigation, disabled options, and custom rendering", async () => {
    const handleChange = vi.fn();
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockResolvedValue(pageOf(fruitOptions));
    render(
      <AsyncSelect
        debounceMs={0}
        defaultValue="apple"
        label="Fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
        onValueChange={handleChange}
        selectedOption={{ label: "Apple", value: "apple" }}
        renderOption={(option, state) => (
          <span
            data-active={state.active}
            data-selected={state.selected}
            data-testid={`custom-${option.value}`}
          >
            {option.label}
          </span>
        )}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Fruit Apple" }));
    const search = await screen.findByRole("combobox", {
      name: "Search fruit",
    });
    await screen.findByRole("option", { name: "Apple" });
    expect(screen.getByTestId("custom-apple")).toHaveAttribute(
      "data-selected",
      "true",
    );
    const listbox = await screen.findByRole("listbox", { name: "Fruit" });
    expect(search).toHaveAttribute("aria-controls", listbox.id);
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(search).toHaveAttribute(
      "aria-activedescendant",
      expect.stringContaining("-option-0"),
    );
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(search).toHaveAttribute(
      "aria-activedescendant",
      expect.stringContaining("-option-2"),
    );
    expect(screen.getByTestId("custom-cherry")).toHaveAttribute(
      "data-active",
      "true",
    );
    fireEvent.keyDown(search, { key: "Enter" });
    expect(handleChange).toHaveBeenCalledWith("cherry");
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Fruit Cherry" }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Fruit Cherry" }));
    await screen.findByRole("option", { name: "Cherry" });
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Search fruit" }), {
      key: "Escape",
    });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Fruit Cherry" }),
      ).toHaveAttribute("aria-expanded", "false");
    });
  });

  it("associates trigger validation and exposes a hidden form value", async () => {
    const loadOptions = vi
      .fn<LoadOptionsMock>()
      .mockResolvedValue(pageOf(fruitOptions));
    const { container } = render(
      <AsyncSelect
        debounceMs={0}
        defaultValue="cherry"
        errorMessage="Choose a fruit."
        label="Fruit"
        name="fruit"
        searchLabel="Search fruit"
        loadOptions={loadOptions}
        selectedOption={{ label: "Cherry", value: "cherry" }}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Fruit Cherry" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAccessibleDescription("Choose a fruit.");
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a fruit.");
    const hiddenInput = container.querySelector('input[type="hidden"]');
    expect(hiddenInput).toHaveAttribute("name", "fruit");
    expect(hiddenInput).toHaveAttribute("value", "cherry");

    const disabledLoad = vi.fn<LoadOptionsMock>();
    render(
      <AsyncSelect
        disabled
        label="Disabled fruit"
        searchLabel="Search disabled fruit"
        loadOptions={disabledLoad}
      />,
    );
    const disabledTrigger = screen.getByRole("button", {
      name: /Disabled fruit/,
    });
    expect(disabledTrigger).toBeDisabled();
    fireEvent.click(disabledTrigger);
    expect(disabledLoad).not.toHaveBeenCalled();
  });
});
