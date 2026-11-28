import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Tooltip } from "./tooltip.component";

describe("Tooltip", () => {
  let hidePopover: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    hidePopover = vi.fn();
    // jsdom does not implement the Popover API.
    HTMLElement.prototype.hidePopover = hidePopover as unknown as () => void;
  });

  afterEach(() => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
  });

  const panelOf = (trigger: HTMLElement) => {
    const id = trigger.getAttribute("popovertarget");
    const panel = id ? document.getElementById(id) : null;
    if (!panel) throw new Error("panel not found");
    return panel;
  };

  it("renders a button trigger wired to an auto popover panel", () => {
    render(<Tooltip body="Details">ISB</Tooltip>);
    const trigger = screen.getByRole("button", { name: "ISB" });
    expect(trigger).toHaveAttribute("type", "button");
    const panel = panelOf(trigger);
    expect(panel).toHaveAttribute("popover", "auto");
    expect(panel).toHaveTextContent("Details");
  });

  it("uses unique ids per instance", () => {
    render(
      <>
        <Tooltip body="a">A</Tooltip>
        <Tooltip body="b">B</Tooltip>
      </>,
    );
    const a = screen.getByRole("button", { name: "A" }).getAttribute("popovertarget");
    const b = screen.getByRole("button", { name: "B" }).getAttribute("popovertarget");
    expect(a).not.toBe(b);
  });

  it("renders title, subtitle and close button only when given", () => {
    const { rerender } = render(<Tooltip body="Body">X</Tooltip>);
    const panel = panelOf(screen.getByRole("button", { name: "X" }));
    expect(panel.querySelector(".eink-tooltip__header")).toBeNull();

    rerender(
      <Tooltip body="Body" title="Title" subtitle="Sub" closeButton closeLabel="Schließen">
        X
      </Tooltip>,
    );
    expect(panel).toHaveTextContent("Title");
    expect(panel).toHaveTextContent("Sub");
    const close = screen.getByRole("button", { name: "Schließen", hidden: true });
    expect(close).toHaveAttribute("popovertargetaction", "hide");
    expect(close).toHaveAttribute("popovertarget", panel.id);
  });

  it("defaults to the top position and a wavy underline", () => {
    render(<Tooltip body="b">T</Tooltip>);
    const trigger = screen.getByRole("button", { name: "T" });
    expect(trigger).toHaveClass("eink-tooltip__trigger--wavy");
    expect(panelOf(trigger)).toHaveClass("eink-tooltip--top");
  });

  it.each(["bottom", "left", "right"] as const)("applies the %s position", (position) => {
    render(
      <Tooltip body="b" position={position} underline="solid">
        T
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "T" });
    expect(trigger).toHaveClass("eink-tooltip__trigger--solid");
    expect(panelOf(trigger)).toHaveClass(`eink-tooltip--${position}`);
  });

  it("closes when the panel is clicked", () => {
    render(<Tooltip body="Body text">T</Tooltip>);
    fireEvent.click(screen.getByText("Body text"));
    expect(hidePopover).toHaveBeenCalledTimes(1);
  });

  it("passes className and native props to the trigger", () => {
    render(
      <Tooltip body="b" className="custom" data-testid="trigger">
        T
      </Tooltip>,
    );
    expect(screen.getByTestId("trigger")).toHaveClass("eink-tooltip__trigger", "custom");
  });
});
