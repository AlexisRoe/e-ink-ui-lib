import { useCallback, useEffect, useRef, useState } from "react";
import { useInterval } from "../use-interval/use-interval.hook";

/** Colour that covers the screen during a refresh, or `null` while there is none. */
export type ScreenRefreshFrame = "black" | "white" | null;

/** How long the screen stays black, then white, in milliseconds. */
export const DEFAULT_REFRESH_FRAME_MS = 250;

/** Options of {@link useScreenRefresh}. */
export interface UseScreenRefreshOptions {
  /** Counter of what has happened so far, e.g. turns played or pages read. Needed for `every`. */
  step?: number;
  /** Refreshes by itself each time `step` rises to a multiple of this number. `0` (default) turns it off. */
  every?: number;
  /** How long the screen stays black, then white, in milliseconds. Defaults to 250. */
  frameMs?: number;
}

/** State and trigger of a screen refresh, as returned by {@link useScreenRefresh}. */
export interface ScreenRefreshState {
  /** Current frame; pass it to `ScreenRefresh`. */
  frame: ScreenRefreshFrame;
  /** Starts a refresh. */
  refresh: () => void;
}

/**
 * Clears ghost images from an e-ink display by showing a black, then a white
 * screen: on request and, optionally, every few steps. Render the returned
 * `frame` with `ScreenRefresh`. Does not refresh on mount or when `step`
 * falls, e.g. after an undo.
 *
 * @example
 * ```tsx
 * const { frame, refresh } = useScreenRefresh({ step: page, every: 10 });
 *
 * return (
 *   <>
 *     <Button onClick={refresh}>Refresh screen</Button>
 *     <ScreenRefresh frame={frame} />
 *   </>
 * );
 * ```
 */
export function useScreenRefresh({
  step = 0,
  every = 0,
  frameMs = DEFAULT_REFRESH_FRAME_MS,
}: UseScreenRefreshOptions = {}): ScreenRefreshState {
  const [frame, setFrame] = useState<ScreenRefreshFrame>(null);
  const previousStep = useRef(step);
  const refresh = useCallback(() => setFrame("black"), []);

  useEffect(() => {
    const hasAdvanced = step > previousStep.current;
    previousStep.current = step;

    if (hasAdvanced && every > 0 && step % every === 0) refresh();
  }, [step, every, refresh]);

  useInterval(() => setFrame(frame === "black" ? "white" : null), frame === null ? null : frameMs);

  return { frame, refresh };
}
