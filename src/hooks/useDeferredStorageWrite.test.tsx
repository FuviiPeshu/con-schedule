import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDeferredStorageWrite } from "./useDeferredStorageWrite";

const mockDelayMs = 200;

describe("Hooks / useDeferredStorageWrite", () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("should write only the latest value once updates pause", () => {
        const setItem = vi.spyOn(Storage.prototype, "setItem");
        const { result } = renderHook(() => useDeferredStorageWrite<number>("scroll", mockDelayMs));

        // Each update comes before the previous one's delay is over
        result.current(10);
        vi.advanceTimersByTime(mockDelayMs - 1);
        result.current(20);
        vi.advanceTimersByTime(mockDelayMs - 1);
        result.current(30);

        expect(setItem).not.toHaveBeenCalled();

        vi.advanceTimersByTime(mockDelayMs);

        expect(setItem).toHaveBeenCalledTimes(1);
        expect(window.localStorage.getItem("scroll")).toBe("30");
    });

    it("should save a pending value when unmounted", () => {
        const { result, unmount } = renderHook(() =>
            useDeferredStorageWrite<number>("scroll", mockDelayMs)
        );

        result.current(10);
        unmount();

        expect(window.localStorage.getItem("scroll")).toBe("10");
    });

    it("should not write on unmount when nothing is pending", () => {
        const setItem = vi.spyOn(Storage.prototype, "setItem");
        const { unmount } = renderHook(() =>
            useDeferredStorageWrite<number>("scroll", mockDelayMs)
        );

        unmount();

        expect(setItem).not.toHaveBeenCalled();
    });
});
