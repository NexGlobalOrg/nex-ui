import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  DropdownMenu,
  type DropdownMenuItem,
  type DropdownMenuProps,
} from "@/components/overlays/dropdown-menu.component.js";
import { MotionProvider } from "@/providers/motion-provider.js";

/**
 * Builds default menu items for contextual action tests.
 *
 * @param onSelect - Optional shared selection spy.
 * @returns Rename, duplicate and destructive delete items.
 */
function createItems(
  onSelect: (id: string) => void = () => undefined,
): readonly DropdownMenuItem[] {
  return [
    {
      id: "rename",
      icon: "pencil",
      label: "Rename",
      onSelect: () => {
        onSelect("rename");
      },
    },
    {
      id: "duplicate",
      icon: "copy",
      label: "Duplicate",
      onSelect: () => {
        onSelect("duplicate");
      },
    },
    {
      id: "delete",
      icon: "trash",
      label: "Delete",
      onSelect: () => {
        onSelect("delete");
      },
      variant: "destructive",
    },
  ];
}

/**
 * Renders a dropdown menu inside a reduced-motion provider.
 *
 * @param props - Optional menu overrides.
 * @returns The testing-library render result.
 */
function renderMenu(props: Partial<DropdownMenuProps> = {}) {
  return render(
    <MotionProvider mode="reduced">
      <DropdownMenu
        items={props.items ?? createItems()}
        triggerLabel={props.triggerLabel ?? "Actions for Agreement"}
        {...props}
      />
    </MotionProvider>,
  );
}

describe("DropdownMenu", () => {
  it("renders a labelled icon trigger and toggles a named menu", async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = screen.getByRole("button", {
      name: "Actions for Agreement",
    });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.querySelector("svg")).not.toBeNull();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(trigger);

    const menu = await screen.findByRole("menu", {
      name: "Actions for Agreement",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", menu.id);
    expect(
      screen.getByRole("menuitem", { name: "Rename" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Duplicate" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Delete" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    });
  });

  it("selects an action, closes the menu and restores trigger focus", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderMenu({ items: createItems(onSelect) });
    const trigger = screen.getByRole("button", {
      name: "Actions for Agreement",
    });

    await user.click(trigger);
    await user.click(
      await screen.findByRole("menuitem", { name: "Duplicate" }),
    );

    expect(onSelect).toHaveBeenCalledWith("duplicate");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });

  it("moves through enabled items with arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    const items = [
      ...createItems(),
      {
        id: "archive",
        label: "Archive",
        disabled: true,
        onSelect: () => undefined,
      },
    ];
    renderMenu({ items });

    await user.click(
      screen.getByRole("button", { name: "Actions for Agreement" }),
    );
    const rename = await screen.findByRole("menuitem", { name: "Rename" });
    await waitFor(() => {
      expect(rename).toHaveFocus();
    });

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(rename).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(rename).toHaveFocus();
  });

  it("closes on Tab and Escape with focus restoration", async () => {
    const user = userEvent.setup();
    renderMenu();
    const trigger = screen.getByRole("button", {
      name: "Actions for Agreement",
    });

    await user.click(trigger);
    await screen.findByRole("menu");
    await user.keyboard("{Tab}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });

    await user.click(trigger);
    await screen.findByRole("menu");
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });

  it("keeps loading items disabled and announces their status", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const items: readonly DropdownMenuItem[] = [
      {
        id: "duplicate",
        label: "Duplicate",
        loading: true,
        loadingLabel: "Creating copy",
        onSelect,
      },
    ];
    renderMenu({ items });

    expect(
      screen.getByRole("status", { name: "Creating copy" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Actions for Agreement" }),
    );
    const duplicate = await screen.findByRole("menuitem", {
      name: "Duplicate",
    });
    expect(duplicate).toBeDisabled();
    expect(duplicate).toHaveAttribute("aria-busy", "true");
    await user.click(duplicate);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("forwards its trigger ref, supports disabled state and controlled updates", async () => {
    const user = userEvent.setup();
    const triggerRef = createRef<HTMLButtonElement>();
    const onOpenChange = vi.fn();
    const { rerender } = renderMenu({ triggerRef });

    expect(triggerRef.current).toBe(
      screen.getByRole("button", { name: "Actions for Agreement" }),
    );

    rerender(
      <MotionProvider mode="reduced">
        <DropdownMenu
          disabled
          items={createItems()}
          onOpenChange={onOpenChange}
          open={false}
          triggerLabel="Actions for Agreement"
        />
      </MotionProvider>,
    );
    const disabledTrigger = screen.getByRole("button", {
      name: "Actions for Agreement",
    });
    expect(disabledTrigger).toBeDisabled();

    rerender(
      <MotionProvider mode="reduced">
        <DropdownMenu
          items={createItems()}
          onOpenChange={onOpenChange}
          open={false}
          triggerLabel="Actions for Agreement"
        />
      </MotionProvider>,
    );
    await user.click(
      screen.getByRole("button", { name: "Actions for Agreement" }),
    );
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
