import { BrowserRouter, MemoryRouter } from "react-router-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SCHEDULE_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { buildScheduleData } from "../../api";
import { useSchedule } from "../../hooks/useSchedule";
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
    get searchInput() {
        return screen.getByRole("searchbox", { name: "Search events" });
    },
    get clearFiltersButton() {
        return screen.getByRole("button", { name: "Clear all filters" });
    },
    get fursuitLoungeCheckbox() {
        return screen.getByRole("checkbox", { name: "Fursuit Lounge" });
    },
    get calendarViewButton() {
        return screen.getByRole("button", { name: "Calendar view" });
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
        window.localStorage.clear();
        window.history.replaceState({}, "", "/");
    });

    it("should filter the list when a filter is picked and restore it when cleared", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.roomFilter);
        await user.click(pageElements.fursuitLoungeCheckbox);
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();
        expect(screen.queryByText("Opening Ceremony")).not.toBeInTheDocument();

        await user.click(pageElements.clearFiltersButton);
        expect(screen.getByText("Opening Ceremony")).toBeInTheDocument();
        expect(screen.getByText("Fursuit Lounge - Fri")).toBeInTheDocument();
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

    it("should switch to a day grid view", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.calendarViewButton);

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

    it("should select date-filtered day when entering the day grid", async () => {
        const user = userEvent.setup();

        renderPage();

        await user.click(pageElements.dateFilter);
        await user.click(screen.getByRole("option", { name: /Thursday\s+\(20th\s+August\)/ }));
        await user.click(pageElements.calendarViewButton);

        expect(pageElements.thursdayDayButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.fridayDayButton).not.toBeDisabled();
        expect(pageElements.openingCeremonyLink).toBeInTheDocument();

        await user.click(pageElements.fridayDayButton);

        expect(pageElements.dateFilter).toHaveTextContent(/Friday\s+\(21st\s+August\)/);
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

        await user.click(pageElements.calendarViewButton);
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
        await user.click(pageElements.calendarViewButton);
        firstRender.unmount();
        renderPage();

        expect(pageElements.calendarViewButton).toHaveAttribute("aria-pressed", "true");
    });

    it("should restore calendar view and selected day from a direct URL", async () => {
        window.localStorage.setItem("con-schedule:EF30:view", JSON.stringify("list"));
        window.history.replaceState({}, "", "/?date=2026-08-21");

        renderPage();

        await waitFor(() => {
            expect(pageElements.calendarViewButton).toHaveAttribute("aria-pressed", "true");
            expect(pageElements.fridayDayButton).toHaveAttribute("aria-pressed", "true");
        });
    });

    it("should keep the URL-selected view while resetting only its scroll position", async () => {
        window.localStorage.setItem("con-schedule:EF30:view", JSON.stringify("list"));
        window.localStorage.setItem("con-schedule:EF30:scroll-y:calendar", "240");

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
            expect(pageElements.calendarViewButton).toHaveAttribute("aria-pressed", "true");
            expect(pageElements.thursdayDayButton).toHaveAttribute("aria-pressed", "true");
            expect(window.localStorage.getItem("con-schedule:EF30:scroll-y:calendar")).toBe("0");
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

    it("should show error banner when the schedule failed to load", () => {
        mockedUseSchedule.mockReturnValue({
            data: scheduleData,
            isLoading: false,
            isError: true,
        } as ReturnType<typeof useSchedule>);

        renderPage();

        expect(screen.getByText("Error occured, showing mock data.")).toBeInTheDocument();
    });

    it("should debounce search filtering while updating the input immediately", async () => {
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
