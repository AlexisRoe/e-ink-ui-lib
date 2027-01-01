import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Returns a function with a stable identity that always calls the latest
 * `callback`. Memoised children keep their props equal across renders, which
 * avoids needless repaints on e-ink. Call it from event handlers and effects,
 * not while rendering.
 *
 * @param callback - Function to call; may change on every render.
 * @returns A function that never changes.
 *
 * @example
 * ```tsx
 * const onPick = useStableCallback((id: string) => select(id, filter));
 * ```
 */
export function useStableCallback<Args extends unknown[], Result>(
  callback: (...args: Args) => Result,
): (...args: Args) => Result {
  const latestCallback = useRef(callback);

  useLayoutEffect(() => {
    latestCallback.current = callback;
  });

  return useCallback((...args: Args) => latestCallback.current(...args), []);
}
