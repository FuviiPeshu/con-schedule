import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DURATION } from "../styles/stylePrimitives";
import * as domUtils from "../utils/dom.utils";
import { useGridRoomCollapse } from "./useGridRoomCollapse";

let frames: Map<number, FrameRequestCallback>;
let nextFrameId: number;

const renderCollapse = (hidden: string[] = []) =>
    renderHook(({ hidden }) => useGridRoomCollapse(new Set(hidden)), {
        initialProps: { hidden },
    });

const runNextFrame = () => {
    const callbacks = [...frames.values()];
    frames.clear();

    act(() => callbacks.forEach((callback) => callback(0)));
};

describe("Hooks / useGridRoomCollapse", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        frames = new Map();
        nextFrameId = 1;
        vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
            const id = nextFrameId++;
            frames.set(id, callback);
            return id;
        });
        vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
            frames.delete(id);
        });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("should not move rooms hidden from the start", () => {
        const { result } = renderCollapse(["Mock Room 1"]);

        expect(result.current.changingRooms.size).toBe(0);
    });

    it("should collapse hidden room after starting frame", () => {
        const { result, rerender } = renderCollapse();

        rerender({ hidden: ["Mock Room 1"] });

        expect([...result.current.changingRooms]).toEqual(["Mock Room 1"]);
        expect(result.current.collapsedRooms.size).toBe(0);

        runNextFrame();

        expect(result.current.collapsedRooms.size).toBe(0);

        runNextFrame();

        expect([...result.current.collapsedRooms]).toEqual(["Mock Room 1"]);

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(result.current.changingRooms.size).toBe(0);
    });

    it("should expand shown room starting from collapsed one", () => {
        const { result, rerender } = renderCollapse(["Mock Room 1"]);

        rerender({ hidden: [] });

        expect([...result.current.collapsedRooms]).toEqual(["Mock Room 1"]);
        expect([...result.current.changingRooms]).toEqual(["Mock Room 1"]);

        runNextFrame();

        expect([...result.current.collapsedRooms]).toEqual(["Mock Room 1"]);

        runNextFrame();

        expect(result.current.collapsedRooms.size).toBe(0);

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(result.current.changingRooms.size).toBe(0);
    });

    it("should restart transition of room that is shown again in the middle of animation", () => {
        const { result, rerender } = renderCollapse();

        rerender({ hidden: ["Mock Room 1"] });
        runNextFrame();
        runNextFrame();
        act(() => vi.advanceTimersByTime(DURATION.slow - 1));
        rerender({ hidden: [] });
        runNextFrame();
        runNextFrame();
        act(() => vi.advanceTimersByTime(DURATION.slow - 1));

        expect([...result.current.changingRooms]).toEqual(["Mock Room 1"]);
        expect(result.current.collapsedRooms.size).toBe(0);
    });

    it("should cancel room change reversed before starting frame", () => {
        const { result, rerender } = renderCollapse();

        rerender({ hidden: ["Mock Room 1"] });
        rerender({ hidden: [] });

        expect(result.current.changingRooms.size).toBe(0);
        expect(result.current.collapsedRooms.size).toBe(0);
        expect(frames.size).toBe(0);
    });

    it("should keep pending rooms when another room changes", () => {
        const { result, rerender } = renderCollapse();

        rerender({ hidden: ["Mock Room 1"] });
        rerender({ hidden: ["Mock Room 1", "Mock Room 2"] });

        expect([...result.current.changingRooms]).toEqual(["Mock Room 1", "Mock Room 2"]);
        expect(result.current.collapsedRooms.size).toBe(0);

        runNextFrame();
        runNextFrame();

        expect([...result.current.collapsedRooms]).toEqual(["Mock Room 1", "Mock Room 2"]);

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(result.current.changingRooms.size).toBe(0);
    });

    it("should not animate for reduced motion", () => {
        vi.spyOn(domUtils, "prefersReducedMotion").mockReturnValue(true);
        const { result, rerender } = renderCollapse();

        rerender({ hidden: ["Mock Room 1"] });

        expect(result.current.changingRooms.size).toBe(0);
        expect(result.current.collapsedRooms.size).toBe(0);
        expect(frames.size).toBe(0);
    });
});
