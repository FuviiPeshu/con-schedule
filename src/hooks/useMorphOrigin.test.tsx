import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readMorphOrigin, useTrackMorphOrigin } from "./useMorphOrigin";

const addOrigin = (marked = true) => {
    const element = document.createElement("button");

    if (marked) {
        element.setAttribute("data-morph-origin", "");
    }

    document.body.append(element);

    return element;
};

describe("Hooks / useMorphOrigin", () => {
    afterEach(() => {
        document.body.replaceChildren();
        vi.restoreAllMocks();
    });

    it("should remember marked click origin", () => {
        const { unmount } = renderHook(() => useTrackMorphOrigin());
        const origin = addOrigin();
        const child = document.createElement("span");

        origin.append(child);
        child.click();

        expect(readMorphOrigin()).toBe(origin);

        unmount();
    });

    it("should clear origin on unmarked click", () => {
        const { unmount } = renderHook(() => useTrackMorphOrigin());
        const origin = addOrigin();
        const other = addOrigin(false);

        origin.click();
        other.click();

        expect(readMorphOrigin()).toBeNull();

        unmount();
    });

    it("should ignore modified clicks", () => {
        const { unmount } = renderHook(() => useTrackMorphOrigin());
        const origin = addOrigin();

        origin.dispatchEvent(new MouseEvent("click", { bubbles: true, ctrlKey: true }));

        expect(readMorphOrigin()).toBeNull();

        unmount();
    });

    it("should reject expired origin", () => {
        const { unmount } = renderHook(() => useTrackMorphOrigin());
        const origin = addOrigin();
        const now = vi.spyOn(performance, "now").mockReturnValue(1000);

        origin.click();
        now.mockReturnValue(1000 + 5000);

        expect(readMorphOrigin()).toBeNull();

        unmount();
    });

    it("should reject removed origin", () => {
        const { unmount } = renderHook(() => useTrackMorphOrigin());
        const origin = addOrigin();

        origin.click();
        origin.remove();

        expect(readMorphOrigin()).toBeNull();

        unmount();
    });

    it("should stop tracking after unmount", () => {
        renderHook(() => useTrackMorphOrigin()).unmount();
        const origin = addOrigin();

        origin.click();

        expect(readMorphOrigin()).toBeNull();
    });
});
