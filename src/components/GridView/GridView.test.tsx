import { MemoryRouter } from "react-router-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    EXAMPLE_EVENT_MOCK_DATA,
    OTHER_EXAMPLE_EVENT_MOCK_DATA,
} from "../../__mocks__/schedule.mocks";
import type { EventSlot } from "../../api";
import { GridOrientation } from "../../schedule.types";
import { DURATION } from "../../styles/stylePrimitives";
import { STORAGE_KEYS } from "../../utils/storage.utils";
import { FloatingActionsContext } from "../ScrollToTopCorner";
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
    get secondRoomEventLinkQuery() {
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
    get overlapClusterButton() {
        return screen.getByRole("button", {
            name: "4 overlapping events, 16:50 - 17:20",
        });
    },
    get overlappingEventsDialog() {
        return screen.getByRole("dialog", { name: "4 overlapping events" });
    },
    get visibleRoomsDialog() {
        return screen.getByRole("dialog", { name: "Visible rooms" });
    },
    get secondRoomVisibilityCheckbox() {
        return screen.getByRole("checkbox", { name: "Second Room" });
    },
    get resizeAuditoriumButton() {
        return screen.getByRole("button", { name: "Resize Auditorium column" });
    },
    get resizeAuditoriumButtonQuery() {
        return screen.queryByRole("button", { name: "Resize Auditorium column" });
    },
    get resetViewButton() {
        return screen.getByRole("button", { name: "Reset view" });
    },
    get scrollGridToLeftButton() {
        return screen.getByRole("button", { name: "Scroll grid to left" });
    },
    get scrollGridToLeftButtonQuery() {
        return screen.queryByRole("button", { name: "Scroll grid to left" });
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

const focusWithKeyboard = (element: HTMLElement) => {
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => element.focus());
};

let animationFrames = new Map<number, FrameRequestCallback>();
let nextAnimationFrameId = 1;

const mockAnimationFrames = () => {
    animationFrames = new Map();
    nextAnimationFrameId = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
        const id = nextAnimationFrameId++;
        animationFrames.set(id, callback);
        return id;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
        animationFrames.delete(id);
    });
};

const runNextAnimationFrame = () => {
    const callbacks = [...animationFrames.values()];
    animationFrames.clear();

    act(() => callbacks.forEach((callback) => callback(0)));
};

const runRoomTransitionFrames = () => {
    runNextAnimationFrame();
    runNextAnimationFrame();
};

