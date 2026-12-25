import { BrowserRouter, MemoryRouter } from "react-router-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SCHEDULE_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { buildScheduleData } from "../../api";
import { LayoutComponent } from "../../components/Layout";
import { useSchedule } from "../../hooks/useSchedule";
import { GridOrientation, ListDisplayMode } from "../../schedule.types";
import { THEME } from "../../styles/theme";
import { STORAGE_KEYS } from "../../utils/storage.utils";
import { SchedulePage } from "./SchedulePage.component";

vi.mock("../../hooks/useSchedule", () => ({
    useSchedule: vi.fn(),
}));

const pageElements = {
    get roomFilter() {
        return screen.getByRole("button", { name: "Filter by room" });
    },
    get dateFilter() {
        return screen.getByRole("button", { name: "Filter by date" });
    },
    get tagFilter() {
        return screen.getByRole("button", { name: "Filter by tag" });
    },
    get speakerFilter() {
        return screen.getByRole("button", { name: "Filter by speaker" });
    },
    get trackFilter() {
        return screen.getByRole("button", { name: "Filter by track" });
    },
    get searchInput() {
        return screen.getByRole("searchbox", { name: "Search events" });
    },
    get clearFiltersButton() {
        return screen.getByRole("button", { name: "Clear all filters" });
    },
    get fursuitLoungeCheckbox() {
        return screen.getByRole("checkbox", { name: "Fursuit Lounge" });
    },
    get gridViewButton() {
        return screen.getByRole("button", { name: "Grid view" });
    },
    get thursdayDayButton() {
        return screen.getByRole("button", { name: /Thursday\s+\(20th\s+August\)/ });
    },
    get fridayDayButton() {
        return screen.getByRole("button", { name: /Friday\s+\(21st\s+August\)/ });
    },
    get openingCeremonyLink() {
        return screen.getByRole("link", { name: /Opening Ceremony/ });
    },
    get fursuitLoungeEventLink() {
        return screen.getByRole("link", { name: /Fursuit Lounge - Fri/ });
    },
};

