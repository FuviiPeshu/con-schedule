import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { usePresence } from "./usePresence";

describe("Hooks / usePresence", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should return current value", () => {
        const { result } = renderHook(() => usePresence("Mock Value 1", 500));

        expect(result.current).toEqual({ value: "Mock Value 1", exiting: false });
    });

    it("should keep value until exit delay expires", () => {
        const { result, rerender } = renderHook(({ value }) => usePresence(value, 500), {
            initialProps: { value: "Mock Value 1" as string | null },
        });

        rerender({ value: null });

        expect(result.current).toEqual({ value: "Mock Value 1", exiting: true });

        act(() => {
            vi.advanceTimersByTime(499);
        });

        expect(result.current.exiting).toBe(true);

        act(() => {
            vi.advanceTimersByTime(1);
        });

        expect(result.current).toEqual({ value: null, exiting: false });
    });

    it("should remove value immediately with zero delay", () => {
        const { result, rerender } = renderHook(({ value }) => usePresence(value, 0), {
            initialProps: { value: "Mock Value 1" as string | null },
        });

        rerender({ value: null });

        expect(result.current).toEqual({ value: null, exiting: false });
    });

    it("should replace exiting value immediately", () => {
        const { result, rerender } = renderHook(({ value }) => usePresence(value, 500), {
            initialProps: { value: "Mock Value 1" as string | null },
        });

        rerender({ value: null });
        rerender({ value: "Mock Value 2" });

        expect(result.current).toEqual({ value: "Mock Value 2", exiting: false });

        act(() => {
            vi.advanceTimersByTime(1000);
        });

        expect(result.current.value).toBe("Mock Value 2");
    });
});
