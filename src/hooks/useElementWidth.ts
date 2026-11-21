import { useLayoutEffect, useState } from "react";

/** Tracks element's rendered width */
export const useElementWidth = <T extends HTMLElement>() => {
    const [element, setElement] = useState<T | null>(null);
    const [width, setWidth] = useState(0);

    useLayoutEffect(() => {
        if (!element) {
            return;
        }
        const updateWidth = () => setWidth(element.getBoundingClientRect().width);
        updateWidth();

        if (typeof ResizeObserver === "undefined") {
            return;
        }
        const observer = new ResizeObserver(updateWidth);
        observer.observe(element);

        return () => observer.disconnect();
    }, [element]);

    return [setElement, width] as const;
};
