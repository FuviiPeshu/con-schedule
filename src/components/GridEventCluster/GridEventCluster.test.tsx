import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { GridOrientation } from "../../schedule.types";
import type { PositionedEvent } from "../../schedule.types";
import type { GridEventCluster } from "../../utils/gridLayout.utils";
import { GridEventClusterComponent } from "./GridEventCluster.component";

const positionedEvents: PositionedEvent[] = Array.from({ length: 4 }, (_, index) => ({
    event: { ...EXAMPLE_EVENT_MOCK_DATA, id: 700 + index },
    startMinute: 600,
    endMinute: 630,
    roomIndex: 0,
    laneIndex: index,
    laneCount: 4,
    overlapGroupId: "0-dense",
}));

const cluster: GridEventCluster = {
    id: 700,
    events: positionedEvents,
    roomIndex: 0,
    startMinute: 600,
    endMinute: 630,
};

const renderCluster = ({
    expanded = false,
    layout = { top: 4, left: 8, width: 240, height: 140 },
    orientation,
}: {
    expanded?: boolean;
    layout?: { top: number; left: number; width: number; height: number };
    orientation?: GridOrientation;
} = {}) => {
    const handlers = { onOpen: vi.fn(), onHoverChange: vi.fn(), onFocusChange: vi.fn() };

    render(
        <GridEventClusterComponent
            cluster={cluster}
            layout={layout}
            orientation={orientation}
            active={false}
            expanded={expanded}
            controlsId="dialog-id"
            {...handlers}
        />
    );

    return handlers;
};

const triggerName = "4 overlapping events, 16:50 - 17:20";

const focusWithKeyboard = (element: HTMLElement) => {
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => element.focus());
};

describe("Components / GridEventCluster", () => {
    it("should present dense group as one labelled control", () => {
        renderCluster();

        const trigger = screen.getByRole("button", { name: triggerName });

        expect(trigger).toHaveAttribute("aria-controls", "dialog-id");
        expect(trigger).toHaveAttribute("aria-expanded", "false");
        expect(screen.getByText("4")).toBeInTheDocument();
        expect(screen.getByText("16:50 - 17:20")).toBeInTheDocument();
    });

    it("should reflect expanded state", () => {
        renderCluster({ expanded: true });

        expect(screen.getByRole("button", { name: triggerName })).toHaveAttribute(
            "aria-expanded",
            "true"
        );
    });

    it("should trigger onOpen when clicked", () => {
        const { onOpen } = renderCluster();

        fireEvent.click(screen.getByRole("button", { name: triggerName }));

        expect(onOpen).toHaveBeenCalledWith(cluster);
    });

    it("should report hover and focus changes", () => {
        const { onHoverChange, onFocusChange } = renderCluster();
        const trigger = screen.getByRole("button", { name: triggerName });

        fireEvent.mouseEnter(trigger);
        fireEvent.mouseLeave(trigger);
        focusWithKeyboard(trigger);
        act(() => trigger.blur());

        expect(onHoverChange.mock.calls).toEqual([[true], [false]]);
        expect(onFocusChange.mock.calls).toEqual([[true], [false]]);
    });

    it("should not report focus that is not visible as one", () => {
        const { onFocusChange } = renderCluster();
        const trigger = screen.getByRole("button", { name: triggerName });

        fireEvent.mouseDown(trigger); // (like focus that a closing dialog gives back after a click)
        act(() => trigger.focus());

        expect(onFocusChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it("should drop time range when cell is too small", () => {
        renderCluster({ layout: { top: 0, left: 0, width: 120, height: 60 } });

        expect(screen.queryByText("16:50 - 17:20")).not.toBeInTheDocument();
        expect(screen.queryByText("up to 4 at once")).not.toBeInTheDocument();
    });

    it("should display how many events run at once", () => {
        renderCluster();

        expect(screen.getByText("up to 4 at once")).toBeInTheDocument();
    });

    it("should draw bar per event in its lane", () => {
        renderCluster();

        const bars = [...document.querySelectorAll("rect")];

        expect(bars).toHaveLength(4);
        expect(bars.map((bar) => bar.getAttribute("x"))).toEqual(["0", "25", "50", "75"]);
        expect(bars.every((bar) => bar.getAttribute("width") === "25")).toBe(true);
        expect(bars.every((bar) => bar.getAttribute("height") === "100")).toBe(true);
    });

    it("should stack lanes along the other axis when in timeline mode", () => {
        renderCluster({ orientation: GridOrientation.Times });

        const bars = [...document.querySelectorAll("rect")];

        expect(bars.map((bar) => bar.getAttribute("y"))).toEqual(["0", "25", "50", "75"]);
        expect(bars.every((bar) => bar.getAttribute("height") === "25")).toBe(true);
        expect(bars.every((bar) => bar.getAttribute("width") === "100")).toBe(true);
    });

    it("should fade previous look over new one", () => {
        render(
            <GridEventClusterComponent
                cluster={cluster}
                layout={{ top: 4, left: 8, width: 240, height: 140 }}
                orientation={GridOrientation.Times}
                ghost={{
                    layout: { top: 4, left: 8, width: 120, height: 200 },
                    orientation: GridOrientation.Rooms,
                }}
                active={false}
                expanded={false}
                controlsId="dialog-id"
                onOpen={vi.fn()}
                onHoverChange={vi.fn()}
                onFocusChange={vi.fn()}
            />
        );

        const [previous, current] = screen
            .getAllByText("events overlap")
            .map((label) => label.parentElement!);

        expect(screen.getAllByRole("button")).toHaveLength(1);
        expect(previous).toHaveAttribute("aria-hidden", "true");
        expect(current).not.toHaveAttribute("aria-hidden");
    });
});
