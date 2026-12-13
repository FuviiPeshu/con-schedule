import { afterEach, describe, expect, it, vi } from "vitest";

import {
    clampToViewport,
    containsNode,
    getElementBoxOrFallback,
    isNode,
    isPlainClick,
    prefersReducedMotion,
} from "./dom.utils";

const mockRect = (left: number, top: number, width: number, height: number): DOMRect => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
});

describe("Utils / DOM", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("should read reduced motion preference", () => {
        vi.stubGlobal("matchMedia", (query: string) => ({
            matches: query === "(prefers-reduced-motion: reduce)",
        }));

        expect(prefersReducedMotion()).toBe(true);

        vi.stubGlobal("matchMedia", () => ({ matches: false }));

        expect(prefersReducedMotion()).toBe(false);
    });

    it("should treat missing media queries as no preference", () => {
        vi.stubGlobal("matchMedia", undefined);

        expect(prefersReducedMotion()).toBe(false);
    });

    it("should clamp rectangle to the viewport", () => {
        const rect = mockRect(-10, -20, window.innerWidth + 30, window.innerHeight + 40);

        expect(clampToViewport(rect)).toEqual({
            left: 0,
            top: 0,
            right: window.innerWidth,
            bottom: window.innerHeight,
            width: window.innerWidth,
            height: window.innerHeight,
        });
    });

    it("should return connected element's visible box", () => {
        const element = document.createElement("div");
        element.getBoundingClientRect = () => mockRect(-10, 20, 50, 40);
        document.body.append(element);

        expect(
            getElementBoxOrFallback({ element, fallbackSize: { width: 120, height: 40 } })
        ).toEqual({ left: 0, top: 20, right: 40, bottom: 60, width: 40, height: 40 });

        element.remove();
    });

    it("should use centered fallback when element is unavailable", () => {
        const fallbackSize = { width: 120, height: 40 };
        const fallbackBox = {
            left: (window.innerWidth - fallbackSize.width) / 2,
            top: (window.innerHeight - fallbackSize.height) / 2,
            right: (window.innerWidth + fallbackSize.width) / 2,
            bottom: (window.innerHeight + fallbackSize.height) / 2,
            ...fallbackSize,
        };
        const detached = document.createElement("div");

        expect(getElementBoxOrFallback({ element: null, fallbackSize })).toEqual(fallbackBox);
        expect(getElementBoxOrFallback({ element: detached, fallbackSize })).toEqual(fallbackBox);
    });

    it("should use centered fallback when element is outside the viewport", () => {
        const fallbackSize = { width: 120, height: 40 };
        const fallbackBox = {
            left: (window.innerWidth - fallbackSize.width) / 2,
            top: (window.innerHeight - fallbackSize.height) / 2,
            right: (window.innerWidth + fallbackSize.width) / 2,
            bottom: (window.innerHeight + fallbackSize.height) / 2,
            ...fallbackSize,
        };
        const element = document.createElement("div");

        element.getBoundingClientRect = () => mockRect(window.innerWidth + 10, 20, 30, 40);
        document.body.append(element);

        expect(getElementBoxOrFallback({ element, fallbackSize })).toEqual(fallbackBox);

        element.remove();
    });

    it("should treat only unmodified primary click as plain click", () => {
        const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

        expect(isPlainClick(click)).toBe(true);
        expect(isPlainClick({ ...click, button: 1 })).toBe(false);
        expect(isPlainClick({ ...click, metaKey: true })).toBe(false);
        expect(isPlainClick({ ...click, ctrlKey: true })).toBe(false);
        expect(isPlainClick({ ...click, shiftKey: true })).toBe(false);
        expect(isPlainClick({ ...click, altKey: true })).toBe(false);
    });

    it("should identify element as a DOM node", () => {
        expect(isNode(document.createElement("div"))).toBe(true);
    });

    it("should identify document as a DOM node", () => {
        expect(isNode(document)).toBe(true);
    });

    it("should reject null and non-node event targets", () => {
        expect(isNode(null)).toBe(false);
        expect(isNode(window)).toBe(false);
    });

    it("should check whether a container contains an event target", () => {
        const container = document.createElement("div");
        const child = document.createElement("button");
        const sibling = document.createElement("span");

        container.append(child, sibling);

        expect(containsNode(container, child)).toBe(true);
        expect(containsNode(container, sibling)).toBe(true);
        expect(containsNode(child, container)).toBe(false);
    });

    it("should reject null and non-node containment targets", () => {
        const container = document.createElement("div");

        expect(containsNode(container, null)).toBe(false);
        expect(containsNode(container, window)).toBe(false);
    });
});
