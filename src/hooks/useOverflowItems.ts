import { useLayoutEffect } from "react";
import type { RefObject } from "react";

import { scheduleLayoutJob } from "../utils/layoutBatch.utils";
import { getVisibleItemCount } from "../utils/overflowItems.utils";

export interface OverflowRowMetrics {
    widths: number[];
    groups: number[][];
    gap: number;
    available: number;
    markerWidth: number;
}

export interface OverflowRowLayout {
    rows?: number;
    split?: boolean;
}

const getParts = (row: HTMLElement) => {
    const children = Array.from(row.children) as HTMLElement[];

    return {
        items: children.slice(0, -1).filter((child) => !child.hasAttribute("data-break")),
        marker: children[children.length - 1],
    };
};

/** Lays every item and marker in one line so they can be measured */
export const prepareOverflowRow = (row: HTMLElement) => {
    const { items, marker } = getParts(row);

    items.forEach((item) => {
        item.hidden = false;
        item.toggleAttribute("data-last", false); // measured with trailing comma (this flag removes it)
    });
    marker.hidden = false;
    row.toggleAttribute("data-wrap", false);
    row.toggleAttribute("data-split", false);
};

/** Returns row data: size of items, gap between them and row width */
export const readOverflowRow = (row: HTMLElement): OverflowRowMetrics => {
    const { items, marker } = getParts(row);
    const last = items[items.length - 1];
    const widths = items.map((item) => item.offsetWidth);
    const groups: number[][] = [];

    items.forEach((item, index) => {
        if (index === 0 || item.hasAttribute("data-start")) {
            groups.push([]);
        }

        groups[groups.length - 1].push(widths[index]);
    });

    return {
        widths,
        groups,
        gap: last ? Math.max(0, marker.offsetLeft - (last.offsetLeft + last.offsetWidth)) : 0,
        available: row.clientWidth,
        markerWidth: marker.offsetWidth,
    };
};

/** Shows first `count` items and leaves the rest in tooltip */
export const writeOverflowRow = (
    row: HTMLElement,
    count: number,
    { rows = 1, split = false }: OverflowRowLayout = {}
) => {
    const { items, marker } = getParts(row);
    // names of items that did not fit
    const hiddenLabels = items.slice(count).map((item) => item.textContent ?? "");

    items.forEach((item, index) => {
        item.hidden = index >= count;
        // last shown item loses its comma before marker
        item.toggleAttribute("data-last", index === count - 1 && count < items.length);
    });
    // marker is only needed when some items are hidden
    marker.hidden = count >= items.length;
    // wrap items on next lines
    row.toggleAttribute("data-wrap", rows > 1 || split);
    // split starts every group on its own line
    row.toggleAttribute("data-split", split);
    // hovering the row lists what is hidden
    if (hiddenLabels.length > 0) {
        row.title = hiddenLabels.join(", ");
    } else {
        row.removeAttribute("title");
    }
};

const resizeCallbacks = new WeakMap<Element, () => void>();
let sharedObserver: ResizeObserver | undefined;

// One observer for every row so their measuring is in the same layout batch
const observeResize = (element: Element, callback: () => void) => {
    if (typeof ResizeObserver === "undefined") {
        return () => undefined;
    }

    sharedObserver ??= new ResizeObserver((entries) =>
        entries.forEach(({ target }) => resizeCallbacks.get(target)?.())
    );
    resizeCallbacks.set(element, callback);
    sharedObserver.observe(element);

    return () => {
        resizeCallbacks.delete(element);
        sharedObserver?.unobserve(element);
    };
};

/**
 * Keeps leading items that fit single-line row, hides the rest behind overflow marker and names
 * hidden ones in tooltip. Set `measureSelf` to false when parent measures the row itself (like grid card).
 */
export const useOverflowItems = (
    rowRef: RefObject<HTMLElement | null>,
    signature: string,
    measureSelf = true
) => {
    useLayoutEffect(() => {
        const row = rowRef.current;

        if (!measureSelf || !row || row.children.length < 2) {
            return;
        }

        // Queued so all rows are measured together
        const queueMeasuring = () =>
            scheduleLayoutJob({
                prepare: () => prepareOverflowRow(row),
                read: () => readOverflowRow(row),
                write: (metrics) =>
                    writeOverflowRow(row, getVisibleItemCount({ ...metrics, maxRows: 1 })),
            });

        let cancelMeasuring = queueMeasuring();

        const stopObserving = observeResize(row, () => {
            cancelMeasuring();
            cancelMeasuring = queueMeasuring();
        });

        return () => {
            cancelMeasuring();
            stopObserving();
        };
    }, [measureSelf, rowRef, signature]);
};
