export type ViewportBox = Pick<DOMRect, "left" | "top" | "right" | "bottom" | "width" | "height">;

interface ElementBoxParams {
    element: Element | null;
    fallbackSize: Pick<DOMRect, "width" | "height">;
}

/** Checks if given target is a DOM Node */
export const isNode = (target: EventTarget | null): target is Node => target instanceof Node;

/** Checks if DOM node contains given event target */
export const containsNode = (container: Node, target: EventTarget | null): boolean =>
    isNode(target) && container.contains(target);

/** Limits rectangle to the visible viewport */
export const clampToViewport = (rect: DOMRect): ViewportBox => {
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    const right = Math.min(window.innerWidth, rect.right);
    const bottom = Math.min(window.innerHeight, rect.bottom);

    return { left, top, right, bottom, width: right - left, height: bottom - top };
};

/** Returns connected element's visible box (or fallback) */
export const getElementBoxOrFallback = ({
    element,
    fallbackSize,
}: ElementBoxParams): ViewportBox => {
    const visible = element?.isConnected ? clampToViewport(element.getBoundingClientRect()) : null;

    if (visible && visible.width > 0 && visible.height > 0) {
        return visible;
    }

    const left = (window.innerWidth - fallbackSize.width) / 2;
    const top = (window.innerHeight - fallbackSize.height) / 2;

    return {
        left,
        top,
        right: left + fallbackSize.width,
        bottom: top + fallbackSize.height,
        ...fallbackSize,
    };
};

/** Identifies standard left-mouse click so callers can handle it in-app (and leave alt/modified clicks to the browser) */
export const isPlainClick = (event: {
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
}): boolean =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** Checks if user's less motion setting is enabled (false where media queries are unavailable) */
export const prefersReducedMotion = (): boolean =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
