import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

import type { GridOrientation } from "../schedule.types";
import { DURATION } from "../styles/stylePrimitives";
import { prefersReducedMotion } from "../utils/dom.utils";
import type { GridEventLayout } from "../utils/gridLayout.utils";

const REFLOW_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

interface GridReflowFrame {
    laneLeft: number;
    items: { layout: GridEventLayout }[];
}

interface GridReflowParams {
    containerRef: RefObject<HTMLElement | null>;
    orientation: GridOrientation;
    getFrame: (orientation: GridOrientation) => GridReflowFrame;
}

const canAnimate = () => typeof Element.prototype.animate === "function" && !prefersReducedMotion();

const getBoxKeyframe = ({ left, top, width, height }: GridEventLayout): Keyframe => ({
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
});

/** Morphs item frame */
const playReflow = (
    container: HTMLElement,
    from: GridReflowFrame,
    to: GridReflowFrame
): Animation[] => {
    const animations: Animation[] = [];

    to.items.forEach(({ layout }, index) => {
        const source = from.items[index]?.layout;
        const element = container.children[index];

        if (!source || !element) {
            return;
        }

        const start = { ...source, left: from.laneLeft + source.left - to.laneLeft };

        if (
            start.left === layout.left &&
            start.top === layout.top &&
            start.width === layout.width &&
            start.height === layout.height
        ) {
            return;
        }

        animations.push(
            element.animate([getBoxKeyframe(start), getBoxKeyframe(layout)], {
                duration: DURATION.slow,
                easing: REFLOW_EASING,
            })
        );
    });

    return animations;
};

/**
 * Morphs grid items when orientation changes. Old content is kept as ghost until it ends.
 * Returns orientation of that ghost (if there is one)
 */
export const useGridReflow = ({ containerRef, orientation, getFrame }: GridReflowParams) => {
    const [settledOrientation, setSettledOrientation] = useState(orientation);
    const ghostOrientation =
        settledOrientation !== orientation && canAnimate() ? settledOrientation : null;

    useLayoutEffect(() => {
        const container = containerRef.current;

        if (settledOrientation === orientation) {
            return;
        }

        const animations =
            container && canAnimate()
                ? playReflow(container, getFrame(settledOrientation), getFrame(orientation))
                : [];
        const timer = window.setTimeout(
            () => setSettledOrientation(orientation),
            animations.length > 0 ? DURATION.slow : 0
        );

        return () => {
            window.clearTimeout(timer);
            animations.forEach((animation) => animation.cancel());
        };
    }, [orientation]);

    return ghostOrientation;
};
