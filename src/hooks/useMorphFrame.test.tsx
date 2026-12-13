import { act } from "react";
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MODAL_ANIMATION_MS } from "../configuration";
import { useMorphFrame } from "./useMorphFrame";
import type { MorphGrow } from "./useMorphFrame";

const corners = ["tl", "tr", "bl", "br"];

const rect = (left: number, top: number, width: number, height: number): DOMRect => ({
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

const buildFrame = (withMedia = false) => {
    const frame = document.createElement("div");

    frame.innerHTML = `
        <div data-morph="background"></div>
        <article data-morph="content">${withMedia ? '<img data-morph="media" alt="" />' : ""}</article>
        ${corners.map((corner) => `<span data-morph="piece" data-corner="${corner}"></span>`).join("")}
    `;
    frame.getBoundingClientRect = () => rect(64, 74, 1152, 652);

    const media = frame.querySelector("img");

    if (media) {
        media.getBoundingClientRect = () => rect(64, 300, 1152, 200);
    }

    document.body.append(frame);

    return frame;
};

const buildOrigin = (box = rect(100, 200, 300, 50)) => {
    const origin = document.createElement("a");

    origin.getBoundingClientRect = () => box;
    document.body.append(origin);

    return origin;
};

interface SetupParams {
    origin?: Element | null;
    ready?: boolean;
    closing?: boolean;
    withMedia?: boolean;
    grow?: MorphGrow;
}

interface FakeAnimation {
    finished: Promise<unknown>;
    cancel: ReturnType<typeof vi.fn>;
    reverse: ReturnType<typeof vi.fn>;
    playState: "running" | "finished";
    playbackRate: number;
}

describe("Hooks / useMorphFrame", () => {
    const animations: FakeAnimation[] = [];
    const animate = vi.fn<(keyframes: Keyframe[], options: KeyframeAnimationOptions) => object>(
        () => {
            const animation: FakeAnimation = {
                finished: new Promise(() => undefined),
                cancel: vi.fn(),
                reverse: vi.fn(),
                playState: "running",
                playbackRate: 1,
            };

            animations.push(animation);

            return animation;
        }
    );

    const finishAnimations = () => {
        animations.forEach((animation) => {
            animation.playState = "finished";
        });
    };

    const setup = ({
        origin = null,
        ready = true,
        closing = false,
        withMedia = false,
        grow,
    }: SetupParams = {}) => {
        const frame = buildFrame(withMedia);
        const frameRef = { current: frame };
        const hook = renderHook((props) => useMorphFrame({ frameRef, origin, grow, ...props }), {
            initialProps: { ready, closing },
        });

        return { frame, ...hook };
    };

    const playFrame = () => act(() => vi.advanceTimersByTime(20));

    const animatedParts = () =>
        animate.mock.contexts.map((part) => (part as HTMLElement).dataset.morph);

    const callsOf = (element: Element | null) =>
        animate.mock.calls.filter((_call, index) => animate.mock.contexts[index] === element);

    const callsOfCorner = (corner: string) =>
        animate.mock.calls.filter(
            (_call, index) =>
                (animate.mock.contexts[index] as HTMLElement).dataset.corner === corner
        );

    beforeEach(() => {
        vi.useFakeTimers();
        animate.mockClear();
        animations.length = 0;
        Object.defineProperty(Element.prototype, "animate", {
            configurable: true,
            writable: true,
            value: animate,
        });
    });

    afterEach(() => {
        Reflect.deleteProperty(Element.prototype, "animate");
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("should hide frame until animation starts", () => {
        const { frame } = setup({ origin: buildOrigin() });

        expect(frame.dataset.morph).toBe("pending");
        expect(animate).not.toHaveBeenCalled();

        playFrame();

        expect(frame.dataset.morph).toBeUndefined();
    });

    describe("border type", () => {
        it("should animate border pieces, fade content and background", () => {
            setup({ origin: buildOrigin() });

            playFrame();

            expect(animate).toHaveBeenCalledTimes(11);
            expect(animatedParts().filter((part) => part === "piece")).toHaveLength(8);
            expect(animate.mock.calls[0][1]).toMatchObject({
                duration: MODAL_ANIMATION_MS,
                direction: "normal",
            });
        });

        it("should fade background and content in place without animating media", () => {
            const { frame } = setup({ origin: buildOrigin(), withMedia: true });

            playFrame();

            const backgroundCalls = callsOf(frame.querySelector('[data-morph="background"]'));
            const contentCalls = callsOf(frame.querySelector('[data-morph="content"]'));
            const keyframesOf = (calls: typeof backgroundCalls) => calls.flatMap((call) => call[0]);

            expect(backgroundCalls).toHaveLength(1);
            expect(contentCalls).toHaveLength(1);
            [...keyframesOf(backgroundCalls), ...keyframesOf(contentCalls)].forEach((keyframe) => {
                expect(
                    Object.keys(keyframe).filter((key) => key !== "offset" && key !== "easing")
                ).toEqual(["opacity"]);
            });
            expect(callsOf(frame.querySelector("img"))).toHaveLength(0);
        });

        it("should move corner pieces from origin", () => {
            setup({ origin: buildOrigin() });

            playFrame();

            const [movement, growth] = callsOfCorner("br");

            expect(movement[0][0].translate).toBe(`${400 - 1216}px ${250 - 726}px`);
            expect(growth[0][0].clipPath).toBe(
                "inset(calc(100% - 16px) 0px 0px calc(100% - 16px))"
            );
            expect(growth[0][2].clipPath).toBe(
                "inset(calc(100% - (50% + 1px)) 0px 0px calc(100% - (50% + 1px)))"
            );
        });

        it("should keep oversized origin unclipped", () => {
            setup({ origin: buildOrigin(rect(10, 643, 500, 116)) }); // origin extends past the frame edges

            playFrame();

            expect(callsOfCorner("bl")[0][0][0].translate).toBe(`${10 - 64}px ${759 - 726}px`);
        });

        it("should start top-right border below notch", () => {
            const { frame } = setup({ origin: buildOrigin() });

            frame.style.setProperty("--morph-notch", "12px");
            playFrame();

            const [movement, growth] = callsOfCorner("tr");

            expect(movement[0][0].translate).toBe(`${400 - 1216}px ${200 - 74 - 12}px`);
            expect(growth[0][0].clipPath).toBe(
                "inset(0px 0px calc(100% - 28px) calc(100% - 16px))"
            );
        });

        it("should grow border pieces before landing", () => {
            setup({ origin: buildOrigin() });

            playFrame();

            const [movement, growth] = callsOfCorner("tl");
            const landed = movement[0].find((keyframe) => keyframe.translate === "0px 0px");
            const growing = growth[0].find(
                (keyframe) =>
                    keyframe.clipPath ===
                    "inset(0px calc(100% - (50% + 1px)) calc(100% - (50% + 1px)) 0px)"
            );
            const growthStart = growth[0].find((keyframe) => keyframe.easing)?.offset;

            expect(growthStart).toBeLessThan(landed?.offset ?? 0);
            expect(growing?.offset).toBeGreaterThan(landed?.offset ?? 0);
        });

        it("should fade content as border grows", () => {
            const { frame } = setup({ origin: buildOrigin() });

            playFrame();

            const [fade] = callsOf(frame.querySelector('[data-morph="content"]'));
            const [movement, growth] = callsOfCorner("tl");
            const fadeStart = fade[0].find((keyframe) => keyframe.opacity === 0 && keyframe.offset);
            const fadeEnd = fade[0].find((keyframe) => keyframe.opacity === 1 && keyframe.offset);
            const growthStart = growth[0].find((keyframe) => keyframe.easing)?.offset;
            const landed = movement[0].find((keyframe) => keyframe.translate === "0px 0px");

            expect(fadeStart?.offset).toBeGreaterThan(growthStart ?? 1);
            expect(fadeEnd?.offset).toBeGreaterThan(landed?.offset ?? 1);
            expect(fadeEnd?.offset).toBeLessThan(1);
        });

        it("should bounce frame on open", () => {
            const { frame } = setup({ origin: buildOrigin() });

            playFrame();

            const scales = callsOf(frame)[0]?.[0].map((keyframe) =>
                Number.parseFloat(String(keyframe.transform).slice("scale(".length))
            );

            expect(scales?.[0]).toBe(1);
            expect(Math.max(...(scales ?? []))).toBeGreaterThan(1);
            expect(Math.min(...(scales ?? []))).toBeLessThan(1);
            expect(scales?.at(-1)).toBe(1);
        });

        it("should reverse opening without bounce on close", () => {
            const { frame, rerender } = setup({ origin: buildOrigin() });

            playFrame();
            finishAnimations();
            animate.mockClear();
            rerender({ ready: true, closing: true });

            expect(animate).toHaveBeenCalledTimes(10);
            expect(animate.mock.contexts).not.toContain(frame);
            expect(animate.mock.calls[0][1]).toMatchObject({ direction: "reverse" });
        });

        it("should reverse mid-animation on close", () => {
            const { rerender } = setup({ origin: buildOrigin() });

            playFrame();
            animate.mockClear();
            rerender({ ready: true, closing: true });

            expect(animate).not.toHaveBeenCalled();
            expect(animations).toHaveLength(11);
            animations.forEach((animation) => expect(animation.reverse).toHaveBeenCalledOnce());
        });
    });

    describe("container type", () => {
        it("should scale container from origin and reveal content through it", () => {
            const { frame } = setup({ origin: buildOrigin(), grow: "container" });

            playFrame();

            const backgroundKeyframes = animate.mock.calls[0][0];
            const clip = callsOf(frame.querySelector('[data-morph="content"]')).find((call) =>
                call[0].some((keyframe) => keyframe.clipPath)
            );

            expect(animate).toHaveBeenCalledTimes(13);
            expect(backgroundKeyframes[0].transform).toBe(
                `translate(${100 - 64}px, ${200 - 74}px) scale(${300 / 1152}, ${50 / 652})`
            );
            expect(backgroundKeyframes[1].transform).toBe("translate(0px, 0px) scale(1, 1)");
            expect(clip?.[0][0].clipPath).toBe(
                `inset(${200 - 74}px ${1216 - 400}px ${726 - 250}px ${100 - 64}px)`
            );
            expect(clip?.[0][1].clipPath).toBe("inset(0px 0px 0px 0px)");
            expect(clip?.[0][1].offset).toBe(backgroundKeyframes[1].offset);
            expect(clip?.[0][0].easing).toBe(backgroundKeyframes[0].easing);
        });

        it("should scale media to cover background during container scaling", () => {
            const { frame } = setup({ origin: buildOrigin(), withMedia: true, grow: "container" });

            playFrame();

            const [mediaCall] = callsOf(frame.querySelector("img"));
            const cover = Math.max(300 / 1152, 50 / 200);

            expect(mediaCall[0][0].transform).toBe(
                `translate(${100 + 150 - (64 + 576)}px, ${200 + 25 - (300 + 100)}px) scale(${cover}, ${cover})`
            );
            expect(mediaCall[0][1].transform).toBe("translate(0px, 0px) scale(1, 1)");
            expect(mediaCall[0][1].offset).toBe(animate.mock.calls[0][0][1].offset); // media lands with the background
        });

        it("should fade content over most of the animation", () => {
            const { frame } = setup({ origin: buildOrigin(), grow: "container" });

            playFrame();

            const fade = callsOf(frame.querySelector('[data-morph="content"]')).find((call) =>
                call[0].some((keyframe) => keyframe.opacity === 1)
            );

            expect(fade?.[0].find((keyframe) => keyframe.opacity === 1)?.offset).toBeGreaterThan(
                0.9
            );
        });

        it("should reverse container scaling on close", () => {
            const { frame, rerender } = setup({ origin: buildOrigin(), grow: "container" });

            playFrame();
            finishAnimations();
            animate.mockClear();
            rerender({ ready: true, closing: true });

            expect(animate).toHaveBeenCalledTimes(12);
            expect(animate.mock.contexts).not.toContain(frame);
        });
    });

    it("should wait for final frame size", () => {
        const { frame, rerender } = setup({ origin: buildOrigin(), ready: false });

        playFrame();

        expect(frame.dataset.morph).toBeUndefined();
        expect(animate).not.toHaveBeenCalled();

        rerender({ ready: true, closing: false });
        playFrame();

        expect(animate).toHaveBeenCalledTimes(11);
    });

    it("should skip animation for reduced motion", () => {
        vi.stubGlobal("matchMedia", () => ({ matches: true }));
        const { frame, rerender } = setup({ origin: buildOrigin() });

        playFrame();
        rerender({ ready: true, closing: true });

        expect(frame.dataset.morph).toBeUndefined();
        expect(animate).not.toHaveBeenCalled();
    });
});
