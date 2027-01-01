import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScreenRefresh } from "./screen-refresh.component";

describe("ScreenRefresh", () => {
  it("renders nothing without a frame", () => {
    const { container } = render(<ScreenRefresh frame={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("covers the screen in the frame's colour, hidden from assistive technology", () => {
    const { container, rerender } = render(<ScreenRefresh frame="black" className="custom" />);
    expect(container.firstChild).toHaveClass("eink-screen-refresh--black", "custom");
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");

    rerender(<ScreenRefresh frame="white" />);
    expect(container.firstChild).toHaveClass("eink-screen-refresh--white");
  });
});
