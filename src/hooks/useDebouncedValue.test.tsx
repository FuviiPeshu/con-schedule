import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDebouncedValue } from "./useDebouncedValue";

describe("Hooks / useDebouncedValue", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should start with the initial value", () => {
        const { result } = renderHook(() => useDebouncedValue("mockValue1", 100));

        expect(result.current).toBe("mockValue1");
    });

    it("should publish only the latest value once the delay has passed without changes", () => {
        const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 100), {
            initialProps: { value: "mockValue1" },
        });

        rerender({ value: "mockValue2" });
        act(() => vi.advanceTimersByTime(60));
        rerender({ value: "mockValue3" });
        act(() => vi.advanceTimersByTime(60));

        expect(result.current).toBe("mockValue1");

        act(() => vi.advanceTimersByTime(40));

        expect(result.current).toBe("mockValue3");
    });
});
