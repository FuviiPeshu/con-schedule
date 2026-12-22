import { StrictMode, useRef } from "react";
import { act, createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HORIZONTAL_SCROLL_SAVE_DELAY_MS } from "../configuration";
import { GridOrientation } from "../schedule.types";
import { STORAGE_KEYS } from "../utils/storage.utils";
import { useGridInteractions } from "./useGridInteractions";

const scrollKey = STORAGE_KEYS.gridScrollX;

type Metrics = {
    clientWidth: number;
    clientHeight: number;
    scrollWidth: number;
    scrollHeight: number;
};

const metrics: Metrics = {
    clientWidth: 800,
    clientHeight: 600,
    scrollWidth: 2000,
    scrollHeight: 1500,
};

const setPointerCapture = vi.fn();

// jsdom has no PointerEvent, so testing-library would drop the pointer id and coordinates
class PointerEventPolyfill extends MouseEvent {
    pointerId: number;
    pointerType: string;

    constructor(
        type: string,
        init: MouseEventInit & { pointerId?: number; pointerType?: string } = {}
    ) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
        this.pointerType = init.pointerType ?? "";
    }
}

const Harness = ({
    eventCount = 1,
    orientation = GridOrientation.Rooms,
    followText = true,
}: {
    eventCount?: number;
    orientation?: GridOrientation;
    followText?: boolean;
}) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const grid = useGridInteractions({
        scheduleContentRef: contentRef,
        activeDay: "2026-08-20",
        orientation,
        eventCount,
        followText,
    });

    return (
        <div ref={contentRef} data-testid="content">
            <div ref={grid.roomHeaderViewportRef} data-testid="header" />
            <div
                ref={grid.viewportRef}
                data-testid="viewport"
                onPointerDown={grid.startGridPan}
                onPointerMove={grid.moveGridPan}
                onPointerUp={grid.finishGridPan}
                onClickCapture={grid.suppressDraggedLinkClick}
                onScroll={() => grid.syncHorizontalScroll(0)}
            >
                <div ref={grid.gridCanvasRef}>
                    <div ref={grid.gridLaneRef} data-testid="grid-lane" />
                </div>
                <button type="button" onClick={() => grid.syncHorizontalScroll(240)}>
                    Set horizontal scroll
                </button>
                <button type="button">Hide</button>
                <a href="#event">Event</a>
            </div>
            <output data-testid="state">
                {JSON.stringify({
                    width: grid.availableWidth,
                    height: grid.availableHeight,
                    panning: grid.isPanning,
                    overflowX: grid.hasHorizontalOverflow,
                })}
            </output>
        </div>
    );
};

const readState = () => JSON.parse(screen.getByTestId("state").textContent ?? "{}");

const drag = (
    target: Element,
    from: [number, number],
    to: [number, number],
    { pointerId = 1, pointerType = "mouse" } = {}
) => {
    fireEvent.pointerDown(target, {
        pointerId,
        pointerType,
        clientX: from[0],
        clientY: from[1],
        button: 0,
    });
    fireEvent.pointerMove(target, { pointerId, pointerType, clientX: to[0], clientY: to[1] });
};

