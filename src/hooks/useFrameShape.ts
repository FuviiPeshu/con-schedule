import { useEffect, useLayoutEffect } from "react";
import type { RefObject } from "react";

import { BORDER_WIDTH } from "../styles/stylePrimitives";
import { getFrameShape, getTabClip } from "../utils/frameShape.utils";

const BORDER = Number.parseFloat(BORDER_WIDTH.base);

interface TabSize {
    width: number;
    height: number;
    depth: number;
    bevel: number;
}

const readLength = (style: CSSStyleDeclaration, property: string) =>
    Number.parseFloat(style.getPropertyValue(property)) || 0;

/** Tab declares how much it sticks out (`--tab-depth`) and how far its side slants (`--tab-bevel`) */
const readTab = (frame: HTMLElement): TabSize | null => {
    const tab = frame.querySelector<HTMLElement>("[data-morph-tab]");

    if (!tab || tab.offsetWidth === 0 || tab.offsetHeight === 0) {
        return null;
    }

    const style = getComputedStyle(tab);
    const depth = readLength(style, "--tab-depth");

    return depth > 0
        ? {
              width: tab.offsetWidth,
              height: tab.offsetHeight,
              depth,
              bevel: readLength(style, "--tab-bevel"),
          }
        : null;
};

/** Border runs along tab outline so tab stays inside it */
const shapeFrame = (frame: HTMLElement) => {
    const tab = readTab(frame);
    const notch = tab && {
        width: tab.width - tab.bevel,
        depth: tab.depth,
        slantOffset: (tab.bevel * tab.depth) / tab.height,
    };
    const { backgroundClipPath, borderClipPath } = getFrameShape({ notch, border: BORDER });

    frame.style.setProperty("--morph-background-clip-path", backgroundClipPath);
    frame.style.setProperty("--morph-border-clip-path", borderClipPath);
    frame.style.setProperty("--morph-notch", `${notch?.depth ?? 0}px`);

    if (tab) {
        const { bevel, height } = tab;

        frame.style.setProperty("--morph-tab", getTabClip({ bevel, height, inset: BORDER }));
        frame.style.setProperty(
            "--morph-tab-fill",
            getTabClip({ bevel, height, inset: BORDER * 2, bottomInset: BORDER })
        );
    }
};

/** Shapes the frame (its background and border) after the tab (marked `data-morph-tab`) that sticks out of its top-left corner */
export const useFrameShape = (frameRef: RefObject<HTMLElement | null>) => {
    useLayoutEffect(() => {
        if (frameRef.current) {
            shapeFrame(frameRef.current);
        }
    });

    useEffect(() => {
        const frame = frameRef.current;

        if (!frame || typeof ResizeObserver === "undefined") {
            return;
        }

        const observer = new ResizeObserver(() => shapeFrame(frame));
        observer.observe(frame);

        return () => observer.disconnect();
    }, [frameRef]);
};
