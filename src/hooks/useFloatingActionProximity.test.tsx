import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FLOATING_ACTION_PROXIMITY_RATIO, FLOATING_CONTROL_OPACITY } from "../configuration";
import { useFloatingActionProximity } from "./useFloatingActionProximity";

const viewport = { width: 1000, height: 800 };
const { resting, nearby } = FLOATING_CONTROL_OPACITY;

const root = document.documentElement;
const corner = document.createElement("div");
const cornerRef = { current: corner };
const renderProximity = () => renderHook(() => useFloatingActionProximity(cornerRef));
const getOpacity = () => corner.style.getPropertyValue("--floating-action-opacity");
const hasProximity = () => getOpacity() !== "";

// jsdom has no PointerEvent but hook only reads coordinates
const movePointer = (x: number, y: number) => {
    act(() => {
        window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y }));
    });
};

describe("Hooks / useFloatingActionProximity", () => {
    beforeEach(() => {
        vi.stubGlobal("innerWidth", viewport.width);
        vi.stubGlobal("innerHeight", viewport.height);
        vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
            callback(0);
            return 1;
        });
        vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("should show nearby opacity when mouse reaches the corner", () => {
        renderProximity();

        movePointer(viewport.width, viewport.height);

        expect(hasProximity()).toBe(true);
        expect(getOpacity()).toBe(nearby.toFixed(3));
    });

    it("should grow opacity with proximity to the corner", () => {
        renderProximity();

        const zoneStart = 1 - FLOATING_ACTION_PROXIMITY_RATIO;
        const halfway = 1 - FLOATING_ACTION_PROXIMITY_RATIO / 2;
        movePointer(viewport.width * halfway, viewport.height * halfway);

        expect(Number(getOpacity())).toBeCloseTo(resting + (nearby - resting) / 2, 3);

        movePointer(viewport.width * zoneStart, viewport.height * zoneStart);

        expect(hasProximity()).toBe(false);
    });

    it("should clear proximity when mouse moves away from the corner", () => {
        renderProximity();

        movePointer(viewport.width, viewport.height);
        movePointer(0, 0);

        expect(hasProximity()).toBe(false);
        expect(getOpacity()).toBe("");
    });

    it("should clear proximity when mouse leaves the page", () => {
        renderProximity();

        movePointer(viewport.width, viewport.height);
        act(() => {
            root.dispatchEvent(new Event("pointerleave"));
        });

        expect(hasProximity()).toBe(false);
    });

    it("should remove proximity when page unmounts", () => {
        const { unmount } = renderProximity();

        movePointer(viewport.width, viewport.height);
        unmount();

        expect(hasProximity()).toBe(false);
        expect(getOpacity()).toBe("");
    });
});
