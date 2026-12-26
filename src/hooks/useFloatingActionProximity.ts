import { useEffect } from "react";
import type { RefObject } from "react";

import { FLOATING_ACTION_PROXIMITY_RATIO, FLOATING_CONTROL_OPACITY } from "../configuration";

const OPACITY_PROPERTY = "--floating-action-opacity";

interface Point {
    x: number;
    y: number;
}

// 0 outside bottom-right corner zone, growing to 1 when approaching it
const getCornerProximity = ({ x, y }: Point) => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width <= 0 || height <= 0 || x < 0 || y < 0 || x > width || y > height) {
        return 0;
    }

    const progress = (position: number, size: number) =>
        Math.min(
            Math.max(
                (position - size * (1 - FLOATING_ACTION_PROXIMITY_RATIO)) /
                    (size * FLOATING_ACTION_PROXIMITY_RATIO),
                0
            ),
            1
        );

    return Math.min(progress(x, width), progress(y, height));
};

/** Fades floating controls in as pointer approaches the corner (done via CSS variable on them) */
export const useFloatingActionProximity = (cornerRef: RefObject<HTMLElement | null>) => {
    useEffect(() => {
        const root = document.documentElement;
        let pointer: Point | null = null;
        let opacity: number = FLOATING_CONTROL_OPACITY.resting;
        let frame = 0;
        let published = false;

        const publish = () => {
            frame = 0;
            published = true;
            cornerRef.current?.style.setProperty(OPACITY_PROPERTY, opacity.toFixed(2));
        };

        const clear = () => {
            cancelAnimationFrame(frame);
            frame = 0;

            if (published) {
                published = false;
                cornerRef.current?.style.removeProperty(OPACITY_PROPERTY);
            }
        };

        const update = () => {
            const proximity = pointer ? getCornerProximity(pointer) : 0;

            if (proximity === 0) {
                clear();
                return;
            }

            opacity =
                FLOATING_CONTROL_OPACITY.resting +
                (FLOATING_CONTROL_OPACITY.nearby - FLOATING_CONTROL_OPACITY.resting) * proximity;
            frame ||= requestAnimationFrame(publish); // at most one write per frame
        };

        const handlePointerMove = (event: PointerEvent) => {
            pointer = { x: event.clientX, y: event.clientY };
            update();
        };
        const handlePointerLeave = () => {
            pointer = null;
            update();
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("resize", update);
        window.addEventListener("blur", handlePointerLeave);
        root.addEventListener("pointerleave", handlePointerLeave);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("resize", update);
            window.removeEventListener("blur", handlePointerLeave);
            root.removeEventListener("pointerleave", handlePointerLeave);
            clear();
        };
    }, [cornerRef]);
};
