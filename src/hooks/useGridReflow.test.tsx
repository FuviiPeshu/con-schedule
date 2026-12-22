import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GridOrientation } from "../schedule.types";
import { DURATION } from "../styles/stylePrimitives";
import { useGridReflow } from "./useGridReflow";

type Frame = ReturnType<Parameters<typeof useGridReflow>[0]["getFrame"]>;
type Frames = Record<GridOrientation, Frame>;

interface ReflowProps {
    orientation: GridOrientation;
}

const mockFrames: Frames = {
    [GridOrientation.Rooms]: {
        laneLeft: 80,
        items: [
            { layout: { top: 10, left: 20, width: 200, height: 100 } },
            { layout: { top: 150, left: 20, width: 200, height: 60 } },
        ],
    },
    [GridOrientation.Times]: {
        laneLeft: 176,
        items: [
            { layout: { top: 0, left: 120, width: 100, height: 60 } },
            { layout: { top: 130, left: 40, width: 200, height: 100 } },
        ],
    },
};

describe("Hooks / useGridReflow", () => {
    const cancel = vi.fn();
    const animate = vi.fn<(keyframes: Keyframe[], options: KeyframeAnimationOptions) => object>(
        () => ({ cancel })
    );

    const setup = (frames: Frames = mockFrames) => {
        const container = document.createElement("div");
        const items = frames[GridOrientation.Rooms].items.map(() => document.createElement("a"));

        container.append(...items);
        document.body.append(container);

        const initialProps: ReflowProps = { orientation: GridOrientation.Rooms };
        const hook = renderHook(
            ({ orientation }) =>
                useGridReflow({
                    containerRef: { current: container },
                    orientation,
                    getFrame: (frameOrientation) => frames[frameOrientation],
                }),
            { initialProps }
        );

        return {
            items,
            ...hook,
            switchTo: (orientation: GridOrientation) => hook.rerender({ orientation }),
        };
    };

    const callsOf = (element: Element | null) =>
        animate.mock.calls.filter((_call, index) => animate.mock.contexts[index] === element);

    beforeEach(() => {
        vi.useFakeTimers();
        animate.mockClear();
        cancel.mockClear();
        Object.defineProperty(Element.prototype, "animate", {
            configurable: true,
            writable: true,
            value: animate,
        });
    });

    afterEach(() => {
        Reflect.deleteProperty(Element.prototype, "animate");
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("should not animate on first render", () => {
        const { result } = setup();

        expect(result.current).toBeNull();
        expect(animate).not.toHaveBeenCalled();
    });

    it("should morph items from their old box into new one", () => {
        const { items, switchTo } = setup();

        switchTo(GridOrientation.Times);

        const [keyframes, options] = callsOf(items[0])[0];

        expect(keyframes).toEqual([
            { left: "-76px", top: "10px", width: "200px", height: "100px" },
            { left: "120px", top: "0px", width: "100px", height: "60px" },
        ]);
        expect(options.duration).toBe(DURATION.slow);
        expect(callsOf(items[1])).toHaveLength(1);
    });

    it("should hand over old orientation until the morph ends", () => {
        const { result, switchTo } = setup();

        switchTo(GridOrientation.Times);

        expect(result.current).toBe(GridOrientation.Rooms);

        act(() => vi.advanceTimersByTime(DURATION.slow - 1));

        expect(result.current).toBe(GridOrientation.Rooms);

        act(() => vi.advanceTimersByTime(1));

        expect(result.current).toBeNull();
    });

    it("should leave items that stay in place alone", () => {
        const { result, switchTo } = setup({
            [GridOrientation.Rooms]: mockFrames[GridOrientation.Rooms],
            [GridOrientation.Times]: mockFrames[GridOrientation.Rooms],
        });

        switchTo(GridOrientation.Times);
        act(() => vi.advanceTimersByTime(0));

        expect(animate).not.toHaveBeenCalled();
        expect(result.current).toBeNull();
    });

    it("should morph again when switching back", () => {
        const { items, result, switchTo } = setup();

        switchTo(GridOrientation.Times);
        act(() => vi.advanceTimersByTime(DURATION.slow));
        animate.mockClear();
        switchTo(GridOrientation.Rooms);

        expect(callsOf(items[0])[0][0][0]).toEqual({
            left: "216px",
            top: "0px",
            width: "100px",
            height: "60px",
        });
        expect(result.current).toBe(GridOrientation.Times);
    });

    it("should drop the morph when switched back before it ends", () => {
        const { result, switchTo } = setup();

        switchTo(GridOrientation.Times);
        switchTo(GridOrientation.Rooms);
        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(cancel).toHaveBeenCalledTimes(2);
        expect(result.current).toBeNull();
    });

    it("should cancel the morph on unmount", () => {
        const { switchTo, unmount } = setup();

        switchTo(GridOrientation.Times);
        unmount();

        expect(cancel).toHaveBeenCalledTimes(2);
    });

    it("should switch at once for reduced motion", () => {
        vi.stubGlobal("matchMedia", () => ({ matches: true }));
        const { result, switchTo } = setup();

        switchTo(GridOrientation.Times);

        expect(result.current).toBeNull();
        expect(animate).not.toHaveBeenCalled();
    });

    it("should switch at once when animation is not supported", () => {
        Reflect.deleteProperty(Element.prototype, "animate");
        const { result, switchTo } = setup();

        switchTo(GridOrientation.Times);

        expect(result.current).toBeNull();
    });
});
