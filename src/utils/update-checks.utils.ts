/** The part of a `ServiceWorkerRegistration` needed to look for a new version. */
export interface UpdatableRegistration {
  /** A new worker being installed, or `null`. */
  installing: ServiceWorker | null;
  /** Asks the browser to look for a new worker. */
  update: () => Promise<unknown>;
}

/**
 * Keeps an installed web app (PWA) up to date: looks for a new version right
 * away, every `intervalMs`, when the app becomes visible again and when the
 * connection returns. Skips checks while offline or while a new version is
 * being installed, and ignores failed ones.
 *
 * @param registration - The app's service worker registration.
 * @param intervalMs - Time between two checks in milliseconds.
 * @param targetWindow - Window to listen on. Defaults to `window`.
 * @returns Function that stops all checks.
 *
 * @example
 * ```ts
 * const registration = await navigator.serviceWorker.register("/sw.js");
 * const stop = scheduleUpdateChecks(registration, 60 * 60 * 1000);
 * ```
 */
export function scheduleUpdateChecks(
  registration: UpdatableRegistration,
  intervalMs: number,
  targetWindow: Window = window,
): () => void {
  const check = () => {
    if (!targetWindow.navigator.onLine || registration.installing) return;

    registration.update().catch(() => {
      // Offline or server unreachable: the installed version keeps working.
    });
  };

  const checkWhenVisible = () => {
    if (targetWindow.document.visibilityState === "visible") check();
  };

  check();

  const timer = targetWindow.setInterval(check, intervalMs);
  targetWindow.addEventListener("online", check);
  targetWindow.document.addEventListener("visibilitychange", checkWhenVisible);

  return () => {
    targetWindow.clearInterval(timer);
    targetWindow.removeEventListener("online", check);
    targetWindow.document.removeEventListener("visibilitychange", checkWhenVisible);
  };
}