describe("Pages / SchedulePage", () => {
    const mockedUseSchedule = vi.mocked(useSchedule);
    const scheduleData = buildScheduleData(SCHEDULE_MOCK_DATA);

    const renderPage = () =>
        render(
            <BrowserRouter>
                <SchedulePage />
            </BrowserRouter>
        );

    const renderPageInLayout = () =>
        render(
            <BrowserRouter>
                <LayoutComponent>
                    <SchedulePage />
                </LayoutComponent>
            </BrowserRouter>
        );

    beforeEach(() => {
        window.localStorage.clear();
        window.history.replaceState({}, "", "/");
        mockedUseSchedule.mockReturnValue({
            data: scheduleData,
            isLoading: false,
            isError: false,
        } as ReturnType<typeof useSchedule>);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        window.localStorage.clear();
        window.history.replaceState({}, "", "/");
    });

    it("should filter list when filter is picked and restore it when cleared", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.roomFilter);
        await user.click(pageElements.fursuitLoungeCheckbox);
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();
        expect(screen.queryByText("Opening Ceremony")).not.toBeInTheDocument();

        await user.click(pageElements.clearFiltersButton);
        expect(screen.getByText("Opening Ceremony")).toBeInTheDocument();
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();
    }, 15000);

    it("should filter by track id and share selected track in the URL", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.trackFilter);
        expect(screen.getByRole("img", { name: "Performance track color" })).toBeInTheDocument();
        await user.click(screen.getByRole("checkbox", { name: "Performance" }));

        expect(screen.getByText("Opening Ceremony")).toBeInTheDocument();
        expect(screen.queryByText("Fursuit Lounge - Fri")).not.toBeInTheDocument();
        expect(new URLSearchParams(window.location.search).get("track")).toBe("6");
    });

    it("should keep settings in app-level corner for both views", async () => {
        window.history.replaceState({}, "", "/?date=2026-08-20");
        const { unmount } = renderPageInLayout();

        await waitFor(
            () => expect(screen.getAllByRole("button", { name: "Settings" })).toHaveLength(2) // sidebar entry and corner button
        );

        unmount();
        window.localStorage.clear(); // grid view was stored as preferred one
        window.history.replaceState({}, "", "/");
        renderPageInLayout();

        await waitFor(() =>
            expect(screen.getAllByRole("button", { name: "Settings" })).toHaveLength(2)
        );
    }, 15000);

    it("should switch to view when selecting its setting", async () => {
        const user = userEvent.setup();
        window.history.replaceState({}, "", "/?page=1");

        renderPage();

        await user.click(screen.getByRole("button", { name: "Settings" }));
        await user.click(screen.getByRole("button", { name: "Manage visible rooms" }));

        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("dialog", { name: "Visible rooms" })).toBeInTheDocument();
    });

    it("should reset both views at once without changing view", async () => {
        const user = userEvent.setup();
        window.localStorage.setItem(
            STORAGE_KEYS.listDisplayMode,
            JSON.stringify(ListDisplayMode.Compact)
        );
        window.localStorage.setItem(STORAGE_KEYS.pageSize, "5");
        window.localStorage.setItem(
            STORAGE_KEYS.gridOrientation,
            JSON.stringify(GridOrientation.Times)
        );
        window.localStorage.setItem(STORAGE_KEYS.gridHiddenRooms, JSON.stringify(["Auditorium"]));
        window.localStorage.setItem(
            STORAGE_KEYS.gridRoomWidths,
            JSON.stringify({ Auditorium: 320 })
        );
        window.history.replaceState({}, "", "/?page=1");

        renderPage();

        await user.click(screen.getByRole("button", { name: "Settings" }));
        await user.click(screen.getByRole("button", { name: "Reset all" }));
        const confirmation = await screen.findByRole("dialog", { name: "Reset all views" });
        await user.click(within(confirmation).getByRole("button", { name: "Reset" }));

        await waitFor(() => {
            expect(window.localStorage.getItem(STORAGE_KEYS.listDisplayMode)).toBe(
                JSON.stringify(ListDisplayMode.Full)
            );
            expect(window.localStorage.getItem(STORAGE_KEYS.pageSize)).toBe("10");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridOrientation)).toBe(
                JSON.stringify(GridOrientation.Rooms)
            );
            expect(window.localStorage.getItem(STORAGE_KEYS.gridHiddenRooms)).toBe("[]");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridRoomWidths)).toBe("{}");
        });
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "false");
    });

    it("should confirm reset and restore default list cards and page size", async () => {
        const user = userEvent.setup();
        window.localStorage.setItem(
            STORAGE_KEYS.listDisplayMode,
            JSON.stringify(ListDisplayMode.Compact)
        );
        window.localStorage.setItem(STORAGE_KEYS.pageSize, "5");
        window.history.replaceState({}, "", "/?page=1");

        renderPage();

        await user.click(screen.getByRole("button", { name: "Settings" }));
        const listSection = screen.getByRole("group", { name: "List view" });
        await user.click(within(listSection).getByRole("button", { name: "Reset list view" }));
        const confirmation = await screen.findByRole("dialog", { name: "Reset list view" });
        await user.click(within(confirmation).getByRole("button", { name: "Reset" }));

        await waitFor(() => {
            expect(window.localStorage.getItem(STORAGE_KEYS.listDisplayMode)).toBe(
                JSON.stringify(ListDisplayMode.Full)
            );
            expect(window.localStorage.getItem(STORAGE_KEYS.pageSize)).toBe("10");
        });
    });

    it("should filter by any selected room and use one URL parameter for all selected values", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.roomFilter);
        await user.click(pageElements.fursuitLoungeCheckbox);
        await user.click(screen.getByRole("checkbox", { name: "Auditorium" }));

        expect(screen.getByText("Opening Ceremony")).toBeInTheDocument();
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();
        expect(screen.getByTitle("ROOM: Fursuit Lounge, Auditorium")).toBeInTheDocument();
        const params = new URLSearchParams(window.location.search);
        expect(params.get("room")).toBe("Fursuit Lounge,Auditorium");
        expect(params.getAll("room")).toHaveLength(1);
    });

    it("should put tag and speaker values in URL and show their labels", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.tagFilter);
        await user.click(screen.getByRole("checkbox", { name: "Information" }));
        await user.click(screen.getByRole("checkbox", { name: "EF-Services" }));
        await user.click(pageElements.speakerFilter);
        await user.click(screen.getByRole("checkbox", { name: "Conops" }));
        await user.click(screen.getByRole("checkbox", { name: "John Eurofurence" }));

        const params = new URLSearchParams(window.location.search);
        expect(params.get("tag")).toBe("Information,EF-Services");
        expect(params.get("speaker")).toBe("SPEAK1,SPEAK2");
        expect(params.getAll("tag")).toHaveLength(1);
        expect(params.getAll("speaker")).toHaveLength(1);
        expect(screen.getByTitle("TAG: Information, EF-Services")).toBeInTheDocument();
        expect(screen.getByTitle("SPEAKER: Conops, John Eurofurence")).toBeInTheDocument();
    });

    it("should switch to day grid view", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.gridViewButton);

        expect(pageElements.thursdayDayButton).toBeInTheDocument();
        expect(pageElements.fridayDayButton).toBeInTheDocument();
        expect(
            screen.queryByRole("navigation", { name: "Schedule pagination (top)" })
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole("navigation", { name: "Schedule pagination (bottom)" })
        ).not.toBeInTheDocument();
        expect(pageElements.openingCeremonyLink).toBeInTheDocument();

        await user.click(pageElements.fridayDayButton);

        expect(pageElements.fursuitLoungeEventLink).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /Opening Ceremony/ })).not.toBeInTheDocument();
    });

    it("should update grid day counts when filters are applied", async () => {
        const user = userEvent.setup();
        window.history.replaceState({}, "", "/?date=2026-08-20");

        renderPage();

        await waitFor(() =>
            expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true")
        );
        expect(pageElements.thursdayDayButton.getAttribute("aria-label")).toContain("1 events");
        expect(pageElements.fridayDayButton.getAttribute("aria-label")).toContain("1 events");

        await user.click(pageElements.tagFilter);
        await user.click(screen.getByRole("checkbox", { name: "Information" }));

        expect(pageElements.thursdayDayButton.getAttribute("aria-label")).toContain("1 events");
        expect(pageElements.fridayDayButton.getAttribute("aria-label")).toContain("0 events");
        expect(pageElements.fridayDayButton).toBeDisabled();
    });

    it("should keep grid day when clearing filters and not count it as filter", async () => {
        const user = userEvent.setup();
        window.history.replaceState({}, "", "/?date=2026-08-20");

        renderPage();

        await waitFor(() =>
            expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true")
        );
        expect(pageElements.clearFiltersButton).toBeDisabled();
        expect(screen.queryByTitle(/^DATE:/)).not.toBeInTheDocument();

        await user.click(pageElements.roomFilter);
        await user.click(pageElements.fursuitLoungeCheckbox);
        await user.click(pageElements.clearFiltersButton);

        const params = new URLSearchParams(window.location.search);
        expect(params.get("date")).toBe("2026-08-20");
        expect(params.has("room")).toBe(false);
    });

    it("should keep grid settings reachable even after every room is hidden", async () => {
        const user = userEvent.setup();

        renderPageInLayout();

        await user.click(pageElements.gridViewButton);
        await waitFor(() =>
            expect(screen.getAllByRole("button", { name: "Settings" })).toHaveLength(2)
        );
        await user.click(screen.getAllByRole("button", { name: "Settings" })[0]);
        await user.click(screen.getByRole("button", { name: "Manage visible rooms" }));
        const dialog = screen.getByRole("dialog", { name: "Visible rooms" });
        await user.click(within(dialog).getByRole("button", { name: "Clear" }));

        expect(await screen.findByText(/All rooms are hidden/)).toBeInTheDocument();
        expect(screen.getAllByRole("button", { name: "Settings" })).toHaveLength(2);

        await user.click(within(dialog).getByRole("button", { name: "Select all" }));

        expect(screen.queryByText(/All rooms are hidden/)).not.toBeInTheDocument();
        expect(pageElements.openingCeremonyLink).toBeInTheDocument();
    });

    it("should confirm reset and restore every grid preference to this device's defaults", async () => {
        const user = userEvent.setup();
        vi.stubGlobal(
            "matchMedia",
            vi.fn((query: string) => ({
                matches: query === "(hover: none) and (pointer: coarse)",
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }))
        );
        window.history.replaceState({}, "", "/?date=2026-08-20");
        window.localStorage.setItem(
            STORAGE_KEYS.gridOrientation,
            JSON.stringify(GridOrientation.Times)
        );
        window.localStorage.setItem(STORAGE_KEYS.gridFollowScroll, JSON.stringify(true));
        window.localStorage.setItem(STORAGE_KEYS.gridHiddenRooms, JSON.stringify(["Auditorium"]));
        window.localStorage.setItem(
            STORAGE_KEYS.gridRoomWidths,
            JSON.stringify({ Auditorium: 320 })
        );
        window.localStorage.setItem(STORAGE_KEYS.gridScrollX, JSON.stringify(180));
        window.localStorage.setItem(STORAGE_KEYS.gridScrollY, JSON.stringify(240));

        renderPage();

        await user.click(screen.getAllByRole("button", { name: "Settings" })[0]);
        const gridSection = screen.getByRole("group", { name: "Grid view" });
        await user.click(within(gridSection).getByRole("button", { name: "Reset grid view" }));

        const confirmation = await screen.findByRole("dialog", { name: "Reset grid view" });
        const description = within(confirmation).getByText(
            "Restores default values for grid - orientation, room visibility, column widths and event text scrolling."
        );
        expect(description).toHaveStyle({ textTransform: "none" });
        expect(
            within(confirmation).getByRole("button", { name: "Cancel" }).parentElement
        ).toHaveStyle({ backgroundColor: THEME.surfaceBase });
        expect(window.localStorage.getItem(STORAGE_KEYS.gridOrientation)).toBe(
            JSON.stringify(GridOrientation.Times)
        );
        expect(window.localStorage.getItem(STORAGE_KEYS.gridHiddenRooms)).toBe(
            JSON.stringify(["Auditorium"])
        );

        await user.click(within(confirmation).getByRole("button", { name: "Reset" }));

        await waitFor(() => {
            expect(window.localStorage.getItem(STORAGE_KEYS.gridOrientation)).toBe(
                JSON.stringify(GridOrientation.Rooms)
            );
            expect(window.localStorage.getItem(STORAGE_KEYS.gridFollowScroll)).toBe("false");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridHiddenRooms)).toBe("[]");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridRoomWidths)).toBe("{}");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridScrollX)).toBe("0");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridScrollY)).toBe("0");
        });
    });

    it("should disable event text scroll by default on touch devices", async () => {
        const user = userEvent.setup();
        vi.stubGlobal(
            "matchMedia",
            vi.fn((query: string) => ({
                matches: query === "(hover: none) and (pointer: coarse)",
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }))
        );
        window.history.replaceState({}, "", "/?date=2026-08-20");

        renderPage();

        await user.click(screen.getAllByRole("button", { name: "Settings" })[0]);

        expect(
            screen.getByRole("button", { name: "Enable event text scroll" })
        ).toBeInTheDocument();
        await waitFor(() =>
            expect(window.localStorage.getItem(STORAGE_KEYS.gridFollowScroll)).toBe("false")
        );
    });

    it("should clear open overlap popup when switching to list view", async () => {
        const user = userEvent.setup();
        window.history.replaceState({}, "", "/?date=2026-08-20&tag=Information&overlap=0-dense");

        renderPage();

        await user.click(screen.getByRole("button", { name: "List view" }));

        const params = new URLSearchParams(window.location.search);
        expect(params.has("date")).toBe(false);
        expect(params.has("overlap")).toBe(false);
        expect(params.get("tag")).toBe("Information");
    });

    it("should select date-filtered day when entering day grid", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.dateFilter);
        await user.click(screen.getByRole("option", { name: /Thursday\s+\(20th\s+August\)/ }));
        await user.click(pageElements.gridViewButton);

        expect(pageElements.thursdayDayButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.fridayDayButton).not.toBeDisabled();
        expect(pageElements.openingCeremonyLink).toBeInTheDocument();

        await user.click(pageElements.fridayDayButton);

        expect(new URLSearchParams(window.location.search).get("date")).toBe("2026-08-21");
        expect(screen.getByRole("button", { name: "Filter by date" })).toBeEnabled();
        expect(pageElements.fridayDayButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.fursuitLoungeEventLink).toBeInTheDocument();
    });

    it("should share filters and mode position through query params", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.roomFilter);
        await user.click(pageElements.fursuitLoungeCheckbox);
        let params = new URLSearchParams(window.location.search);
        expect(params.get("room")).toBe("Fursuit Lounge");
        expect(params.get("page")).toBe("1");

        await user.click(pageElements.gridViewButton);
        params = new URLSearchParams(window.location.search);
        expect(params.get("room")).toBe("Fursuit Lounge");
        expect(params.get("date")).toBe("2026-08-21");
        expect(params.has("page")).toBe(false);

        await user.click(screen.getByRole("button", { name: "List view" }));
        params = new URLSearchParams(window.location.search);
        expect(params.has("date")).toBe(false);
        expect(params.get("page")).toBe("1");
    });

    it("should persist selected view locally", async () => {
        const user = userEvent.setup();

        const firstRender = renderPage();
        await user.click(pageElements.gridViewButton);
        firstRender.unmount();
        renderPage();

        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
    });

    it("should restore grid view and selected day from direct URL", async () => {
        window.localStorage.setItem(STORAGE_KEYS.view, JSON.stringify("list"));
        window.history.replaceState({}, "", "/?date=2026-08-21");

        renderPage();

        await waitFor(() => {
            expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
            expect(pageElements.fridayDayButton).toHaveAttribute("aria-pressed", "true");
        });
    });

    it("should keep URL-selected view while resetting only its scroll position", async () => {
        window.localStorage.setItem(STORAGE_KEYS.view, JSON.stringify("list"));
        window.localStorage.setItem(STORAGE_KEYS.gridScrollY, "240");

        render(
            <MemoryRouter
                initialEntries={[
                    {
                        pathname: "/",
                        search: "?tag=Information&date=2026-08-20",
                        state: { resetScheduleScroll: true },
                    },
                ]}
            >
                <SchedulePage />
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
            expect(pageElements.thursdayDayButton).toHaveAttribute("aria-pressed", "true");
            expect(window.localStorage.getItem(STORAGE_KEYS.gridScrollY)).toBe("0");
        });
    });

    it("should preserve direct day URL while schedule data is loading", async () => {
        const schedule = renderPage();

        mockedUseSchedule.mockReturnValueOnce({
            data: undefined,
            isLoading: true,
            isError: false,
        } as ReturnType<typeof useSchedule>);
        window.history.replaceState({}, "", "/?date=2026-08-21");
        schedule.rerender(
            <BrowserRouter>
                <SchedulePage />
            </BrowserRouter>
        );

        expect(window.location.search).toBe("?date=2026-08-21");
    });

    it("should show after-midnight events on the convention day they belong to", () => {
        mockedUseSchedule.mockReturnValue({
            data: buildScheduleData({
                ...SCHEDULE_MOCK_DATA,
                days: [
                    {
                        ...SCHEDULE_MOCK_DATA.days[0],
                        slots: [
                            ...SCHEDULE_MOCK_DATA.days[0].slots,
                            {
                                ...SCHEDULE_MOCK_DATA.days[0].slots[0],
                                id: 1300,
                                title: "After-midnight event",
                                start: "2026-08-21T02:00:00+02:00",
                                end: "2026-08-21T03:00:00+02:00",
                                duration: 60,
                            },
                        ],
                    },
                    SCHEDULE_MOCK_DATA.days[1],
                ],
            }),
            isLoading: false,
            isError: false,
        } as ReturnType<typeof useSchedule>);
        window.history.replaceState({}, "", "/?date=2026-08-20");

        renderPage();

        expect(screen.getByRole("link", { name: /After-midnight event/ })).toBeInTheDocument();
    });

    it("should show loading state", () => {
        mockedUseSchedule.mockReturnValue({
            data: undefined,
            isLoading: true,
        } as ReturnType<typeof useSchedule>);

        renderPage();

        expect(screen.getByText("Loading schedule...")).toBeInTheDocument();
    });

    it("should show unavailable state when data is missing", () => {
        mockedUseSchedule.mockReturnValue({
            data: undefined,
            isLoading: false,
        } as ReturnType<typeof useSchedule>);

        renderPage();

        expect(screen.getByText("No schedule data available.")).toBeInTheDocument();
    });

    it("should show error banner when schedule failed to load", () => {
        mockedUseSchedule.mockReturnValue({
            data: scheduleData,
            isLoading: false,
            isError: true,
        } as ReturnType<typeof useSchedule>);

        renderPage();

        expect(screen.getByText("Error occured, showing mock data.")).toBeInTheDocument();
    });

    it("should debounce search filtering while updating input immediately", async () => {
        vi.useFakeTimers();
        renderPage();

        const searchInput = pageElements.searchInput;
        act(() => fireEvent.change(searchInput, { target: { value: "PBUNHA" } }));
        expect(searchInput).toHaveValue("PBUNHA");
        expect(screen.getByText("Opening Ceremony")).toBeInTheDocument();
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();

        act(() => vi.advanceTimersByTime(100));
        expect(screen.getByText("Opening Ceremony")).toBeInTheDocument();

        act(() => vi.advanceTimersByTime(100));
        expect(screen.queryByText("Opening Ceremony")).not.toBeInTheDocument();
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();
    });
});
