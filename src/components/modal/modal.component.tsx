import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEvent,
  ReactElement,
  ReactNode,
} from "react";
import { Children, cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/cx.utils";
import { Button } from "../button/button.component";
import { useModalContainer } from "./modal.provider";

import "./modal.component.css";

/** Sizes accepted by {@link Modal}. Defaults to `"md"`. */
export type ModalSize = "sm" | "md" | "xl";

/** Overlay backgrounds accepted by {@link Modal}. Defaults to `"semi-transparent"`. */
export type ModalOverlay = "white" | "black" | "transparent" | "semi-transparent";

/** Props accepted by {@link Modal}. */
export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Whether the modal is open. When `false`, nothing is rendered internally, so no state is kept stale between openings. */
  open: boolean;
  /** Title shown at the top of the modal, next to {@link Modal.Close} if present. */
  title: ReactNode;
  /** Size of the modal. Defaults to `"md"`. */
  size?: ModalSize;
  /** Background of the overlay behind the modal. Defaults to `"semi-transparent"` (semi-transparent white). */
  overlay?: ModalOverlay;
  /** Called when the modal is dismissed: overlay click, {@link Modal.Close}, or {@link Modal.CloseButton}. */
  onClosed?: () => void;
  /** Called when {@link Modal.ActionButton} is clicked. */
  onAccept?: () => void;
  /** Whether the Escape key calls `onClosed`. Defaults to `false`. */
  closeOnEscape?: boolean;
  /** Whether a click on the overlay calls `onClosed`. Defaults to `true`. */
  closeOnOverlayClick?: boolean;
  /**
   * Keeps title and footer in place and scrolls only the body when the content is too high.
   * Defaults to `false`, where the whole modal scrolls.
   */
  scrollBody?: boolean;
  /**
   * Turns the modal upside down, for two people sitting face to face at one tablet.
   * Defaults to `false`.
   */
  flipped?: boolean;
  /** Shows a button next to the title that calls this, to turn the modal to the other person. */
  onTurn?: () => void;
  /** Accessible label of the turn button. Defaults to `"Turn to the other side"`. */
  turnLabel?: string;
}

/** Props accepted by {@link Modal.Close}. */
export interface ModalCloseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Accessible label. Defaults to `"Close"`. */
  "aria-label"?: string;
}

/** Props accepted by {@link Modal.CloseButton} and {@link Modal.ActionButton}. */
export interface ModalFooterButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Label of the button. */
  children: ReactNode;
}

/**
 * Naked "X" icon button rendered on the same line as the title, on the
 * right. Optional — only rendered when present among {@link Modal}'s
 * children, regardless of where in the children it appears.
 */
function ModalClose({ className, "aria-label": ariaLabel = "Close", ...rest }: ModalCloseProps) {
  return (
    <Button.IconNaked
      icon="close"
      aria-label={ariaLabel}
      className={cx("eink-modal__close", [className ?? "", !!className])}
      {...rest}
    />
  );
}

/**
 * Outlined button rendered in the modal footer, on the right. Its label is
 * its `children`. Clicking it calls {@link ModalProps.onClosed}.
 */
function ModalCloseButton({ className, children, ...rest }: ModalFooterButtonProps) {
  return (
    <Button.Outlined
      className={cx("eink-modal__close-button", [className ?? "", !!className])}
      {...rest}
    >
      {children}
    </Button.Outlined>
  );
}

/**
 * Filled (main) button rendered in the modal footer, on the right, after
 * {@link Modal.CloseButton}. Its label is its `children`. Clicking it calls
 * {@link ModalProps.onAccept}.
 */
function ModalActionButton({ className, children, ...rest }: ModalFooterButtonProps) {
  return (
    <Button className={cx("eink-modal__action-button", [className ?? "", !!className])} {...rest}>
      {children}
    </Button>
  );
}

function findChild(
  children: ReactNode[],
  type: unknown,
): ReactElement<{ onClick?: (event: MouseEvent<HTMLButtonElement>) => void }> | undefined {
  return children.find(
    (child): child is ReactElement<{ onClick?: (event: MouseEvent<HTMLButtonElement>) => void }> =>
      isValidElement(child) && child.type === type,
  );
}

function withClick(
  element: ReactElement<{ onClick?: (event: MouseEvent<HTMLButtonElement>) => void }> | undefined,
  handler: () => void,
) {
  if (!element) {
    return null;
  }
  const existingOnClick = element.props.onClick;
  return cloneElement(element, {
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      existingOnClick?.(event);
      handler();
    },
  });
}

