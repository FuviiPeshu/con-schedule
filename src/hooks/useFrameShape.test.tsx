import { useRef } from "react";
import type { CSSProperties } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useFrameShape } from "./useFrameShape";

const tabStyle = { "--tab-depth": "16px", "--tab-bevel": "32px" } as CSSProperties;

const Harness = ({ withTab }: { withTab: boolean }) => {
    const frameRef = useRef<HTMLDivElement>(null);

    useFrameShape(frameRef);

    return (
        <div ref={frameRef} data-testid="frame">
            {withTab && (
                <a data-morph-tab style={tabStyle}>
                    Mock Tab
                </a>
            )}
        </div>
    );
};

const sizeTab = (width: number, height: number) => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(width);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);
};

const getFrameVariable = (name: string) => screen.getByTestId("frame").style.getPropertyValue(name);

describe("Hooks / useFrameShape", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("should keep rectangle without tab", () => {
        render(<Harness withTab={false} />);

        expect(getFrameVariable("--morph-background-clip-path")).toBe("none");
        expect(getFrameVariable("--morph-border-clip-path")).toContain(
            "polygon(evenodd, 0px 0px, 100% 0px"
        );
        expect(getFrameVariable("--morph-notch")).toBe("0px");
    });

    it("should step frame down beside tab", () => {
        sizeTab(287, 64);
        render(<Harness withTab />);

        // tab is 255px wide before its side slants 8px over its 16px depth
        expect(getFrameVariable("--morph-background-clip-path")).toBe(
            "polygon(0px 0px, 255px 0px, 263px 16px, 100% 16px, 100% 100%, 0px 100%)"
        );
        expect(getFrameVariable("--morph-border-clip-path")).toContain(
            "255px 0px, 263px 16px, 100% 16px"
        );
        expect(getFrameVariable("--morph-notch")).toBe("16px");
    });

    it("should keep tab inside border with room for edge rim", () => {
        sizeTab(287, 64);
        render(<Harness withTab />);

        expect(getFrameVariable("--morph-tab")).toBe(
            "polygon(2px 2px, calc(100% - 33.24px) 2px, calc(100% - 2.24px) 100%, 2px 100%)"
        );
        expect(getFrameVariable("--morph-tab-fill")).toBe(
            "polygon(4px 4px, calc(100% - 34.47px) 4px, calc(100% - 5.47px) calc(100% - 2px), 4px calc(100% - 2px))"
        );
    });

    it("should keep rectangle when tab has no size", () => {
        render(<Harness withTab />);

        expect(getFrameVariable("--morph-background-clip-path")).toBe("none");
    });

    it("should update shape when tab appears", () => {
        sizeTab(287, 64);
        const { rerender } = render(<Harness withTab={false} />);

        expect(getFrameVariable("--morph-background-clip-path")).toBe("none");

        rerender(<Harness withTab />);

        expect(getFrameVariable("--morph-background-clip-path")).toContain("255px 0px");
    });

    it("should update shape when tab resizes", () => {
        let notifyResize: () => void = () => undefined;

        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    notifyResize = callback;
                }
                observe = vi.fn();
                disconnect = vi.fn();
            }
        );
        sizeTab(287, 64);
        render(<Harness withTab />);
        sizeTab(207, 44);
        notifyResize();

        expect(getFrameVariable("--morph-background-clip-path")).toContain(
            "175px 0px, 186.64px 16px"
        );
    });
});