describe("Hooks / useGridGridInteractions", () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.stubGlobal("PointerEvent", PointerEventPolyfill);
        Object.assign(metrics, {
            clientWidth: 800,
            clientHeight: 600,
            scrollWidth: 2000,
            scrollHeight: 1500,
        });

        vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(
            () => metrics.clientWidth
        );
        vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(
            () => metrics.clientHeight
        );
        vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(
            () => metrics.scrollWidth
        );
        vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(
            () => metrics.scrollHeight
        );
        // jsdom has no pointer capture API
        Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
            configurable: true,
            value: setPointerCapture,
        });
        setPointerCapture.mockClear();
    });

    afterEach(() => {
        Reflect.deleteProperty(HTMLElement.prototype, "setPointerCapture");
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("should measure viewport and horizontal overflow", () => {
        render(<Harness />);

        expect(readState()).toMatchObject({
            width: 800,
            height: 600,
            overflowX: true,
        });
    });

    it("should expose the horizontal scroll offset to timeline cards", async () => {
        render(<Harness orientation={GridOrientation.Times} />);

        fireEvent.click(screen.getByRole("button", { name: "Set horizontal scroll" }));

        await waitFor(() =>
            expect(
                screen.getByTestId("grid-lane").style.getPropertyValue("--grid-visible-left")
            ).toBe("240px")
        );
    });

    it("should keep tracking the scroll offset when effects are re-run in strict mode", async () => {
        render(
            <StrictMode>
                <Harness orientation={GridOrientation.Times} />
            </StrictMode>
        );

        fireEvent.click(screen.getByRole("button", { name: "Set horizontal scroll" }));

        await waitFor(() =>
            expect(
                screen.getByTestId("grid-lane").style.getPropertyValue("--grid-visible-left")
            ).toBe("240px")
        );
    });

    it("should not track the scroll offset while event text does not follow it", () => {
        render(<Harness orientation={GridOrientation.Times} followText={false} />);

        fireEvent.click(screen.getByRole("button", { name: "Set horizontal scroll" }));

        expect(screen.getByTestId("grid-lane").style.getPropertyValue("--grid-visible-left")).toBe(
            ""
        );
        expect(
            (
                screen.getByTestId("viewport").firstElementChild as HTMLElement
            ).style.getPropertyValue("--grid-visible-top")
        ).toBe("");
    });

    it("should follow viewport resizes", () => {
        const callbacks: Array<() => void> = [];
        const disconnect = vi.fn();
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    callbacks.push(callback);
                }
                observe() {}
                disconnect = disconnect;
            }
        );

        const { unmount } = render(<Harness />);
        metrics.clientWidth = 500;
        act(() => callbacks.forEach((callback) => callback()));

        expect(readState().width).toBe(500);

        unmount();
        expect(disconnect).toHaveBeenCalled();
    });

    it("should pan the grid by dragging with the mouse", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");

        drag(viewport, [300, 100], [200, 100]);

        expect(viewport.scrollLeft).toBe(100);
        expect(setPointerCapture).toHaveBeenCalledOnce();
        expect(setPointerCapture).toHaveBeenCalledWith(1);
        expect(screen.getByTestId("header").scrollLeft).toBe(100);
        expect(readState().panning).toBe(true);

        fireEvent.pointerUp(viewport, { pointerId: 1 });
        expect(readState().panning).toBe(false);
    });

    it("should leave touch and pen scrolling to the browser", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");

        drag(viewport, [300, 100], [100, 100], { pointerType: "touch" });
        fireEvent.pointerUp(viewport, { pointerId: 1, pointerType: "touch" });
        drag(viewport, [300, 100], [100, 100], { pointerType: "pen" });

        expect(viewport.scrollLeft).toBe(0);
        expect(screen.getByTestId("content").scrollTop).toBe(0);
        expect(setPointerCapture).not.toHaveBeenCalled();
        expect(readState().panning).toBe(false);
    });

    it("should leave scrollbar dragging to the browser", () => {
        // 20px wider than its 800px content box leaves room for a vertical scrollbar
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(820);
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");
        const pressOnScrollbar = createEvent.pointerDown(viewport, {
            pointerId: 1,
            pointerType: "mouse",
            clientX: 300,
            clientY: 200,
            button: 0,
        });
        Object.defineProperty(pressOnScrollbar, "offsetX", { value: 805 });

        fireEvent(viewport, pressOnScrollbar);
        fireEvent.pointerMove(viewport, {
            pointerId: 1,
            pointerType: "mouse",
            clientX: 300,
            clientY: 100,
        });

        expect(screen.getByTestId("content").scrollTop).toBe(0);
        expect(setPointerCapture).not.toHaveBeenCalled();
        expect(readState().panning).toBe(false);
    });

    it("should keep scroll position within the scrollable range", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");

        drag(viewport, [100, 0], [900, 0]);
        expect(viewport.scrollLeft).toBe(0);

        fireEvent.pointerUp(viewport, { pointerId: 1 });
        drag(viewport, [900, 0], [-5000, 0]);
        expect(viewport.scrollLeft).toBe(1200);
    });

    it("should pan schedule content vertically within its range", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");
        const content = screen.getByTestId("content");

        drag(viewport, [0, 400], [0, 300]);
        expect(content.scrollTop).toBe(100);

        fireEvent.pointerUp(viewport, { pointerId: 1 });
        drag(viewport, [0, 400], [0, -9000]);
        expect(content.scrollTop).toBe(900);
    });

    it("should scroll the page when schedule container does not scroll itself", () => {
        const page = document.documentElement;
        Object.defineProperty(document, "scrollingElement", {
            configurable: true,
            value: page,
        });
        metrics.scrollWidth = 800;
        metrics.scrollHeight = 600;
        vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (
            this: Element
        ) {
            return this === page ? 3000 : metrics.scrollHeight;
        });
        vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (
            this: Element
        ) {
            return this === page ? 800 : metrics.clientHeight;
        });

        render(<Harness />);
        const viewport = screen.getByTestId("viewport");
        drag(viewport, [0, 400], [0, 300]);

        expect(page.scrollTop).toBe(100);
        expect(screen.getByTestId("content").scrollTop).toBe(0);

        fireEvent.pointerUp(viewport, { pointerId: 1 });
        page.scrollTop = 0;
        Reflect.deleteProperty(document, "scrollingElement");
    });

    it("should suppress click that ends a drag but not later clicks", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");
        const link = screen.getByRole("link", { name: "Event" });

        drag(viewport, [300, 100], [200, 100]);
        fireEvent.pointerUp(viewport, { pointerId: 1 });

        expect(fireEvent.click(link)).toBe(false);
        expect(fireEvent.click(link)).toBe(true);
    });

    it("should treat tiny pointer movement as a click", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");
        const link = screen.getByRole("link", { name: "Event" });

        drag(viewport, [300, 100], [302, 101]);
        fireEvent.pointerUp(viewport, { pointerId: 1 });

        expect(viewport.scrollLeft).toBe(0);
        expect(readState().panning).toBe(false);
        expect(setPointerCapture).not.toHaveBeenCalled();
        expect(fireEvent.click(link)).toBe(true);
    });

    it("should not start panning from buttons, secondary buttons, or other pointers", () => {
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");

        drag(screen.getByRole("button", { name: "Hide" }), [300, 0], [100, 0]);
        expect(viewport.scrollLeft).toBe(0);

        fireEvent.pointerDown(viewport, {
            pointerId: 1,
            pointerType: "mouse",
            clientX: 300,
            button: 2,
        });
        fireEvent.pointerMove(viewport, { pointerId: 1, pointerType: "mouse", clientX: 100 });

        expect(viewport.scrollLeft).toBe(0);

        fireEvent.pointerDown(viewport, {
            pointerId: 1,
            pointerType: "mouse",
            clientX: 300,
            button: 0,
        });
        fireEvent.pointerMove(viewport, { pointerId: 9, pointerType: "mouse", clientX: 100 });

        expect(viewport.scrollLeft).toBe(0);
    });

    it("should not pan when nothing can scroll", () => {
        metrics.scrollWidth = 800;
        metrics.scrollHeight = 600;
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");

        drag(viewport, [300, 300], [100, 100]);

        expect(viewport.scrollLeft).toBe(0);
        expect(screen.getByTestId("content").scrollTop).toBe(0);
        expect(readState().panning).toBe(false);
    });

    it("should publish how much of the grid is scrolled above the room header", async () => {
        render(<Harness />);
        const header = screen.getByTestId("header");
        const canvas = screen.getByTestId("viewport").firstElementChild as HTMLElement;

        expect(canvas.style.getPropertyValue("--grid-visible-top")).toBe("0px");

        vi.spyOn(header, "getBoundingClientRect").mockReturnValue({ bottom: 64 } as DOMRect);
        vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({ top: -236 } as DOMRect);
        fireEvent.scroll(screen.getByTestId("content"));

        await waitFor(() =>
            expect(canvas.style.getPropertyValue("--grid-visible-top")).toBe("300px")
        );
    });

    it("should publish where bottom of the screen is", async () => {
        render(<Harness />);
        const content = screen.getByTestId("content");
        const canvas = screen.getByTestId("viewport").firstElementChild as HTMLElement;

        vi.spyOn(screen.getByTestId("header"), "getBoundingClientRect").mockReturnValue({
            bottom: 64,
        } as DOMRect);
        vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({ top: -236 } as DOMRect);
        vi.spyOn(content, "getBoundingClientRect").mockReturnValue({ bottom: 700 } as DOMRect);
        fireEvent.scroll(content);

        await waitFor(() =>
            expect(canvas.style.getPropertyValue("--grid-visible-bottom")).toBe("936px")
        );

        vi.spyOn(content, "getBoundingClientRect").mockReturnValue({ bottom: 5000 } as DOMRect);
        fireEvent.scroll(content);

        await waitFor(() =>
            expect(canvas.style.getPropertyValue("--grid-visible-bottom")).toBe(
                `${window.innerHeight + 236}px`
            )
        );
    });

    it("should restore stored horizontal position and persist later changes", async () => {
        window.localStorage.setItem(scrollKey, "150");
        render(<Harness />);
        const viewport = screen.getByTestId("viewport");

        expect(viewport.scrollLeft).toBe(150);

        drag(viewport, [300, 0], [250, 0]);

        // Saved once scrolling pauses, however long that delay is set to
        await waitFor(() => expect(window.localStorage.getItem(scrollKey)).toBe("200"), {
            timeout: HORIZONTAL_SCROLL_SAVE_DELAY_MS + 1000,
        });
    });
});
