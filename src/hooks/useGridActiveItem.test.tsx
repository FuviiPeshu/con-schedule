import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGridActiveItem } from "./useGridActiveItem";

describe("Hooks / useGridActiveItem", () => {
    it("should start with no active item", () => {
        const { result } = renderHook(() => useGridActiveItem("day:rooms"));

        expect(result.current.activeId).toBeNull();
        expect(result.current.getItemProps("event-1").active).toBe(false);
    });

    it("should activate on hover and release only its own hover", () => {
        const { result } = renderHook(() => useGridActiveItem("day:rooms"));

        act(() => result.current.getItemProps("event-1").onHoverChange(true));
        expect(result.current.getItemProps("event-1").active).toBe(true);

        act(() => result.current.getItemProps("event-2").onHoverChange(false));
        expect(result.current.activeId).toBe("event-1");

        act(() => result.current.getItemProps("event-1").onHoverChange(false));
        expect(result.current.activeId).toBeNull();
    });

    it("should prefer hover over focus and fall back to focus after hover ends", () => {
        const { result } = renderHook(() => useGridActiveItem("day:rooms"));

        act(() => result.current.getItemProps("event-1").onFocusChange(true));
        act(() => result.current.getItemProps("event-2").onHoverChange(true));
        expect(result.current.activeId).toBe("event-2");

        act(() => result.current.getItemProps("event-2").onHoverChange(false));
        expect(result.current.activeId).toBe("event-1");
    });

    it("should clear both states when the reset key changes", () => {
        const { result, rerender } = renderHook(({ resetKey }) => useGridActiveItem(resetKey), {
            initialProps: { resetKey: "day:rooms" },
        });

        act(() => result.current.getItemProps("event-1").onHoverChange(true));
        act(() => result.current.getItemProps("event-2").onFocusChange(true));
        rerender({ resetKey: "day:times" });

        expect(result.current.activeId).toBeNull();
    });
});
