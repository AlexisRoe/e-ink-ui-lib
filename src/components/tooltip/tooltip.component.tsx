import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { useId, useRef } from "react";
import { cx } from "../../utils/cx.utils";
import { Button } from "../button/button.component";

import "./tooltip.component.css";

/** Preferred side a {@link Tooltip} opens on. Defaults to `"top"`. */
export type TooltipPosition = "top" | "bottom" | "left" | "right";

/** Underline style of the {@link Tooltip} trigger. Defaults to `"wavy"`. */
export type TooltipUnderline = "wavy" | "solid";

/** Props accepted by {@link Tooltip}. */
export interface TooltipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  /** Inline trigger content, e.g. the abbreviation being explained. */
  children: ReactNode;
  /** Content of the tooltip panel. */
  body: ReactNode;
  /** Optional bold heading of the panel. */
  title?: ReactNode;
  /** Optional secondary line below the title. */
  subtitle?: ReactNode;
  /** When true, shows an "X" button in the panel header. Defaults to false. */
  closeButton?: boolean;
  /** Accessible label of the "X" button. Defaults to `"Close"`. */
  closeLabel?: string;
  /**
   * Preferred side of the trigger the panel opens on. If there is not enough
   * room before the viewport edge, it flips to the opposite side (CSS anchor
   * positioning). Defaults to `"top"`.
   */
  position?: TooltipPosition;
  /** Underline of the trigger text. Defaults to `"wavy"`. */
  underline?: TooltipUnderline;
}

/**
 * Inline text that opens a small panel when tapped or clicked. Built on the
 * native Popover API and CSS anchor positioning: tapping outside closes it,
 * tapping the trigger again or the panel itself closes it, and the panel
 * flips to the opposite side when it would overflow the viewport — no
 * JavaScript positioning. Browsers without anchor positioning show the
 * panel as a sheet at the bottom of the viewport.
 *
 * @example
 * ```tsx
 * <p>
 *   Die <Tooltip title="ISB" subtitle="Informationssicherheitsbeauftragte" body="Steuert den Sicherheitsprozess.">ISB</Tooltip> berichtet an die Leitung.
 * </p>
 * ```
 */
export function Tooltip({
  children,
  body,
  title,
  subtitle,
  closeButton = false,
  closeLabel = "Close",
  position = "top",
  underline = "wavy",
  className,
  style,
  ...rest
}: TooltipProps) {
  const id = `eink-tooltip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const anchor = `--${id}`;
  const panelRef = useRef<HTMLSpanElement>(null);
  const hasHeader = title !== undefined || subtitle !== undefined || closeButton;

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className={cx(
          "eink-tooltip__trigger",
          [`eink-tooltip__trigger--${underline}`, true],
          [className ?? "", !!className],
        )}
        style={{ ...style, anchorName: anchor } as CSSProperties}
        {...rest}
      >
        {children}
      </button>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: tap-to-close is a pointer convenience; keyboard users close via Escape (native popover), the trigger or the X. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the Popover API already closes on Escape. */}
      <span
        ref={panelRef}
        id={id}
        popover="auto"
        className={cx("eink-tooltip", [`eink-tooltip--${position}`, true])}
        style={{ positionAnchor: anchor } as CSSProperties}
        onClick={() => panelRef.current?.hidePopover?.()}
      >
        {hasHeader && (
          <span className="eink-tooltip__header">
            <span className="eink-tooltip__heading">
              {title !== undefined && <span className="eink-tooltip__title">{title}</span>}
              {subtitle !== undefined && <span className="eink-tooltip__subtitle">{subtitle}</span>}
            </span>
            {closeButton && (
              <Button.IconNaked
                icon="close"
                size="sm"
                aria-label={closeLabel}
                className="eink-tooltip__close"
                popoverTarget={id}
                popoverTargetAction="hide"
              />
            )}
          </span>
        )}
        <span className="eink-tooltip__body">{body}</span>
      </span>
    </>
  );
}
