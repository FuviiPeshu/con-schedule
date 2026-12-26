import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent, RefObject } from "react";

import { HORIZONTAL_SCROLL_SAVE_DELAY_MS } from "../configuration";
import { GridOrientation } from "../schedule.types";
import { publishVisibleArea } from "../utils/gridFollow.utils";
import type { GridVisibleArea } from "../utils/gridFollow.utils";
import { readStoredValue, STORAGE_KEYS } from "../utils/storage.utils";
import { useDeferredStorageWrite } from "./useDeferredStorageWrite";

const PAN_START_THRESHOLD_PX = 4; // pointer travel below this distance is treated as a click, not a drag

type PanGesture = {
    pointerId: number;
    startX: number;
    startY: number;
    startScrollLeft: number;
    startScrollTop: number;
    moved: boolean;
    verticalScroller: Element | null;
};

const getVerticalScroller = (scheduleContent: HTMLElement | null): Element | null =>
    scheduleContent && scheduleContent.scrollHeight > scheduleContent.clientHeight + 1
        ? scheduleContent
        : document.scrollingElement;

interface UseGridInteractionsParams {
    scheduleContentRef: RefObject<HTMLDivElement | null>;
    activeDay: string;
    orientation: GridOrientation;
    /** Number of events in the grid; scroll tracking re-measures when it changes */
    eventCount: number;
    /** Whether event text follows the scroll; the tracking it needs is skipped while off */
    followText: boolean;
}

