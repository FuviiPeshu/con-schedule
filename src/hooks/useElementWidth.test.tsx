import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useElementWidth } from "./useElementWidth";

const Harness = ({ version = 0 }: { version?: number }) => {
    const [ref, width] = useElementWidth<HTMLDivElement>();

    return (
        <div>
            <div key={version} ref={ref} data-testid="measured" />
            <output data-testid="width">{width}</output>
        </div>
    );
};

const mockWidth = (width: number) =>
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width } as DOMRect);

describe("Hooks / useElementWidth", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("should measure element on mount", () => {
        mockWidth(480);

        render(<Harness />);

        expect(screen.getByTestId("width")).toHaveTextContent("480");
    });

    it("should measure even when ResizeObserver is unavailable", () => {
        vi.stubGlobal("ResizeObserver", undefined);
        mockWidth(480);

        render(<Harness />);

        expect(screen.getByTestId("width")).toHaveTextContent("480");
    });

    it("should follow resizes and stop observing on unmount", () => {
        const callbacks: Array<() => void> = [];
        const disconnect = vi.fn();
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    callbacks.push(callback);
                }
                observe() {}
                disconnect = disconnect;
            }
        );
        const measure = mockWidth(480);

        const { unmount } = render(<Harness />);
        measure.mockReturnValue({ width: 300 } as DOMRect);
        act(() => callbacks.forEach((callback) => callback()));

        expect(screen.getByTestId("width")).toHaveTextContent("300");

        unmount();

        expect(disconnect).toHaveBeenCalled();
    });

    it("should remeasure and observe a replacement element", () => {
        const callbacks: Array<() => void> = [];
        const observed: Element[] = [];
        const disconnect = vi.fn();
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    callbacks.push(callback);
                }
                observe(element: Element) {
                    observed.push(element);
                }
                disconnect = disconnect;
            }
        );
        const measuredWidth = { value: 480 };
        const measure = vi
            .spyOn(HTMLElement.prototype, "getBoundingClientRect")
            .mockImplementation(() => ({ width: measuredWidth.value }) as DOMRect);

        const { rerender } = render(<Harness />);
        const original = screen.getByTestId("measured");
        expect(screen.getByTestId("width")).toHaveTextContent("480");

        measuredWidth.value = 320;
        rerender(<Harness version={1} />);

        expect(screen.getByTestId("measured")).not.toBe(original);
        expect(screen.getByTestId("width")).toHaveTextContent("320");
        expect(observed).toHaveLength(2);
        expect(observed[0]).toBe(original);
        expect(observed[1]).toBe(screen.getByTestId("measured"));
        expect(disconnect).toHaveBeenCalledOnce();
        expect(measure).toHaveBeenCalled();
    });
});
