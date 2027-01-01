import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_REFRESH_FRAME_MS, useScreenRefresh } from "./use-screen-refresh.hook";

const wait = (ms = DEFAULT_REFRESH_FRAME_MS) => act(() => void vi.advanceTimersByTime(ms));

describe("useScreenRefresh", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("shows black, then white, then nothing", () => {
    const { result } = renderHook(() => useScreenRefresh());
    expect(result.current.frame).toBeNull();

    act(() => result.current.refresh());
    expect(result.current.frame).toBe("black");
    wait();
    expect(result.current.frame).toBe("white");
    wait();
    expect(result.current.frame).toBeNull();
  });

  it("uses a custom frame time", () => {
    const { result } = renderHook(() => useScreenRefresh({ frameMs: 1000 }));
    act(() => result.current.refresh());
    wait(999);
    expect(result.current.frame).toBe("black");
    wait(1);
    expect(result.current.frame).toBe("white");
  });

  it("refreshes every few steps, but not on mount or when the step falls", () => {
    const { result, rerender } = renderHook(({ step }) => useScreenRefresh({ step, every: 5 }), {
      initialProps: { step: 10 },
    });

    for (const step of [5, 6, 9]) {
      rerender({ step });
      expect(result.current.frame).toBeNull();
    }

    rerender({ step: 10 });
    expect(result.current.frame).toBe("black");
  });

  it("does not refresh by itself when every is 0", () => {
    const { result, rerender } = renderHook(({ step }) => useScreenRefresh({ step }), {
      initialProps: { step: 4 },
    });
    rerender({ step: 5 });
    expect(result.current.frame).toBeNull();
  });
});
