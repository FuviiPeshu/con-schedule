import { useEffect, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

import { MODAL_ANIMATION_MS } from "../configuration";
import { getElementBoxOrFallback, prefersReducedMotion } from "../utils/dom.utils";
import type { ViewportBox } from "../utils/dom.utils";
import { getBracketCornerClip, getGrownCornerClip } from "../utils/frameShape.utils";
import type { FrameCorner } from "../utils/frameShape.utils";

type MorphDirection = "normal" | "reverse";
/** Whether just the border grows in place or the whole frame scales from its origin */
export type MorphGrow = "border" | "container";
type Animate = (element: Element | null, keyframes: Keyframe[]) => void;

const BRACKET_LENGTH = 16; // bracket arm length (in px)
const TRAVEL_END_OFFSET = 0.55; // at what animation point scaling ends
const BORDER_GROWTH_OFFSETS = [0.32, 0.92] as const; // border growth start and end
const BACKGROUND_FADE_END_OFFSET = 0.15; // container background reaches full opacity here
const CONTENT_FADE_SHARES = { border: [0.45, 0.8], container: [0, 0.95] } as const; // specific mode fade intervals
const BOUNCE_SHARES = { start: 0.42, peak: 0.7, dip: 0.85 } as const; // bounce timing (only for open)
const BOUNCE_SIZE = 0.04; // maximum swell, reduced for full-screen frames
const TRAVEL_EASING = "cubic-bezier(0.4, 0, 1, 1)";
const BORDER_GROWTH_EASING = "cubic-bezier(0.25, 0, 0.5, 1)";
const FALLBACK_SIZE = { width: 120, height: 40 }; // fallback when origin is unavailable
const REST = "translate(0px, 0px) scale(1, 1)";

const canMorph = (frame: HTMLElement) =>
    typeof frame.animate === "function" && !prefersReducedMotion();

/** Scales frame background from origin and reveals its content */
const growContainer = (
    animate: Animate,
    frame: HTMLElement,
    source: ViewportBox,
    target: DOMRect
) => {
    const targetWidth = Math.max(target.width, 1);
    const targetHeight = Math.max(target.height, 1);
    const fromOrigin = `translate(${source.left - target.left}px, ${source.top - target.top}px) scale(${
        source.width / targetWidth
    }, ${source.height / targetHeight})`;
    const background = frame.querySelector('[data-morph="background"]');
    const fullClip = "inset(0px 0px 0px 0px)";
    const clipToOrigin = `inset(${source.top - target.top}px ${target.right - source.right}px ${
        target.bottom - source.bottom
    }px ${source.left - target.left}px)`;

    animate(background, [
        { transform: fromOrigin, easing: TRAVEL_EASING },
        { transform: REST, offset: TRAVEL_END_OFFSET },
        { transform: REST },
    ]);
    animate(background, [
        { opacity: 0 },
        { opacity: 1, offset: BACKGROUND_FADE_END_OFFSET },
        { opacity: 1 },
    ]);
    animate(frame.querySelector('[data-morph="content"]'), [
        { clipPath: clipToOrigin, easing: TRAVEL_EASING },
        { clipPath: fullClip, offset: TRAVEL_END_OFFSET },
        { clipPath: fullClip },
    ]);

    const media = frame.querySelector('[data-morph="media"]');
    if (media) {
        const box = media.getBoundingClientRect();
        const cover = Math.max(
            source.width / Math.max(box.width, 1),
            source.height / Math.max(box.height, 1)
        );
        const fromX = source.left + source.width / 2 - (box.left + box.width / 2);
        const fromY = source.top + source.height / 2 - (box.top + box.height / 2);

        animate(media, [
            {
                transform: `translate(${fromX}px, ${fromY}px) scale(${cover}, ${cover})`,
                easing: TRAVEL_EASING,
            },
            { transform: REST, offset: TRAVEL_END_OFFSET },
            { transform: REST },
        ]);
    }
};

/** Animates frame using border growth or container scaling */
const playMorph = (
    frame: HTMLElement,
    origin: Element | null,
    direction: MorphDirection,
    grow: MorphGrow
): Animation[] => {
    const target = frame.getBoundingClientRect();
    const source = getElementBoxOrFallback({ element: origin, fallbackSize: FALLBACK_SIZE });
    const options: KeyframeAnimationOptions = {
        duration: MODAL_ANIMATION_MS,
        fill: "both",
        direction,
    };
    const animations: Animation[] = [];
    const [fadeStart, fadeEnd] = CONTENT_FADE_SHARES[grow];
    const fadeIn: Keyframe[] = [
        { opacity: 0 },
        { opacity: 0, offset: fadeStart, easing: grow === "border" ? "ease-out" : "linear" },
        { opacity: 1, offset: fadeEnd },
        { opacity: 1 },
    ];
    const swell = target.width >= window.innerWidth ? BOUNCE_SIZE / 3 : BOUNCE_SIZE;
    const notchDepth = Number.parseFloat(frame.style.getPropertyValue("--morph-notch")) || 0;

    const animate: Animate = (element, keyframes) => {
        if (element) {
            animations.push(element.animate(keyframes, options));
        }
    };

    // Container mode scales background from origin and clips content to it
    if (grow === "container") {
        growContainer(animate, frame, source, target);
    }
    // Fade content in (border mode fades the background with it as well)
    animate(frame.querySelector('[data-morph="content"]'), fadeIn);
    if (grow === "border") {
        animate(frame.querySelector('[data-morph="background"]'), fadeIn);
    }
    // Finish it up with lil frame bounce on open
    if (direction === "normal") {
        animate(frame, [
            { transform: "scale(1)" },
            { transform: "scale(1)", offset: BOUNCE_SHARES.start, easing: "ease-out" },
            { transform: `scale(${1 + swell})`, offset: BOUNCE_SHARES.peak, easing: "ease-in-out" },
            {
                transform: `scale(${1 - swell / 3})`,
                offset: BOUNCE_SHARES.dip,
                easing: "ease-in-out",
            },
            { transform: "scale(1)" },
        ]);
    }
    // Move corner pieces from origin to frame
    frame.querySelectorAll<HTMLElement>('[data-morph="piece"]').forEach((piece) => {
        const corner = (piece.dataset.corner ?? "tl") as FrameCorner;
        const fromX = corner.endsWith("r")
            ? source.right - target.right
            : source.left - target.left;
        const fromY = corner.startsWith("b")
            ? source.bottom - target.bottom
            : source.top - target.top - (corner === "tr" ? notchDepth : 0); // start below tab notch
        const bracket = getBracketCornerClip(corner, BRACKET_LENGTH, notchDepth);
        const grown = getGrownCornerClip(corner);

        animate(piece, [
            { translate: `${fromX}px ${fromY}px`, easing: TRAVEL_EASING },
            { translate: "0px 0px", offset: TRAVEL_END_OFFSET },
            { translate: "0px 0px" },
        ]);
        animate(piece, [
            { clipPath: bracket },
            {
                clipPath: bracket,
                offset: BORDER_GROWTH_OFFSETS[0],
                easing: BORDER_GROWTH_EASING,
            },
            { clipPath: grown, offset: BORDER_GROWTH_OFFSETS[1] },
            { clipPath: grown },
        ]);
    });

    return animations;
};

interface MorphFrameParams {
    frameRef: RefObject<HTMLElement | null>;
    /** Clicked element to grow from (null uses the screen center) */
    origin: Element | null;
    /** Wait until frame reached its final size */
    ready: boolean;
    closing: boolean;
    /** Border growth or whole-frame scaling */
    grow?: MorphGrow;
}

/** Opens frame with morph animations and reverses it when closing */
export const useMorphFrame = ({
    frameRef,
    origin,
    ready,
    closing,
    grow = "border",
}: MorphFrameParams) => {
    const animationsRef = useRef<Animation[]>([]);

    useLayoutEffect(() => {
        const frame = frameRef.current;

        if (!ready || !frame || !canMorph(frame)) {
            return;
        }

        frame.dataset.morph = "pending"; // hide until animations are attached
        const frameId = requestAnimationFrame(() => {
            if (frame.dataset.morph !== "pending") {
                return;
            }

            animationsRef.current = playMorph(frame, origin, "normal", grow);
            delete frame.dataset.morph;
            // Cancel finished opening animations but leave reversed closing animations
            animationsRef.current.forEach((animation) =>
                animation.finished.then(
                    () => {
                        if (animation.playbackRate > 0) {
                            animation.cancel();
                        }
                    },
                    () => undefined
                )
            );
        });

        return () => {
            cancelAnimationFrame(frameId);
            delete frame.dataset.morph;
            animationsRef.current.forEach((animation) => animation.cancel());
        };
    }, [frameRef, origin, ready, grow]);

    useEffect(() => {
        const frame = frameRef.current;

        if (!closing || !frame || !canMorph(frame)) {
            return;
        }

        delete frame.dataset.morph;
        const opening = animationsRef.current.filter(
            (animation) => animation.playState === "running"
        );

        if (opening.length > 0) {
            opening.forEach((animation) => animation.reverse()); // close mid-animation by reversing
            return;
        }

        animationsRef.current.forEach((animation) => animation.cancel());
        animationsRef.current = playMorph(frame, origin, "reverse", grow);
    }, [closing, frameRef, origin, grow]);
};
