import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    EXAMPLE_EVENT_MOCK_DATA,
    OTHER_EXAMPLE_EVENT_MOCK_DATA,
} from "../../__mocks__/schedule.mocks";
import type { EventSlot } from "../../api";
import { GridOrientation } from "../../schedule.types";
import { GridViewComponent } from "./GridView.component";

const opening = EXAMPLE_EVENT_MOCK_DATA; // Auditorium, 2026-08-20
const secondRoom: EventSlot = {
    ...EXAMPLE_EVENT_MOCK_DATA,
    id: 622,
    title: "Second room event",
    room: { id: 2, name: "Second Room" },
};
const lounge = OTHER_EXAMPLE_EVENT_MOCK_DATA; // Fursuit Lounge, 2026-08-21

const pageElements = {
    get openingEventLink() {
        return screen.getByRole("link", {
            name: "16:50 Opening Ceremony Auditorium / 30m",
        });
    },
    get secondRoomEventLink() {
        return screen.getByRole("link", {
            name: "16:50 Second room event Second Room / 30m",
        });
    },
    get secondRoomEventLinkIfPresent() {
        return screen.queryByRole("link", {
            name: "16:50 Second room event Second Room / 30m",
        });
    },
    get thursdayButton() {
        return screen.getByRole("button", { name: "Thursday (20th\u00A0August) (2 events)" });
    },
    get fridayButton() {
        return screen.getByRole("button", { name: "Friday (21st\u00A0August) (1 events)" });
    },
    get hideSecondRoomButton() {
        return screen.getByRole("button", { name: "Hide Second Room" });
    },
    get showSecondRoomButton() {
        return screen.getByRole("button", { name: "Show Second Room" });
    },
    get hideAuditoriumButton() {
        return screen.getByRole("button", { name: "Hide Auditorium" });
    },
    get swapOrientationButton() {
        return screen.getByRole("button", { name: "Swap columns and rows" });
    },
};

const readUpdateParams = (updateSearchParams: ReturnType<typeof vi.fn>, query = "") => {
    const params = new URLSearchParams(query);
    updateSearchParams.mock.calls[0][0](params);
    return params;
};

describe("Components / GridView", () => {
    const updateSearchParams = vi.fn();
    const onOrientationChange = vi.fn();

    const renderGrid = ({
        events = [opening, secondRoom, lounge],
        filteredEvents = events,
        orientation = GridOrientation.Rooms,
        entry = "/?date=2026-08-20",
    }: {
        events?: EventSlot[];
        filteredEvents?: EventSlot[];
        orientation?: GridOrientation;
        entry?: string;
    } = {}) =>
        render(
            <MemoryRouter initialEntries={[entry]}>
                <GridViewComponent
                    events={events}
                    filteredEvents={filteredEvents}
                    scheduleContentRef={{ current: null }}
                    updateSearchParams={updateSearchParams}
                    orientation={orientation}
                    onOrientationChange={onOrientationChange}
                />
            </MemoryRouter>
        );

    beforeEach(() => {
        window.localStorage.clear();
        updateSearchParams.mockClear();
        onOrientationChange.mockClear();
    });

    it("should show selected day's events as links that keep the schedule query", () => {
        renderGrid({ entry: "/?date=2026-08-20&room=Auditorium" });

        expect(pageElements.openingEventLink).toHaveAttribute(
            "href",
            "/event/621?date=2026-08-20&room=Auditorium"
        );
        expect(pageElements.secondRoomEventLink).toBeInTheDocument();
        expect(screen.queryByText("Fursuit Lounge - Fri")).not.toBeInTheDocument();
    });

    it("should mark selected day and select another one through the URL", () => {
        renderGrid();

        expect(pageElements.thursdayButton).toHaveAttribute("aria-pressed", "true");

        fireEvent.click(pageElements.fridayButton);

        expect(readUpdateParams(updateSearchParams, "page=2").get("date")).toBe("2026-08-21");
    });

    it("should disable days without matching events but keep them visible", () => {
        renderGrid({ filteredEvents: [lounge], entry: "/?date=2026-08-21" });

        expect(pageElements.thursdayButton).toBeDisabled();
        expect(pageElements.fridayButton).toBeEnabled();
    });

    it("should hide a room, list it as hidden, and show it again", () => {
        renderGrid();

        fireEvent.click(pageElements.hideSecondRoomButton);

        expect(pageElements.secondRoomEventLinkIfPresent).not.toBeInTheDocument();
        expect(pageElements.openingEventLink).toBeInTheDocument();

        fireEvent.click(pageElements.showSecondRoomButton);

        expect(pageElements.secondRoomEventLink).toBeInTheDocument();
    });

    it("should explain when every room of the day is hidden", () => {
        renderGrid({ events: [opening], entry: "/?date=2026-08-20" });

        fireEvent.click(pageElements.hideAuditoriumButton);

        expect(
            screen.getByText(
                "All room columns are hidden. Remove at least one room from the hidden list above."
            )
        ).toBeInTheDocument();
    });

    it("should resize a room column from its header handle with the keyboard", () => {
        renderGrid();

        const handle = screen.getByRole("button", { name: "Resize Auditorium column" });
        fireEvent.keyDown(handle, { key: "ArrowRight" });

        const storedWidths = JSON.parse(
            window.localStorage.getItem("con-schedule:EF30:grid:room-widths") ?? "{}"
        ) as Record<string, number>;
        expect(storedWidths.Auditorium).toBe(266);
    });

    it("should explain when no event matches the filters", () => {
        renderGrid({ filteredEvents: [] });

        expect(screen.getByText("No events match current filters.")).toBeInTheDocument();
    });

    it("should ask to swap between room and time orientation", () => {
        renderGrid();

        fireEvent.click(pageElements.swapOrientationButton);

        expect(onOrientationChange).toHaveBeenCalledWith(GridOrientation.Times);
    });

    it("should render the same events in the time orientation", () => {
        renderGrid({ orientation: GridOrientation.Times });

        expect(pageElements.openingEventLink).toBeInTheDocument();

        fireEvent.click(pageElements.swapOrientationButton);

        expect(onOrientationChange).toHaveBeenCalledWith(GridOrientation.Rooms);
    });
});