/**
 * Centered dialog rendered into the container created by
 * {@link ModalProvider}, so it renders on top of everything else on the
 * page. Renders nothing when used without an ancestor `ModalProvider`, and
 * renders nothing internally while `open` is `false`, so no state is kept
 * stale between openings.
 *
 * Laid out with CSS grid, so `title`, `body` content, and the optional
 * {@link Modal.Close}, {@link Modal.CloseButton}, and
 * {@link Modal.ActionButton} always render in their fixed slots no matter
 * where they appear among `children`.
 *
 * The dialog is named by its title and takes the focus when it opens, unless
 * something inside it already has it.
 *
 * For two people sitting face to face, `flipped` turns the modal upside down
 * and `onTurn` adds a button that hands it to the other person.
 *
 * @example
 * ```tsx
 * <Modal
 *   open={isOpen}
 *   title="Delete item"
 *   onClosed={() => setOpen(false)}
 *   onAccept={() => deleteItem()}
 * >
 *   <Modal.Close />
 *   <p>This can't be undone.</p>
 *   <Modal.CloseButton>Cancel</Modal.CloseButton>
 *   <Modal.ActionButton>Delete</Modal.ActionButton>
 * </Modal>
 * ```
 *
 * @example
 * ```tsx
 * <Modal open title="Menu" flipped={flipped} onTurn={() => setFlipped(!flipped)}>
 *   …
 * </Modal>
 * ```
 */
export function Modal({
  className,
  title,
  size = "md",
  overlay = "semi-transparent",
  open,
  onClosed,
  onAccept,
  closeOnEscape = false,
  closeOnOverlayClick = true,
  scrollBody = false,
  flipped = false,
  onTurn,
  turnLabel = "Turn to the other side",
  children,
  ...rest
}: ModalProps) {
  const container = useModalContainer();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isShown = open && container !== null;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isShown && dialog && !dialog.contains(document.activeElement)) dialog.focus();
  }, [isShown]);

  useEffect(() => {
    if (!isShown || !closeOnEscape) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClosed?.();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isShown, closeOnEscape, onClosed]);

  if (!isShown) {
    return null;
  }

  const childArray = Children.toArray(children);
  const close = withClick(findChild(childArray, ModalClose), () => onClosed?.());
  const closeButton = withClick(findChild(childArray, ModalCloseButton), () => onClosed?.());
  const actionButton = withClick(findChild(childArray, ModalActionButton), () => onAccept?.());
  const body = childArray.filter(
    (child) =>
      !(
        isValidElement(child) &&
        (child.type === ModalClose ||
          child.type === ModalCloseButton ||
          child.type === ModalActionButton)
      ),
  );

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (closeOnOverlayClick && event.target === event.currentTarget) {
      onClosed?.();
    }
  };

  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions: dismiss-on-click-outside area behind the dialog, not itself a keyboard-interactive control.
    // biome-ignore lint/a11y/useKeyWithClickEvents: same as above; the dialog inside provides the interactive content.
    <div
      className={`eink-modal-overlay eink-modal-overlay--${overlay}`}
      onClick={handleOverlayClick}
    >
      <div
        ref={dialogRef}
        className={cx(
          `eink-modal eink-modal--${size}`,
          ["eink-modal--scroll-body", scrollBody],
          ["eink-modal--flipped", flipped],
          [className ?? "", !!className],
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={rest["aria-label"] === undefined ? titleId : undefined}
        tabIndex={-1}
        {...rest}
      >
        <div id={titleId} className="eink-modal__title">
          {title}
        </div>
        {(onTurn || close) && (
          <div className="eink-modal__controls">
            {onTurn && (
              <Button.IconNaked
                icon="refresh"
                aria-label={turnLabel}
                className="eink-modal__turn"
                onClick={onTurn}
              />
            )}
            {close}
          </div>
        )}
        <div className="eink-modal__body">{body}</div>
        {(closeButton || actionButton) && (
          <div className="eink-modal__footer">
            {closeButton}
            {actionButton}
          </div>
        )}
      </div>
    </div>,
    container,
  );
}

Modal.Close = ModalClose;
Modal.CloseButton = ModalCloseButton;
Modal.ActionButton = ModalActionButton;