describe("Components / GridView", () => {
    const updateSearchParams = vi.fn();
    const onRoomsDialogClose = vi.fn();
    const onResetView = vi.fn();
    let corner: HTMLDivElement;
    const gridSettings = {
        onSwapOrientation: vi.fn(),
        followScroll: true,
        onFollowScrollChange: vi.fn(),
        onManageRooms: vi.fn(),
        onResetView,
    };

    const buildGrid = ({
        events = [opening, secondRoom, lounge],
        filteredEvents = events,
        orientation = GridOrientation.Rooms,
        followScroll = true,
        defaultFollowScroll = true,
        resetVersion = 0,
        roomsDialogOpen = false,
        entry = "/?date=2026-08-20",
    }: {
        events?: EventSlot[];
        filteredEvents?: EventSlot[];
        orientation?: GridOrientation;
        followScroll?: boolean;
        defaultFollowScroll?: boolean;
        resetVersion?: number;
        roomsDialogOpen?: boolean;
        entry?: string;
    } = {}) => (
        <FloatingActionsContext
            value={{
                scrollPanel: null,
                setScrollPanel: vi.fn(),
                plain: true,
                setPlain: vi.fn(),
                controlsRow: corner,
                setControlsRow: vi.fn(),
            }}
        >
            <MemoryRouter initialEntries={[entry]}>
                <GridViewComponent
                    events={events}
                    filteredEvents={filteredEvents}
                    scheduleContentRef={{ current: null }}
                    updateSearchParams={updateSearchParams}
                    orientation={orientation}
                    followScroll={followScroll}
                    defaultFollowScroll={defaultFollowScroll}
                    resetVersion={resetVersion}
                    gridSettings={{ ...gridSettings, followScroll }}
                    roomsDialogOpen={roomsDialogOpen}
                    onRoomsDialogClose={onRoomsDialogClose}
                />
            </MemoryRouter>
        </FloatingActionsContext>
    );

    const renderGrid = (options: Parameters<typeof buildGrid>[0] = {}) => {
        const view = render(buildGrid(options));

        return {
            ...view,
            switchOrientation: (orientation: GridOrientation) =>
                view.rerender(buildGrid({ ...options, orientation })),
        };
    };

    const mockViewportOverflow = (overflowing: boolean) => {
        vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (
            this: Element
        ) {
            return this.getAttribute("data-testid") === "grid-grid-viewport" ? 800 : 0;
        });
        vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (
            this: Element
        ) {
            return this.getAttribute("data-testid") === "grid-grid-viewport"
                ? overflowing
                    ? 1800
                    : 800
                : 0;
        });
    };

    beforeEach(() => {
        corner = document.createElement("div");
        document.body.append(corner);
        window.localStorage.clear();
        updateSearchParams.mockClear();
        onRoomsDialogClose.mockClear();
        onResetView.mockClear();
        gridSettings.onSwapOrientation.mockClear();
        gridSettings.onFollowScrollChange.mockClear();
        gridSettings.onManageRooms.mockClear();
    });

    afterEach(() => {
        corner.remove();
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

        expect(
            screen.getByRole("button", { name: "Thursday (20th\u00A0August) (0 events)" })
        ).toBeDisabled();
        expect(pageElements.fridayButton).toBeEnabled();
    });

    it("should hide room from its header without listing it on the page", () => {
        vi.useFakeTimers();
        renderGrid();
        mockAnimationFrames();

        fireEvent.click(pageElements.hideSecondRoomButton);
        runRoomTransitionFrames();
        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(pageElements.secondRoomEventLinkQuery).not.toBeInTheDocument();
        expect(pageElements.openingEventLink).toBeInTheDocument();
        expect(screen.queryByText("Hidden rooms")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Show Second Room" })).not.toBeInTheDocument();
        vi.useRealTimers();
    });

    it("should collapse hidden room before removing it", () => {
        vi.useFakeTimers();
        renderGrid();
        mockAnimationFrames();
        const link = pageElements.secondRoomEventLink;
        const header = screen.getByTitle("Second Room");

        fireEvent.click(pageElements.hideSecondRoomButton);

        expect(header).toHaveAttribute("data-changing");
        expect(header).not.toHaveAttribute("data-collapsing");
        expect(link).not.toHaveAttribute("data-collapsing");

        runNextAnimationFrame();

        expect(link).not.toHaveAttribute("data-collapsing");

        runNextAnimationFrame();

        expect(link).toHaveAttribute("data-collapsing");
        expect(link).toHaveAttribute("inert");
        expect(link.style.width).toBe("0px");
        expect(header).toHaveStyle({ width: "0px" });
        expect(pageElements.openingEventLink).not.toHaveAttribute("data-collapsing");

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(link).not.toBeInTheDocument();
        expect(screen.queryByTitle("Second Room")).not.toBeInTheDocument();
        vi.useRealTimers();
    });

    it("should collapse simultaneous events from the same room into overlap cluster", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 800 + index,
            title: `Simultaneous event ${index + 1}`,
        }));

        renderGrid({ events: denseEvents });

        expect(screen.queryByText("Simultaneous event 1")).not.toBeInTheDocument();
        fireEvent.click(pageElements.overlapClusterButton);

        expect(readUpdateParams(updateSearchParams, "date=2026-08-20").get("overlap")).toBe("800");
    });

    it("should open cluster dialog from the URL and remove param on close", () => {
        const denseEvents = Array.from({ length: 4 }, (_, index) => ({
            ...opening,
            id: 800 + index,
            title: `Simultaneous event ${index + 1}`,
        }));

        renderGrid({ events: denseEvents, entry: "/?date=2026-08-20&overlap=802" });

        const dialog = pageElements.overlappingEventsDialog;
        expect(within(dialog).getAllByRole("link")).toHaveLength(4);
        expect(pageElements.overlapClusterButton).toHaveAttribute("aria-expanded", "true");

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
        window.localStorage.setItem(STORAGE_KEYS.gridHiddenRooms, JSON.stringify(["Auditorium"]));

        renderGrid({ events: denseEvents, entry: "/?date=2026-08-20&overlap=800" });

        const dialog = pageElements.overlappingEventsDialog;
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

        const dialog = pageElements.overlappingEventsDialog;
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

        const dialog = pageElements.overlappingEventsDialog;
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

        const cluster = pageElements.overlapClusterButton;
        fireEvent.mouseEnter(cluster);

        const roomLabel = screen.getByTitle("Auditorium");
        expect(roomLabel).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("16:00")).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        fireEvent.mouseLeave(cluster);

        expect(roomLabel).not.toHaveAttribute("data-highlighted");
        expect(screen.getByText("16:00")).not.toHaveAttribute("data-highlighted");
    });

    it("should keep empty grid and show correct message when every room of the day is hidden", () => {
        vi.useFakeTimers();
        renderGrid({ events: [opening], entry: "/?date=2026-08-20" });
        mockAnimationFrames();

        fireEvent.click(pageElements.hideAuditoriumButton);
        runRoomTransitionFrames();
        act(() => vi.advanceTimersByTime(DURATION.slow));
        vi.useRealTimers();

        expect(
            screen.getByText("All rooms are hidden. Open Grid settings to show some of them.")
        ).toBeInTheDocument();
        expect(pageElements.gridViewport).toBeInTheDocument();
        expect(screen.queryByText("Hidden rooms")).not.toBeInTheDocument();
    });

    it("should resize room column from its header handle with the keyboard", () => {
        renderGrid();

        const handle = pageElements.resizeAuditoriumButton;
        fireEvent.keyDown(handle, { key: "ArrowRight" });

        const storedWidths = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.gridRoomWidths) ?? "{}"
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

        const roomLabel = screen.getByTitle("Auditorium");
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
        focusWithKeyboard(pageElements.openingEventLink);
        fireEvent.mouseLeave(pageElements.openingEventLink);

        expect(screen.getByTitle("Auditorium")).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        act(() => pageElements.openingEventLink.blur());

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

        focusWithKeyboard(pageElements.secondRoomEventLink);

        expect(pageElements.openingEventLink).toHaveStyle({ opacity: "0.32" });
        expect(pageElements.secondRoomEventLink).not.toHaveStyle({ opacity: "0.32" });
    });

    it("should not dim other events for focus that is not visible", () => {
        renderGrid();

        fireEvent.mouseDown(pageElements.secondRoomEventLink); // like focus that closing dialog gives back after click
        act(() => pageElements.secondRoomEventLink.focus());

        expect(pageElements.secondRoomEventLink).toHaveFocus();
        expect(pageElements.openingEventLink).not.toHaveStyle({ opacity: "0.32" });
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
        focusWithKeyboard(pageElements.openingEventLink);

        expect(roomLabel).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("16:00")).toHaveAttribute("data-highlighted", "true");
        expect(screen.getByText("18:00")).toHaveAttribute("data-highlighted", "true");

        act(() => pageElements.openingEventLink.blur());

        expect(roomLabel).not.toHaveAttribute("data-highlighted");
    });

    it("should show reset disabled in the corner at defaults", () => {
        renderGrid();

        const resetButton = pageElements.resetViewButton;
        expect(resetButton).toBeDisabled();
        expect(resetButton.parentElement).toHaveStyle({ position: "sticky", left: "0px" });
        expect(resetButton).toHaveTextContent("Reset");
        expect(screen.queryByRole("button", { name: "Grid settings" })).not.toBeInTheDocument();
    });

    it("should enable reset when room sizing is customized", () => {
        window.localStorage.setItem(
            STORAGE_KEYS.gridRoomWidths,
            JSON.stringify({ Auditorium: 320 })
        );
        renderGrid();

        const resetButton = pageElements.resetViewButton;
        expect(resetButton).toBeEnabled();
        expect(resetButton.parentElement).toHaveStyle({ position: "sticky", left: "0px" });

        fireEvent.click(resetButton);

        expect(onResetView).toHaveBeenCalledOnce();
    });

    it("should enable reset for timeline orientation and pin it in the corner", () => {
        renderGrid({ orientation: GridOrientation.Times });

        const resetButton = pageElements.resetViewButton;
        expect(resetButton).toBeEnabled();
        expect(resetButton.parentElement).toHaveStyle({ position: "sticky", left: "0px" });
    });

    it("should smoothly scroll grid back to the left", () => {
        mockViewportOverflow(true);
        renderGrid();

        const scrollTo = vi.fn();
        Object.defineProperty(pageElements.gridViewport, "scrollTo", {
            configurable: true,
            value: scrollTo,
        });

        fireEvent.click(pageElements.scrollGridToLeftButton);

        expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });
    });

    it("should not show left scroll button when the grid fits horizontally", () => {
        mockViewportOverflow(false);
        renderGrid();

        expect(pageElements.scrollGridToLeftButtonQuery).not.toBeInTheDocument();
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

    describe("orientation change animation", () => {
        const animate = vi.fn(() => ({ cancel: vi.fn() }));

        beforeEach(() => {
            vi.useFakeTimers();
            animate.mockClear();
            Object.defineProperty(Element.prototype, "animate", {
                configurable: true,
                writable: true,
                value: animate,
            });
        });

        afterEach(() => {
            Reflect.deleteProperty(Element.prototype, "animate");
            vi.useRealTimers();
            vi.unstubAllGlobals();
        });

        it("should morph event cards while their old content transitions", () => {
            const { switchOrientation } = renderGrid();
            const { width: roomsWidth } = pageElements.openingEventLink.style;

            switchOrientation(GridOrientation.Times);

            const card = pageElements.openingEventLink;

            expect(animate.mock.contexts).toContain(card);
            expect(animate.mock.contexts).toContain(pageElements.secondRoomEventLink);
            expect(card.style.width).not.toBe(roomsWidth);
            expect(within(card).getAllByText(opening.title)).toHaveLength(2);

            act(() => vi.advanceTimersByTime(DURATION.slow));

            expect(within(card).getAllByText(opening.title)).toHaveLength(1);
        });

        it("should swap labels and lines at once", () => {
            const { switchOrientation } = renderGrid();

            expect(pageElements.resizeAuditoriumButton).toBeInTheDocument();

            switchOrientation(GridOrientation.Times);

            expect(pageElements.resizeAuditoriumButtonQuery).not.toBeInTheDocument();
        });

        it("should not animate when orientation stays the same", () => {
            const { switchOrientation } = renderGrid();

            switchOrientation(GridOrientation.Rooms);

            expect(animate).not.toHaveBeenCalled();
        });

        it("should show reset rooms only after orientation morph ends", () => {
            window.localStorage.setItem(
                STORAGE_KEYS.gridHiddenRooms,
                JSON.stringify(["Second Room"])
            );
            const options = { orientation: GridOrientation.Times };
            const { rerender } = renderGrid(options);

            rerender(buildGrid({ resetVersion: 1 }));

            expect(pageElements.secondRoomEventLinkQuery).not.toBeInTheDocument();

            mockAnimationFrames();
            act(() => vi.advanceTimersByTime(DURATION.slow));

            expect(pageElements.secondRoomEventLink).toBeInTheDocument();
            expect(pageElements.secondRoomEventLink).toHaveAttribute("data-collapsing");

            runRoomTransitionFrames();

            expect(pageElements.secondRoomEventLink).not.toHaveAttribute("data-collapsing");
        });

        it("should take new size at once for reduced motion", () => {
            vi.stubGlobal("matchMedia", () => ({ matches: true }));
            const { switchOrientation } = renderGrid();
            const { width: roomsWidth } = pageElements.openingEventLink.style;

            switchOrientation(GridOrientation.Times);

            expect(animate).not.toHaveBeenCalled();
            expect(pageElements.openingEventLink.style.width).not.toBe(roomsWidth);
        });
    });

    it("should expand rooms shown back by reset view", () => {
        vi.useFakeTimers();
        window.localStorage.setItem(STORAGE_KEYS.gridHiddenRooms, JSON.stringify(["Second Room"]));
        const { rerender } = renderGrid();
        mockAnimationFrames();

        rerender(buildGrid({ resetVersion: 1 }));

        const link = pageElements.secondRoomEventLink;
        const header = screen.getByTitle("Second Room");
        expect(header).toHaveAttribute("data-changing");
        expect(header).toHaveAttribute("data-collapsing");
        expect(link).toHaveAttribute("data-collapsing");
        expect(link.style.width).toBe("0px");

        runRoomTransitionFrames();

        expect(header).not.toHaveAttribute("data-collapsing");
        expect(link).not.toHaveAttribute("data-collapsing");
        expect(link.style.width).not.toBe("0px");

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(header).not.toHaveAttribute("data-changing");
        vi.useRealTimers();
    });

    it("should resize columns smoothly on reset view", () => {
        vi.useFakeTimers();
        window.localStorage.setItem(
            STORAGE_KEYS.gridRoomWidths,
            JSON.stringify({ Auditorium: 320 })
        );
        const { rerender } = renderGrid();
        const header = screen.getByTitle("Auditorium");

        rerender(buildGrid({ resetVersion: 1 }));

        expect(header).not.toHaveStyle({ width: "320px" });
        expect(header.closest("[data-collapsing]")).not.toBeNull();

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(header.closest("[data-collapsing]")).toBeNull();
        vi.useRealTimers();
    });

    it("should not reset rooms again when grid is shown after earlier reset", () => {
        window.localStorage.setItem(STORAGE_KEYS.gridHiddenRooms, JSON.stringify(["Second Room"]));

        renderGrid({ resetVersion: 1 });

        expect(pageElements.secondRoomEventLinkQuery).not.toBeInTheDocument();
    });

    it("should hide and show rooms from visible rooms dialog", () => {
        vi.useFakeTimers();
        renderGrid({ roomsDialogOpen: true });
        mockAnimationFrames();

        expect(pageElements.secondRoomVisibilityCheckbox).toBeChecked();

        fireEvent.click(pageElements.secondRoomVisibilityCheckbox);

        expect(pageElements.secondRoomVisibilityCheckbox).not.toBeChecked();
        expect(screen.getByTitle("Second Room")).toHaveAttribute("data-changing");
        expect(pageElements.secondRoomEventLink).not.toHaveAttribute("data-collapsing");

        runRoomTransitionFrames();

        expect(pageElements.secondRoomEventLink).toHaveAttribute("data-collapsing");

        act(() => vi.advanceTimersByTime(DURATION.slow));

        expect(pageElements.secondRoomEventLinkQuery).not.toBeInTheDocument();
        expect(pageElements.openingEventLink).toBeInTheDocument();

        fireEvent.click(pageElements.secondRoomVisibilityCheckbox);

        expect(pageElements.secondRoomEventLink).toBeInTheDocument();
        expect(pageElements.secondRoomEventLink).toHaveAttribute("data-collapsing");

        runRoomTransitionFrames();

        expect(pageElements.secondRoomEventLink).not.toHaveAttribute("data-collapsing");
        vi.useRealTimers();
    });

    it("should keep dialog open and list every room after all of them are hidden", () => {
        vi.useFakeTimers();
        renderGrid({ roomsDialogOpen: true });
        mockAnimationFrames();

        const dialog = pageElements.visibleRoomsDialog;
        fireEvent.click(within(dialog).getByRole("button", { name: "Clear" }));
        runRoomTransitionFrames();
        act(() => vi.advanceTimersByTime(DURATION.slow));
        vi.useRealTimers();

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