/** Measures the grid viewport and owns its scrolling: synced scrollbars, drag-to-pan, persisted offset */
export const useGridInteractions = ({
    scheduleContentRef,
    activeDay,
    orientation,
    eventCount,
    followText,
}: UseGridInteractionsParams) => {
    const [availableWidth, setAvailableWidth] = useState(0);
    const [availableHeight, setAvailableHeight] = useState(0);
    const [isPanning, setIsPanning] = useState(false);
    const [hasHorizontalOverflow, setHasHorizontalOverflow] = useState(false);

    const viewportRef = useRef<HTMLDivElement>(null);
    const horizontalScrollRef = useRef<HTMLDivElement>(null);
    const gridCanvasRef = useRef<HTMLDivElement>(null);
    const roomHeaderViewportRef = useRef<HTMLDivElement>(null);
    const panRef = useRef<PanGesture | null>(null);
    const suppressClickRef = useRef(false);
    const lastScrollLeftRef = useRef<number | null>(null);
    const visibleLeftFrameRef = useRef(0);
    const visibleAreaRef = useRef<GridVisibleArea>({});
    const writeHorizontalScroll = useDeferredStorageWrite<number>(
        STORAGE_KEYS.gridScrollX,
        HORIZONTAL_SCROLL_SAVE_DELAY_MS
    );

    const syncHorizontalScroll = useCallback(
        (scrollLeft: number) => {
            // Writing one scroller fires its scroll event, which reports the position just synced; sub-pixel
            // offsets may round differently per element, and re-syncing them would fight a fling
            if (
                lastScrollLeftRef.current !== null &&
                Math.abs(scrollLeft - lastScrollLeftRef.current) < 1
            ) {
                return;
            }

            const viewport = viewportRef.current;
            const maxScrollLeft = viewport
                ? Math.max(0, viewport.scrollWidth - viewport.clientWidth)
                : Math.max(
                      0,
                      (horizontalScrollRef.current?.scrollWidth ?? 0) -
                          (horizontalScrollRef.current?.clientWidth ?? 0)
                  );
            const boundedScrollLeft = Math.min(Math.max(0, scrollLeft), maxScrollLeft);

            lastScrollLeftRef.current = boundedScrollLeft;
            writeHorizontalScroll(boundedScrollLeft);

            if (viewport && viewport.scrollLeft !== boundedScrollLeft) {
                viewport.scrollLeft = boundedScrollLeft;
            }

            if (
                horizontalScrollRef.current &&
                horizontalScrollRef.current.scrollLeft !== boundedScrollLeft
            ) {
                horizontalScrollRef.current.scrollLeft = boundedScrollLeft;
            }

            // The header scrolls (rather than translates) so its first cell can stay sticky
            if (
                roomHeaderViewportRef.current &&
                roomHeaderViewportRef.current.scrollLeft !== boundedScrollLeft
            ) {
                roomHeaderViewportRef.current.scrollLeft = boundedScrollLeft;
            }

            // Restyle cards once per frame to avoid blocking scroll stuff above
            if (
                followText &&
                orientation === GridOrientation.Times &&
                !visibleLeftFrameRef.current
            ) {
                visibleLeftFrameRef.current = requestAnimationFrame(() => {
                    visibleLeftFrameRef.current = 0;
                    visibleAreaRef.current.left = lastScrollLeftRef.current ?? 0;

                    if (gridCanvasRef.current) {
                        publishVisibleArea(gridCanvasRef.current, visibleAreaRef.current);
                    }
                });
            }
        },
        [followText, orientation, writeHorizontalScroll]
    );

    const startGridPan = (event: PointerEvent<HTMLDivElement>) => {
        suppressClickRef.current = false;
        const target = event.target as HTMLElement;
        // offsetX past the content box lands on the vertical scrollbar of a scrolling card
        const onScrollbar =
            target.offsetWidth - target.clientWidth - 2 * target.clientLeft > 0 &&
            event.nativeEvent.offsetX >= target.clientWidth;

        // Touch and pen scroll natively, which keeps momentum and both axes working
        if (
            event.pointerType !== "mouse" ||
            event.button !== 0 ||
            onScrollbar ||
            target.closest("button")
        ) {
            return;
        }

        const viewport = viewportRef.current;
        const verticalScroller = getVerticalScroller(scheduleContentRef.current);
        const canScrollHorizontally = Boolean(
            viewport && viewport.scrollWidth > viewport.clientWidth + 1
        );
        const canScrollVertically = Boolean(
            verticalScroller && verticalScroller.scrollHeight > verticalScroller.clientHeight + 1
        );

        if (!canScrollHorizontally && !canScrollVertically) {
            return;
        }

        panRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            startScrollLeft: viewport?.scrollLeft ?? 0,
            startScrollTop: verticalScroller?.scrollTop ?? 0,
            moved: false,
            verticalScroller: canScrollVertically ? verticalScroller : null,
        };
    };

    const moveGridPan = (event: PointerEvent<HTMLDivElement>) => {
        const pan = panRef.current;

        if (!pan || pan.pointerId !== event.pointerId) {
            return;
        }

        const deltaX = event.clientX - pan.startX;
        const deltaY = event.clientY - pan.startY;

        if (!pan.moved) {
            if (Math.hypot(deltaX, deltaY) < PAN_START_THRESHOLD_PX) {
                return;
            }

            pan.moved = true;
            // Capturing earlier would redirect the click away from the event link
            event.currentTarget.setPointerCapture?.(event.pointerId);
            setIsPanning(true);
        }

        event.preventDefault();
        syncHorizontalScroll(pan.startScrollLeft - deltaX);

        if (pan.verticalScroller) {
            const maxScrollTop = Math.max(
                0,
                pan.verticalScroller.scrollHeight - pan.verticalScroller.clientHeight
            );
            pan.verticalScroller.scrollTop = Math.min(
                maxScrollTop,
                Math.max(0, pan.startScrollTop - deltaY)
            );
        }
    };

    const finishGridPan = (event: PointerEvent<HTMLDivElement>) => {
        const pan = panRef.current;

        if (!pan || pan.pointerId !== event.pointerId) {
            return;
        }

        suppressClickRef.current = pan.moved;
        panRef.current = null;
        setIsPanning(false);
        event.currentTarget.releasePointerCapture?.(event.pointerId);
    };

    const suppressDraggedLinkClick = (event: MouseEvent<HTMLDivElement>) => {
        if (suppressClickRef.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClickRef.current = false;
        }
    };

    useEffect(() => {
        // New day, width or orientation changes the content so same offset is applied again
        lastScrollLeftRef.current = null;
        syncHorizontalScroll(readStoredValue(STORAGE_KEYS.gridScrollX, 0));
    }, [activeDay, availableWidth, orientation, syncHorizontalScroll]);

    useEffect(
        () => () => {
            cancelAnimationFrame(visibleLeftFrameRef.current);
            visibleLeftFrameRef.current = 0; // cancelled frame must not block new ones
        },
        []
    );

    useEffect(() => {
        const viewport = viewportRef.current;

        if (!viewport) {
            return;
        }

        const updateDimensions = () => {
            setAvailableWidth(viewport.clientWidth);
            setAvailableHeight(viewport.clientHeight);
        };

        updateDimensions();

        if (typeof ResizeObserver === "undefined") {
            return;
        }

        const observer = new ResizeObserver(updateDimensions);
        observer.observe(viewport);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const viewport = viewportRef.current;
        const canvas = gridCanvasRef.current;

        if (!viewport) {
            return;
        }

        const updateOverflow = () => {
            setHasHorizontalOverflow(viewport.scrollWidth > viewport.clientWidth + 1);
        };

        updateOverflow();

        if (typeof ResizeObserver === "undefined") {
            return;
        }

        const observer = new ResizeObserver(updateOverflow);
        observer.observe(viewport);
        if (canvas) {
            observer.observe(canvas);
        }

        return () => observer.disconnect();
    }, [activeDay, availableHeight, availableWidth, eventCount, orientation]);

    // Cards that appeared or moved need visible area info
    useLayoutEffect(() => {
        if (followText && gridCanvasRef.current) {
            publishVisibleArea(gridCanvasRef.current, visibleAreaRef.current);
        }
    });

    // CSS variables let tall cards keep their text in view without per-card scroll handlers
    useEffect(() => {
        const canvas = gridCanvasRef.current;
        const header = roomHeaderViewportRef.current;

        if (!followText || !canvas || !header) {
            return;
        }

        let frame = 0;

        const update = () => {
            frame = 0;
            const canvasTop = canvas.getBoundingClientRect().top;
            const hiddenHeight = header.getBoundingClientRect().bottom - canvasTop;
            const screenBottom = Math.min(
                window.innerHeight,
                scheduleContentRef.current?.getBoundingClientRect().bottom ?? window.innerHeight
            );

            visibleAreaRef.current.top = Math.max(0, Math.round(hiddenHeight));
            visibleAreaRef.current.bottom = Math.round(screenBottom - canvasTop);
            publishVisibleArea(canvas, visibleAreaRef.current);
        };

        const scheduleUpdate = (event?: Event) => {
            // Horizontal pans scroll these elements and never move the canvas vertically
            if (
                event &&
                (event.target === viewportRef.current ||
                    event.target === horizontalScrollRef.current ||
                    event.target === header)
            ) {
                return;
            }

            if (!frame) {
                frame = requestAnimationFrame(update);
            }
        };

        update();
        // Scroll does not bubble, but capturing sees the schedule container and the page alike
        document.addEventListener("scroll", scheduleUpdate, { capture: true, passive: true });
        window.addEventListener("resize", scheduleUpdate);

        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("scroll", scheduleUpdate, { capture: true });
            window.removeEventListener("resize", scheduleUpdate);
        };
    }, [activeDay, eventCount, followText, orientation, scheduleContentRef]);

    return {
        availableWidth,
        availableHeight,
        isPanning,
        hasHorizontalOverflow,
        viewportRef,
        horizontalScrollRef,
        gridCanvasRef,
        roomHeaderViewportRef,
        startGridPan,
        moveGridPan,
        finishGridPan,
        suppressDraggedLinkClick,
        syncHorizontalScroll,
    };
};
