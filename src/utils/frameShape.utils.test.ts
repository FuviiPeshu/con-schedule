import { describe, expect, it } from "vitest";

import {
    getBracketCornerClip,
    getFrameShape,
    getGrownCornerClip,
    getTabClip,
} from "./frameShape.utils";

describe("Utils / Frame Shape", () => {
    it("should keep plain rectangle with a border and without notch", () => {
        expect(getFrameShape({ notch: null, border: 2 })).toEqual({
            backgroundClipPath: "none",
            borderClipPath:
                "polygon(evenodd, 0px 0px, 100% 0px, 100% 100%, 0px 100%, 0px 0px, 2px 2px, calc(100% - 2px) 2px, calc(100% - 2px) calc(100% - 2px), 2px calc(100% - 2px), 2px 2px)",
        });
    });

    it("should step the outline down beside the tab", () => {
        const { backgroundClipPath } = getFrameShape({
            notch: { width: 200, depth: 12, slantOffset: 5 },
            border: 2,
        });

        expect(backgroundClipPath).toBe(
            "polygon(0px 0px, 200px 0px, 205px 12px, 100% 12px, 100% 100%, 0px 100%)"
        );
    });

    it("should lay border inside outline along the tab, its slant and the step", () => {
        const { borderClipPath } = getFrameShape({
            notch: { width: 200, depth: 12, slantOffset: 5 },
            border: 2,
        });

        expect(borderClipPath).toBe(
            "polygon(evenodd, 0px 0px, 200px 0px, 205px 12px, 100% 12px, 100% 100%, 0px 100%, 0px 0px, 2px 2px, 198.67px 2px, 203.67px 14px, calc(100% - 2px) 14px, calc(100% - 2px) calc(100% - 2px), 2px calc(100% - 2px), 2px 2px)"
        );
    });

    it("should keep tab inside its outline (and slanted side parallel to it)", () => {
        expect(getTabClip({ bevel: 28, height: 64, inset: 2 })).toBe(
            "polygon(2px 2px, calc(100% - 29.31px) 2px, calc(100% - 2.18px) 100%, 2px 100%)"
        );
        expect(getTabClip({ bevel: 28, height: 64, inset: 4, bottomInset: 2 })).toBe(
            "polygon(4px 4px, calc(100% - 30.62px) 4px, calc(100% - 5.24px) calc(100% - 2px), 4px calc(100% - 2px))"
        );
    });

    it("should create border (from grown brackets) at each corner", () => {
        expect(getGrownCornerClip("tl")).toBe(
            "inset(0px calc(100% - (50% + 1px)) calc(100% - (50% + 1px)) 0px)"
        );
        expect(getGrownCornerClip("tr")).toBe(
            "inset(0px 0px calc(100% - (50% + 1px)) calc(100% - (50% + 1px)))"
        );
        expect(getGrownCornerClip("bl")).toBe(
            "inset(calc(100% - (50% + 1px)) calc(100% - (50% + 1px)) 0px 0px)"
        );
        expect(getGrownCornerClip("br")).toBe(
            "inset(calc(100% - (50% + 1px)) 0px 0px calc(100% - (50% + 1px)))"
        );
    });

    it("should create brackets at each corner (extending top-right one by the notch depth)", () => {
        expect(getBracketCornerClip("tl", 16, 12)).toBe(
            "inset(0px calc(100% - 16px) calc(100% - 16px) 0px)"
        );
        expect(getBracketCornerClip("tr", 16, 12)).toBe(
            "inset(0px 0px calc(100% - 28px) calc(100% - 16px))"
        );
        expect(getBracketCornerClip("bl", 16, 12)).toBe(
            "inset(calc(100% - 16px) calc(100% - 16px) 0px 0px)"
        );
        expect(getBracketCornerClip("br", 16, 12)).toBe(
            "inset(calc(100% - 16px) 0px 0px calc(100% - 16px))"
        );
    });
});
