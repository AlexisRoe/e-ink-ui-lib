import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "./modal.component";
import { ModalProvider } from "./modal.provider";

describe("Modal", () => {
  it("renders nothing when used without a ModalProvider", () => {
    render(
      <Modal open title="Delete item">
        Content
      </Modal>,
    );
    expect(screen.queryByText("Delete item")).not.toBeInTheDocument();
  });

  it("renders nothing when closed", () => {
    render(
      <ModalProvider>
        <Modal open={false} title="Delete item">
          Content
        </Modal>
      </ModalProvider>,
    );
    expect(screen.queryByText("Delete item")).not.toBeInTheDocument();
  });

  it("renders the title and body content when open", () => {
    render(
      <ModalProvider>
        <Modal open title="Delete item">
          Are you sure?
        </Modal>
      </ModalProvider>,
    );
    expect(screen.getByText("Delete item")).toBeInTheDocument();
    expect(screen.getByText("Are you sure?")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("does not render Modal.Close, Modal.CloseButton, or Modal.ActionButton unless supplied as children", () => {
    render(
      <ModalProvider>
        <Modal open title="Delete item">
          Are you sure?
        </Modal>
      </ModalProvider>,
    );
    expect(screen.queryByLabelText("Close")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("calls onClosed when Modal.Close is clicked", () => {
    const onClosed = vi.fn();
    render(
      <ModalProvider>
        <Modal open title="Delete item" onClosed={onClosed}>
          <Modal.Close />
          Are you sure?
        </Modal>
      </ModalProvider>,
    );
    fireEvent.click(screen.getByLabelText("Close"));
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("calls onClosed when Modal.CloseButton is clicked", () => {
    const onClosed = vi.fn();
    render(
      <ModalProvider>
        <Modal open title="Delete item" onClosed={onClosed}>
          <Modal.CloseButton>Cancel</Modal.CloseButton>
        </Modal>
      </ModalProvider>,
    );
    fireEvent.click(screen.getByText("Cancel"));
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("calls onAccept when Modal.ActionButton is clicked", () => {
    const onAccept = vi.fn();
    render(
      <ModalProvider>
        <Modal open title="Delete item" onAccept={onAccept}>
          <Modal.ActionButton>Delete</Modal.ActionButton>
        </Modal>
      </ModalProvider>,
    );
    fireEvent.click(screen.getByText("Delete"));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it("calls onClosed when the overlay is clicked, but not when the modal itself is clicked", () => {
    const onClosed = vi.fn();
    render(
      <ModalProvider>
        <Modal open title="Delete item" onClosed={onClosed}>
          Are you sure?
        </Modal>
      </ModalProvider>,
    );
    fireEvent.click(screen.getByText("Are you sure?"));
    expect(onClosed).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("dialog").parentElement as HTMLElement);
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("is named by its title and takes the focus", () => {
    render(
      <ModalProvider>
        <Modal open title="Menu">
          Content
        </Modal>
      </ModalProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Menu" })).toHaveFocus();
  });

  it("prefers an own accessible name and keeps the focus of its content", () => {
    render(
      <ModalProvider>
        <Modal open title="Menu" aria-label="Game menu">
          {/* biome-ignore lint/a11y/noAutofocus: the case under test. */}
          <input autoFocus aria-label="Name" />
        </Modal>
      </ModalProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Game menu" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveFocus();
  });

  it("closes on Escape only when asked to and while open", () => {
    const onClosed = vi.fn();
    const modal = (props: Partial<React.ComponentProps<typeof Modal>>) => (
      <ModalProvider>
        <Modal open title="Menu" onClosed={onClosed} {...props}>
          Content
        </Modal>
      </ModalProvider>
    );
    const { rerender } = render(modal({}));
    fireEvent.keyDown(document, { key: "Escape" });
    rerender(modal({ closeOnEscape: true, open: false }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClosed).not.toHaveBeenCalled();

    rerender(modal({ closeOnEscape: true }));
    fireEvent.keyDown(document, { key: "a" });
    expect(onClosed).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("ignores clicks on the overlay when closeOnOverlayClick is false", () => {
    const onClosed = vi.fn();
    render(
      <ModalProvider>
        <Modal open title="Menu" onClosed={onClosed} closeOnOverlayClick={false}>
          Content
        </Modal>
      </ModalProvider>,
    );
    fireEvent.click(screen.getByRole("dialog").parentElement as HTMLElement);
    expect(onClosed).not.toHaveBeenCalled();
  });

  it("turns to the other side and can keep title and footer in place", () => {
    const onTurn = vi.fn();
    render(
      <ModalProvider>
        <Modal open title="Menu" flipped scrollBody onTurn={onTurn} turnLabel="Turn to Ben">
          Content
        </Modal>
      </ModalProvider>,
    );
    expect(screen.getByRole("dialog")).toHaveClass(
      "eink-modal--flipped",
      "eink-modal--scroll-body",
    );
    fireEvent.click(screen.getByRole("button", { name: "Turn to Ben" }));
    expect(onTurn).toHaveBeenCalledTimes(1);
  });
});
