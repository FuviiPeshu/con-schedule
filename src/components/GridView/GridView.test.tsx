import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    EXAMPLE_EVENT_MOCK_DATA,
    OTHER_EXAMPLE_EVENT_MOCK_DATA,
} from "../../__mocks__/schedule.mocks";
import type { EventSlot } from "../../api";
import { GridOrientation } from "../../schedule.types";
import { storageKeys } from "../../utils/storage.utils";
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
            name: "16:50 - 17:20 (30m) Opening Ceremony",
        });
    },
    get secondRoomEventLink() {
        return screen.getByRole("link", {
            name: "16:50 - 17:20 (30m) Second room event",
        });
    },
    get secondRoomEventLinkIfPresent() {
        return screen.queryByRole("link", {
            name: "16:50 - 17:20 (30m) Second room event",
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
    get hideAuditoriumButton() {
        return screen.getByRole("button", { name: "Hide Auditorium" });
    },
    get gridViewport() {
        return screen.getByTestId("grid-grid-viewport");
    },
};

const readUpdateParams = (updateSearchParams: ReturnType<typeof vi.fn>, query = "") => {
    const params = new URLSearchParams(query);
    updateSearchParams.mock.calls[0][0](params);
    return params;
};

describe("Components / GridView", () => {
    const updateSearchParams = vi.fn();
    const onRoomsDialogClose = vi.fn();
    const gridSettings = {
        onSwapOrientation: vi.fn(),
        followScroll: true,
        onFollowScrollChange: vi.fn(),
        onManageRooms: vi.fn(),
    };

    const renderGrid = ({
        events = [opening, secondRoom, lounge],
        filteredEvents = events,
        orientation = GridOrientation.Rooms,
        followScroll = true,
        roomsDialogOpen = false,
        entry = "/?date=2026-08-20",
    }: {
        events?: EventSlot[];
        filteredEvents?: EventSlot[];
        orientation?: GridOrientation;
        followScroll?: boolean;
        roomsDialogOpen?: boolean;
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
                    followScroll={followScroll}
                    gridSettings={gridSettings}
                    roomsDialogOpen={roomsDialogOpen}
                    onRoomsDialogClose={onRoomsDialogClose}
                />
            </MemoryRouter>
        );

    beforeEach(() => {
        window.localStorage.clear();
        updateSearchParams.mockClear();
        onRoomsDialogClose.mockClear();
        gridSettings.onSwapOrientation.mockClear();
        gridSettings.onManageRooms.mockClear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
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

    it("should hide room from its header without listing it on the page", () => {
        renderGrid();

        fireEvent.click(pageElements.hideSecondRoomButton);

        expect(pageElements.secondRoomEventLinkIfPresent).not.toBeInTheDocument();
        expect(pageElements.openingEventLink).toBeInTheDocument();
        expect(screen.queryByText("Hidden rooms")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Show Second Room" })).not.toBeInTheDocument();
    });

    it("should collapse simultaneous events from the same room into overlap cluster", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 800 + index,
            title: `Simultaneous event ${index + 1}`,
        }));

        renderGrid({ events: denseEvents });

        expect(screen.queryByText("Simultaneous event 1")).not.toBeInTheDocument();
        fireEvent.click(
            screen.getByRole("button", {
                name: "4 overlapping events, 16:50 - 17:20",
            })
        );

        expect(readUpdateParams(updateSearchParams, "date=2026-08-20").get("overlap")).toBe("800");
    });

    it("should open cluster dialog from the URL and remove param on close", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 800 + index,
            title: `Simultaneous event ${index + 1}`,
        }));

        renderGrid({ events: denseEvents, entry: "/?date=2026-08-20&overlap=802" });

        const dialog = screen.getByRole("dialog", { name: "4 overlapping events" });
        expect(within(dialog).getAllByRole("link")).toHaveLength(4);
        expect(
            screen.getByRole("button", { name: "4 overlapping events, 16:50 - 17:20" })
        ).toHaveAttribute("aria-expanded", "true");

        fireEvent.click(screen.getByRole("button", { name: "Close overlapping events" }));

        expect(
            readUpdateParams(updateSearchParams, "date=2026-08-20&overlap=802").has("overlap")
        ).toBe(false);
    });

    it("should restore cluster popup when its room column is hidden", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 800 + index,
            title: `Hidden-room event ${index + 1}`,
        }));
        window.localStorage.setItem(storageKeys.gridHiddenRooms, JSON.stringify(["Auditorium"]));

        renderGrid({ events: denseEvents, entry: "/?date=2026-08-20&overlap=800" });

        const dialog = screen.getByRole("dialog", { name: "4 overlapping events" });
        expect(within(dialog).getAllByRole("link")).toHaveLength(4);
        expect(within(dialog).getByText("Hidden-room event 4")).toBeInTheDocument();
    });

    it("should restore cluster popup when filters remove its events from the visible Grid", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 810 + index,
            title: `Filtered event ${index + 1}`,
        }));

        renderGrid({
            events: denseEvents,
            filteredEvents: [],
            entry: "/?date=2026-08-20&overlap=810",
        });

        const dialog = screen.getByRole("dialog", { name: "4 overlapping events" });
        expect(within(dialog).getAllByRole("link")).toHaveLength(4);
        expect(within(dialog).getByText("Filtered event 4")).toBeInTheDocument();
    });

    it("should resolve same cluster when filtering removes its anchor event", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 820 + index,
            title: `Partially filtered event ${index + 1}`,
        }));

        renderGrid({
            events: denseEvents,
            filteredEvents: denseEvents.slice(1),
            entry: "/?date=2026-08-20&overlap=821",
        });

        const dialog = screen.getByRole("dialog", { name: "4 overlapping events" });
        expect(within(dialog).getAllByRole("link")).toHaveLength(4);
        expect(within(dialog).getByText("Partially filtered event 4")).toBeInTheDocument();
    });

    it("should highlight only room and time labels when cluster is hovered", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 820 + index,
            title: `Dense event ${index + 1}`,
        }));
        renderGrid({ events: denseEvents });

        const cluster = screen.getByRole("button", {
            name: "4 overlapping events, 16:50 - 17:20",
        });
        fireEvent.mouseEnter(cluster);

        const roomLabel = screen.getByText("Auditorium").closest("div");
        expect(roomLabel).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("16:00")).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        fireEvent.mouseLeave(cluster);

        expect(roomLabel).not.toHaveAttribute("data-highlighted");
        expect(screen.getByText("16:00")).not.toHaveAttribute("data-highlighted");
    });

    it("should keep empty grid and show correct message when every room of the day is hidden", () => {
        renderGrid({ events: [opening], entry: "/?date=2026-08-20" });

        fireEvent.click(pageElements.hideAuditoriumButton);

        expect(
            screen.getByText("All rooms are hidden. Open Grid settings to show some of them.")
        ).toBeInTheDocument();
        expect(pageElements.gridViewport).toBeInTheDocument();
        expect(screen.queryByText("Hidden rooms")).not.toBeInTheDocument();
    });

    it("should resize room column from its header handle with the keyboard", () => {
        renderGrid();

        const handle = screen.getByRole("button", { name: "Resize Auditorium column" });
        fireEvent.keyDown(handle, { key: "ArrowRight" });

        const storedWidths = JSON.parse(
            window.localStorage.getItem(storageKeys.gridRoomWidths) ?? "{}"
        ) as Record<string, number>;
        expect(storedWidths.Auditorium).toBe(266);
    });

    it("should keep empty grid and show correct message when no event matches the filters", () => {
        renderGrid({ filteredEvents: [] });

        expect(screen.getByText("No events match current filters.")).toBeInTheDocument();
        expect(pageElements.gridViewport).toBeInTheDocument();
    });

    it("should keep empty grid in timeline mode as well", () => {
        renderGrid({ filteredEvents: [], orientation: GridOrientation.Times });

        expect(screen.getByText("No events match current filters.")).toBeInTheDocument();
        expect(pageElements.gridViewport).toBeInTheDocument();
    });

    it("should highlight event's room and time labels while hovering", () => {
        renderGrid();

        const roomLabel = screen.getByText("Auditorium").closest("div");
        fireEvent.mouseEnter(pageElements.openingEventLink);

        expect(roomLabel).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("16:00")).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        fireEvent.mouseLeave(pageElements.openingEventLink);

        expect(roomLabel).not.toHaveAttribute("data-highlighted");
        expect(screen.getByText("18:00")).not.toHaveAttribute("data-highlighted");
    });

    it("should retain event's active labels while it is keyboard-focused", () => {
        renderGrid();

        fireEvent.mouseEnter(pageElements.openingEventLink);
        fireEvent.focus(pageElements.openingEventLink);
        fireEvent.mouseLeave(pageElements.openingEventLink);

        expect(screen.getByText("Auditorium").closest("div")).toHaveAttribute(
            "data-highlighted",
            "true"
        );
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        fireEvent.blur(pageElements.openingEventLink);

        expect(screen.getByText("Auditorium").closest("div")).not.toHaveAttribute(
            "data-highlighted"
        );
        expect(screen.getByText("18:00")).not.toHaveAttribute("data-highlighted");
    });

    it("should dim other events while one is hovered or focused", () => {
        renderGrid();

        fireEvent.mouseEnter(pageElements.openingEventLink);

        expect(pageElements.secondRoomEventLink).toHaveStyle({ opacity: "0.32" });
        expect(pageElements.openingEventLink).not.toHaveStyle({ opacity: "0.32" });

        fireEvent.mouseLeave(pageElements.openingEventLink);

        expect(pageElements.secondRoomEventLink).not.toHaveStyle({ opacity: "0.32" });

        fireEvent.focus(pageElements.secondRoomEventLink);

        expect(pageElements.openingEventLink).toHaveStyle({ opacity: "0.32" });
        expect(pageElements.secondRoomEventLink).not.toHaveStyle({ opacity: "0.32" });
    });

    it("should dim events outside hovered cluster", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 830 + index,
            title: `Dense event ${index + 1}`,
        }));
        renderGrid({ events: [...denseEvents, secondRoom] });

        const cluster = screen.getByRole("button", { name: "4 overlapping events, 16:50 - 17:20" });
        fireEvent.mouseEnter(cluster);

        expect(pageElements.secondRoomEventLink).toHaveStyle({ opacity: "0.32" });

        fireEvent.mouseLeave(cluster);

        expect(pageElements.secondRoomEventLink).not.toHaveStyle({ opacity: "0.32" });
    });

    it("should highlight room row and time labels in timeline mode", () => {
        renderGrid({ orientation: GridOrientation.Times });

        const roomLabel = screen.getByText("Auditorium").closest("div");
        fireEvent.focus(pageElements.openingEventLink);

        expect(roomLabel).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("16:00")).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        fireEvent.blur(pageElements.openingEventLink);

        expect(roomLabel).not.toHaveAttribute("data-highlighted");
    });

    it("should keep settings in the top left corner", () => {
        renderGrid({ filteredEvents: [] });

        fireEvent.click(screen.getByRole("button", { name: "Grid settings" }));
        fireEvent.click(screen.getByRole("button", { name: "Swap columns and rows" }));

        expect(gridSettings.onSwapOrientation).toHaveBeenCalledOnce();
    });

    it("should show events of named day without times and without time marks", () => {
        const unscheduled: EventSlot = {
            ...opening,
            id: 900,
            title: "Unscheduled event",
            dayKey: "Unscheduled",
            start: null,
            end: null,
            duration: 45,
        };

        renderGrid({ events: [opening, unscheduled], entry: "/?date=Unscheduled" });

        expect(screen.getByRole("button", { name: "Unscheduled (1 events)" })).toHaveAttribute(
            "aria-pressed",
            "true"
        );
        expect(
            screen.getByRole("link", { name: "TBD (45m) Unscheduled event" })
        ).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /Opening Ceremony/ })).not.toBeInTheDocument();
        expect(screen.queryByText("16:00")).not.toBeInTheDocument();
    });

    it("should render the same events in timeline mode", () => {
        renderGrid({ orientation: GridOrientation.Times });

        expect(pageElements.openingEventLink).toBeInTheDocument();
    });

    it("should hide and show rooms from visible rooms dialog", () => {
        renderGrid({ roomsDialogOpen: true });

        const dialog = screen.getByRole("dialog", { name: "Visible rooms" });

        expect(within(dialog).getByRole("checkbox", { name: "Second Room" })).toBeChecked();

        fireEvent.click(within(dialog).getByRole("checkbox", { name: "Second Room" }));

        expect(within(dialog).getByRole("checkbox", { name: "Second Room" })).not.toBeChecked();
        expect(pageElements.secondRoomEventLinkIfPresent).not.toBeInTheDocument();
        expect(pageElements.openingEventLink).toBeInTheDocument();

        fireEvent.click(within(dialog).getByRole("checkbox", { name: "Second Room" }));

        expect(pageElements.secondRoomEventLink).toBeInTheDocument();
    });

    it("should keep dialog open and list every room after all of them are hidden", () => {
        renderGrid({ roomsDialogOpen: true });

        const dialog = screen.getByRole("dialog", { name: "Visible rooms" });
        fireEvent.click(within(dialog).getByRole("button", { name: "Clear" }));

        expect(screen.getByText(/All rooms are hidden/)).toBeInTheDocument();
        expect(within(dialog).getByRole("checkbox", { name: "Auditorium" })).not.toBeChecked();
        expect(within(dialog).getByRole("checkbox", { name: "Fursuit Lounge" })).not.toBeChecked();
        expect(within(dialog).getByText("0 of 2 matching current filters")).toBeInTheDocument();
        expect(within(dialog).getByText("3 rooms overall")).toBeInTheDocument();
    });

    it("should tell timeline mode cards how much of the lane is visible", () => {
        vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(1000);

        renderGrid({ orientation: GridOrientation.Times });

        // room label column takes 176px of the viewport
        expect(
            pageElements.openingEventLink
                .closest<HTMLElement>("[style*='--grid-visible-width']")
                ?.style.getPropertyValue("--grid-visible-width")
        ).toBe("824px");
    });

    it("should not publish visible lane width when in normal room mode", () => {
        renderGrid();

        expect(
            pageElements.openingEventLink.closest("[style*='--grid-visible-width']")
        ).not.toBeInTheDocument();
    });
});
