import type { HTMLAttributes } from "react";
import type { ScreenRefreshFrame } from "../../hooks/use-screen-refresh/use-screen-refresh.hook";
import { cx } from "../../utils/cx.utils";

import "./screen-refresh.component.css";

/** Props accepted by {@link ScreenRefresh}. */
export interface ScreenRefreshProps extends HTMLAttributes<HTMLDivElement> {
  /** Frame to show, from `useScreenRefresh`. `null` renders nothing. */
  frame: ScreenRefreshFrame;
}

/**
 * Covers the whole screen in black or white to clear ghost images from an
 * e-ink display. Driven by `useScreenRefresh`.
 *
 * The browser only covers the screen if no ancestor has a `transform` or
 * `filter`, so render it at the top of the app.
 *
 * @example
 * ```tsx
 * const { frame, refresh } = useScreenRefresh();
 *
 * <Button onClick={refresh}>Refresh screen</Button>
 * <ScreenRefresh frame={frame} />
 * ```
 */
export function ScreenRefresh({ frame, className, ...rest }: ScreenRefreshProps) {
  if (frame === null) return null;

  return (
    <div
      className={cx(`eink-screen-refresh eink-screen-refresh--${frame}`, [
        className ?? "",
        !!className,
      ])}
      aria-hidden="true"
      {...rest}
    />
  );
}
