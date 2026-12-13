import { useEffect } from "react";

import { isPlainClick } from "../utils/dom.utils";

const ORIGIN_MAX_AGE_MS = 1000; // maximum age of click origin

let lastOriginClick: { element: Element; at: number } | null = null;

/** Records plain clicks on marked elements as modal animation origins */
export const useTrackMorphOrigin = () => {
    useEffect(() => {
        const handleClick = (event: MouseEvent) => {
            const origin =
                event.target instanceof Element
                    ? event.target.closest("[data-morph-origin]")
                    : null;

            lastOriginClick =
                origin && isPlainClick(event) ? { element: origin, at: performance.now() } : null;
        };

        document.addEventListener("click", handleClick, true);

        return () => document.removeEventListener("click", handleClick, true);
    }, []);
};

/** Returns recent connected origin or null if it is missing or expired */
export const readMorphOrigin = (): Element | null =>
    lastOriginClick?.element.isConnected &&
    performance.now() - lastOriginClick.at < ORIGIN_MAX_AGE_MS
        ? lastOriginClick.element
        : null;
