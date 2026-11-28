import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Navigation } from "./navigation.component";

function renderNavigation(onSelect?: (target: string, index: number) => void) {
  return render(
    <Navigation onSelect={onSelect}>
      <Navigation.Item target="/" icon="home" label="Home" />
      <Navigation.Item label="Products">
        <Navigation.Item target="/products/new" label="New" />
        <Navigation.Item target="/products/archived" label="Archived" />
      </Navigation.Item>
      <Navigation.Item target="/settings" label="Settings" />
    </Navigation>,
  );
}

describe("Navigation", () => {
  it("renders each top-level item as a menuitem", () => {
    renderNavigation();
    expect(screen.getByText("Home").closest("[role='menuitem']")).not.toBeNull();
    expect(screen.getByText("Products").closest("[role='menuitem']")).not.toBeNull();
    expect(screen.getByText("Settings").closest("[role='menuitem']")).not.toBeNull();
  });

  it("does not render the submenu until opened", () => {
    renderNavigation();
    expect(screen.queryByText("New")).toBeNull();
  });

  it("calls onSelect with the target and index of a clicked leaf item", () => {
    const onSelect = vi.fn();
    renderNavigation(onSelect);

    fireEvent.click(screen.getByText("Settings"));

    expect(onSelect).toHaveBeenCalledWith("/settings", 2);
  });

  it("opens a submenu on click instead of calling onSelect", () => {
    const onSelect = vi.fn();
    renderNavigation(onSelect);

    fireEvent.click(screen.getByText("Products"));

    expect(screen.getByText("New")).not.toBeNull();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("calls onSelect with the target and index of a clicked submenu item", () => {
    const onSelect = vi.fn();
    renderNavigation(onSelect);

    fireEvent.click(screen.getByText("Products"));
    fireEvent.click(screen.getByText("Archived"));

    expect(onSelect).toHaveBeenCalledWith("/products/archived", 1);
  });

  it("opens a submenu with the perpendicular arrow key and focuses its first item", () => {
    renderNavigation();

    screen.getByText("Products").focus();
    fireEvent.keyDown(screen.getByText("Products"), { key: "ArrowRight" });

    expect(screen.getByText("New")).not.toBeNull();
    expect(screen.getByText("New").closest("button")).toHaveFocus();
  });

  it("closes an open submenu on Escape and refocuses the trigger", () => {
    renderNavigation();

    const trigger = screen.getByText("Products").closest("button") as HTMLButtonElement;
    act(() => {
      trigger.focus();
      fireEvent.keyDown(trigger, { key: "ArrowRight" });
    });
    act(() => {
      fireEvent.keyDown(screen.getByText("New"), { key: "Escape" });
    });

    expect(screen.queryByText("New")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("moves focus between siblings with arrow keys", () => {
    renderNavigation();

    const home = screen.getByText("Home").closest("button") as HTMLButtonElement;
    home.focus();
    fireEvent.keyDown(home, { key: "ArrowDown" });

    expect(screen.getByText("Products").closest("button")).toHaveFocus();
  });

  it("separates submenu items by default and drops that with withSubmenuDividers={false}", () => {
    const tree = (
      <Navigation.Item label="Products" defaultOpen>
        <Navigation.Item target="/products/new" label="New" />
      </Navigation.Item>
    );
    const { container, rerender } = render(<Navigation>{tree}</Navigation>);
    expect(container.querySelector(".eink-navigation")).not.toHaveClass(
      "eink-navigation--no-submenu-dividers",
    );

    rerender(<Navigation withSubmenuDividers={false}>{tree}</Navigation>);
    expect(container.querySelector(".eink-navigation")).toHaveClass(
      "eink-navigation--no-submenu-dividers",
    );
  });

  it("is transparent by default and gains a background with withBackground", () => {
    const { container, rerender } = render(
      <Navigation>
        <Navigation.Item target="/" label="Home" />
      </Navigation>,
    );
    expect(container.querySelector(".eink-navigation")).not.toHaveClass(
      "eink-navigation--with-background",
    );

    rerender(
      <Navigation withBackground>
        <Navigation.Item target="/" label="Home" />
      </Navigation>,
    );
    expect(container.querySelector(".eink-navigation")).toHaveClass(
      "eink-navigation--with-background",
    );
  });

  it("renders a submenu expanded with defaultOpen without moving focus", () => {
    render(
      <Navigation>
        <Navigation.Item label="Products" defaultOpen>
          <Navigation.Item target="/products/new" label="New" />
        </Navigation.Item>
      </Navigation>,
    );

    expect(screen.getByText("New")).not.toBeNull();
    expect(screen.getByText("Products").closest("button")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("New").closest("button")).not.toHaveFocus();
  });

  it("follows the controlled open prop and reports changes via onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Navigation>
        <Navigation.Item label="Products" open={false} onOpenChange={onOpenChange}>
          <Navigation.Item target="/products/new" label="New" />
        </Navigation.Item>
      </Navigation>,
    );

    fireEvent.click(screen.getByText("Products"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("New")).toBeNull();

    rerender(
      <Navigation>
        <Navigation.Item label="Products" open onOpenChange={onOpenChange}>
          <Navigation.Item target="/products/new" label="New" />
        </Navigation.Item>
      </Navigation>,
    );
    expect(screen.getByText("New")).not.toBeNull();
  });

  it("toggles a controlled submenu when the parent updates open", () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Navigation>
          <Navigation.Item label="Products" open={open} onOpenChange={setOpen}>
            <Navigation.Item target="/products/new" label="New" />
          </Navigation.Item>
        </Navigation>
      );
    }
    render(<Controlled />);

    fireEvent.click(screen.getByText("Products"));
    expect(screen.getByText("New")).not.toBeNull();
    fireEvent.click(screen.getByText("Products"));
    expect(screen.queryByText("New")).toBeNull();
  });

  it("marks the current item with aria-current and the current modifier", () => {
    render(
      <Navigation>
        <Navigation.Item target="/" label="Home" />
        <Navigation.Item target="/settings" label="Settings" current />
      </Navigation>,
    );

    const current = screen.getByText("Settings").closest("button");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("eink-navigation-item__trigger--current");
    expect(screen.getByText("Home").closest("button")).not.toHaveAttribute("aria-current");
  });

  it("keeps a vertical inline submenu open on outside click and blur", () => {
    render(
      <>
        <Navigation>
          <Navigation.Item label="Products">
            <Navigation.Item target="/products/new" label="New" />
          </Navigation.Item>
        </Navigation>
        <button type="button">Outside</button>
      </>,
    );

    fireEvent.click(screen.getByText("Products"));
    const outside = screen.getByText("Outside");
    fireEvent.mouseDown(outside);
    fireEvent.blur(screen.getByText("New").closest("button") as HTMLButtonElement, {
      relatedTarget: outside,
    });

    expect(screen.getByText("New")).not.toBeNull();
  });

  it("closes a horizontal flyout on outside click", () => {
    render(
      <>
        <Navigation orientation="horizontal">
          <Navigation.Item label="Products">
            <Navigation.Item target="/products/new" label="New" />
          </Navigation.Item>
        </Navigation>
        <button type="button">Outside</button>
      </>,
    );

    fireEvent.click(screen.getByText("Products"));
    expect(screen.getByText("New")).not.toBeNull();
    fireEvent.mouseDown(screen.getByText("Outside"));

    expect(screen.queryByText("New")).toBeNull();
  });
});
