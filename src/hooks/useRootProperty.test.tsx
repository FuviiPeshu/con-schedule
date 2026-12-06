import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRootProperty } from "./useRootProperty";

const getProperty = () => document.documentElement.style.getPropertyValue("--mock-property");

describe("Hooks / useRootProperty", () => {
    it("should set the value and follow its changes", () => {
        const { rerender } = renderHook(({ value }) => useRootProperty("--mock-property", value), {
            initialProps: { value: "10px" },
        });

        expect(getProperty()).toBe("10px");

        rerender({ value: "20px" });

        expect(getProperty()).toBe("20px");
    });

    it("should remove the variable when component unmounts", () => {
        const { unmount } = renderHook(() => useRootProperty("--mock-property", "10px"));

        unmount();

        expect(getProperty()).toBe("");
    });
});
