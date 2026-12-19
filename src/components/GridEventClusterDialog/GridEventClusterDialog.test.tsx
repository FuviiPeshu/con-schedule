import { StrictMode } from "react";
import { MemoryRouter } from "react-router-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { MODAL_ANIMATION_MS } from "../../configuration";
import type { PositionedEvent } from "../../schedule.types";
import type { GridEventCluster } from "../../utils/gridLayout.utils";
import { GridEventClusterDialogComponent } from "./GridEventClusterDialog.component";

const buildCluster = (length: number, firstId: number, titlePrefix: string): GridEventCluster => ({
    id: firstId,
    events: Array.from({ length }, (_, index): PositionedEvent => ({
        event: {
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: firstId + index,
            title: `${titlePrefix} ${index + 1}`,
        },
        startMinute: 600,
        endMinute: 630,
        roomIndex: 0,
        laneIndex: index,
        laneCount: length,
        overlapGroupId: "0-dense",
    })),
    roomIndex: 0,
    startMinute: 600,
    endMinute: 630,
});

const renderDialog = (cluster: GridEventCluster | null, onClose = vi.fn(), strict = false) => {
    const content = (
        <MemoryRouter initialEntries={["/?date=2026-08-20&tag=Information&overlap=700"]}>
            <GridEventClusterDialogComponent cluster={cluster} onClose={onClose} />
        </MemoryRouter>
    );

    render(strict ? <StrictMode>{content}</StrictMode> : content);

    return onClose;
};

describe("Components / GridEventClusterDialog", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("should stay closed when cluster is not provided", () => {
        renderDialog(null);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should list every event as full card under a header with time and room", () => {
        renderDialog(buildCluster(4, 700, "Overlapping event"));

        const dialog = screen.getByRole("dialog", { name: "4 overlapping events" });

        expect(within(dialog).getByRole("heading", { name: "4 overlapping events" })).toBeVisible();
        expect(dialog.querySelector("header + span")).toHaveAttribute("aria-hidden", "true");
        expect(within(dialog).getByText("16:50 - 17:20")).toBeInTheDocument();
        expect(within(dialog).getAllByRole("link")).toHaveLength(4);
        expect(within(dialog).getByText("Overlapping event 4")).toBeInTheDocument();
        expect(within(dialog).getAllByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract)).toHaveLength(4);
        expect(within(dialog).getAllByText(EXAMPLE_EVENT_MOCK_DATA.room.name)).toHaveLength(5); // 4 cards + header
        expect(within(dialog).getAllByText("Conops")).toHaveLength(4);
        expect(within(dialog).getAllByText("John Eurofurence")).toHaveLength(4);
    });

    it("should keep dialog query in event links so Back restores it", () => {
        renderDialog(buildCluster(4, 700, "Overlapping event"));

        expect(screen.getAllByRole("link")[0]).toHaveAttribute(
            "href",
            "/event/700?date=2026-08-20&tag=Information&overlap=700"
        );
    });

    it("should keep large cluster scrollable with every full event card available", () => {
        renderDialog(buildCluster(256, 1000, "Large overlap event"));

        const dialog = screen.getByRole("dialog", { name: "256 overlapping events" });

        expect(within(dialog).getAllByRole("link")).toHaveLength(256);
        expect(within(dialog).getByText("Large overlap event 256")).toBeInTheDocument();
    });

    it("should handle close button click", () => {
        const onClose = renderDialog(buildCluster(4, 700, "Overlapping event"));

        fireEvent.click(screen.getByRole("button", { name: "Close overlapping events" }));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("should stay on screen while it closes and then ignore close requests", () => {
        vi.useFakeTimers();
        const onClose = vi.fn();
        const cluster = buildCluster(4, 700, "Overlapping event");
        const renderCluster = (shown: GridEventCluster | null) => (
            <MemoryRouter>
                <GridEventClusterDialogComponent cluster={shown} onClose={onClose} />
            </MemoryRouter>
        );
        const { rerender } = render(renderCluster(cluster));

        rerender(renderCluster(null));

        expect(screen.getByRole("dialog", { name: "4 overlapping events" })).toHaveAttribute(
            "open"
        );

        fireEvent.click(screen.getByRole("button", { name: "Close overlapping events" }));

        expect(onClose).not.toHaveBeenCalled();

        act(() => {
            vi.advanceTimersByTime(MODAL_ANIMATION_MS);
        });

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});
