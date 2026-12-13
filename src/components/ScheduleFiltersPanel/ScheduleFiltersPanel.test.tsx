import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ListDisplayMode, ScheduleView, type FilterOptions } from "../../schedule.types";
import { EMPTY_FILTERS } from "../../utils/scheduleFilters.utils";
import { ScheduleFiltersPanel } from "./ScheduleFiltersPanel.component";

const filterOptions: FilterOptions = {
    room: [{ value: "Auditorium", label: "Auditorium" }],
    date: [{ value: "2026-08-20", label: "2026-08-20" }],
    tag: [{ value: "Information", label: "Information" }],
    speaker: [{ value: "SPEAK1", label: "Conops" }],
};

const pageElements = {
    get roomFilter() {
        return screen.getByRole("button", { name: "Filter by room" });
    },
    get speakerFilter() {
        return screen.getByRole("button", { name: "Filter by speaker" });
    },
    get tagFilter() {
        return screen.getByRole("button", { name: "Filter by tag" });
    },
    get roomFilterIfPresent() {
        return screen.queryByRole("button", { name: "Filter by room" });
    },
    get searchInput() {
        return screen.getByRole("searchbox", { name: "Search events" });
    },
    get clearFiltersButton() {
        return screen.getByRole("button", { name: "Clear all filters" });
    },
    get collapsedFiltersButton() {
        return screen.getByRole("button", { name: "Open filters" });
    },
    get removeRoomButton() {
        return screen.getByRole("button", { name: "Remove room filter" });
    },
    get expandFiltersButton() {
        return screen.getByRole("button", { name: "Expand filters" });
    },
};

const setup = (props: Partial<Parameters<typeof ScheduleFiltersPanel>[0]> = {}) => {
    const handlers = {
        onToggle: vi.fn(),
        onFilterChange: vi.fn(),
        onClear: vi.fn(),
        onViewChange: vi.fn(),
        onListDisplayModeChange: vi.fn(),
    };

    render(
        <ScheduleFiltersPanel
            filters={EMPTY_FILTERS}
            filterOptions={filterOptions}
            filtersOpen
            hasActiveFilters={false}
            view={ScheduleView.List}
            listDisplayMode={ListDisplayMode.Full}
            gridSettings={{
                onSwapOrientation: vi.fn(),
                followScroll: true,
                onFollowScrollChange: vi.fn(),
                onManageRooms: vi.fn(),
                onResetView: vi.fn(),
            }}
            {...handlers}
            {...props}
        />
    );

    return handlers;
};

describe("Components / ScheduleFiltersPanel", () => {
    it("should place view controls between the panel title and search", () => {
        setup();

        const title = screen.getByRole("heading", { name: "Control panel" });
        const listViewButton = screen.getByRole("button", { name: "List view" });
        const searchInput = pageElements.searchInput;

        expect(title.compareDocumentPosition(listViewButton)).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING
        );
        expect(listViewButton.compareDocumentPosition(searchInput)).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING
        );
    });

    it("should report picked values for room, tag, and speaker multiselects", () => {
        const { onFilterChange } = setup();

        fireEvent.click(pageElements.roomFilter);
        fireEvent.click(screen.getByRole("checkbox", { name: "Auditorium" }));
        fireEvent.click(pageElements.speakerFilter);
        fireEvent.click(screen.getByRole("checkbox", { name: "Conops" }));
        fireEvent.click(pageElements.tagFilter);
        fireEvent.click(screen.getByRole("checkbox", { name: "Information" }));

        expect(onFilterChange).toHaveBeenCalledWith("room", ["Auditorium"]);
        expect(onFilterChange).toHaveBeenCalledWith("speaker", ["SPEAK1"]);
        expect(onFilterChange).toHaveBeenCalledWith("tag", ["Information"]);
    });

    it("should report search text", () => {
        const { onFilterChange } = setup();

        fireEvent.change(pageElements.searchInput, {
            target: { value: "fursuit" },
        });

        expect(onFilterChange).toHaveBeenCalledWith("search", "fursuit");
    });

    it("should only allow clearing when a filter is active", () => {
        const { onClear } = setup({ hasActiveFilters: false });

        expect(pageElements.clearFiltersButton).toBeDisabled();
        expect(onClear).not.toHaveBeenCalled();
    });

    it("should clear all filters", () => {
        const { onClear, onFilterChange } = setup({
            filters: { ...EMPTY_FILTERS, room: ["Auditorium"] },
            hasActiveFilters: true,
        });

        fireEvent.click(pageElements.clearFiltersButton);
        fireEvent.click(pageElements.removeRoomButton);

        expect(onClear).toHaveBeenCalledOnce();
        expect(onFilterChange).toHaveBeenCalledWith("room", "");
    });

    it("should collapse to compact bar", () => {
        const { onToggle } = setup({
            filtersOpen: false,
            filters: { ...EMPTY_FILTERS, room: ["Auditorium"] },
            hasActiveFilters: true,
        });

        expect(pageElements.roomFilterIfPresent).not.toBeInTheDocument();
        expect(screen.getByTitle("ROOM: Auditorium")).toBeInTheDocument();
        expect(screen.getByRole("group", { name: "Schedule view" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "List view" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Grid view" })).toBeInTheDocument();
        expect(screen.getByRole("checkbox", { name: "Compact" })).toBeInTheDocument();

        fireEvent.click(pageElements.expandFiltersButton);

        expect(onToggle).toHaveBeenCalledOnce();
    });

    it("should show grid settings in place of the compact option in the open panel", () => {
        setup({ view: ScheduleView.Grid });

        expect(screen.getByRole("button", { name: "Grid settings" })).toHaveTextContent("Settings");
        expect(screen.queryByRole("checkbox", { name: "Compact" })).not.toBeInTheDocument();
    });

    it("should list the date as an applied filter only in the list view", () => {
        const filters = { ...EMPTY_FILTERS, date: "2026-08-20" };

        setup({ filters, hasActiveFilters: true });

        expect(screen.getByTitle("DATE: 2026-08-20")).toBeInTheDocument();
    });

    it("should ignore date in applied filters for grid view", () => {
        setup({
            view: ScheduleView.Grid,
            filters: { ...EMPTY_FILTERS, date: "2026-08-20", room: ["Auditorium"] },
            hasActiveFilters: true,
        });

        expect(screen.queryByTitle("DATE: 2026-08-20")).not.toBeInTheDocument();
        expect(screen.getByTitle("ROOM: Auditorium")).toBeInTheDocument();
    });

    it("should ignore date in active filters section in the collapsed panel", () => {
        setup({
            view: ScheduleView.Grid,
            filtersOpen: false,
            filters: { ...EMPTY_FILTERS, date: "2026-08-20" },
        });

        expect(pageElements.collapsedFiltersButton).toHaveAttribute("title", "Filters");
        expect(screen.queryByRole("group", { name: "Applied filters" })).not.toBeInTheDocument();
    });

    it("should disable only 'All dates' option for grid view", () => {
        const { onFilterChange } = setup({
            view: ScheduleView.Grid,
            filters: { ...EMPTY_FILTERS, date: "2026-08-20" },
        });

        fireEvent.click(screen.getByRole("button", { name: "Filter by date" }));

        expect(screen.getByRole("option", { name: "All dates" })).toBeDisabled();
        expect(screen.getByRole("option", { name: "2026-08-20" })).toBeEnabled();

        fireEvent.click(screen.getByRole("option", { name: "All dates" }));

        expect(onFilterChange).not.toHaveBeenCalled();
    });

    it("should keep 'All dates' option enabled for list view", () => {
        setup();

        fireEvent.click(screen.getByRole("button", { name: "Filter by date" }));

        expect(screen.getByRole("option", { name: "All dates" })).toBeEnabled();
    });

    it("should show Search tab first and search events from the collapsed panel", () => {
        const { onFilterChange } = setup({ filtersOpen: false });

        fireEvent.click(pageElements.collapsedFiltersButton);

        const searchTab = screen.getByRole("button", { name: "Search" });
        const dateTab = screen.getByRole("button", { name: "Date" });

        expect(searchTab).toHaveAttribute("aria-pressed", "true");
        expect(searchTab.compareDocumentPosition(dateTab)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

        fireEvent.change(pageElements.searchInput, {
            target: { value: "conops" },
        });

        expect(onFilterChange).toHaveBeenCalledWith("search", "conops");
    });

    it("should count search query as one active collapsed filter", () => {
        setup({
            filtersOpen: false,
            filters: { ...EMPTY_FILTERS, search: "conops" },
            hasActiveFilters: true,
        });

        const filtersButton = pageElements.collapsedFiltersButton;

        expect(filtersButton).toHaveAttribute("title", "Filters (1 active)");
        expect(within(filtersButton).getByText("1")).toBeInTheDocument();
    });

    it("should update multiselect and date filters from the collapsed panel", () => {
        const { onFilterChange } = setup({ filtersOpen: false });

        fireEvent.click(pageElements.collapsedFiltersButton);
        fireEvent.click(screen.getByRole("button", { name: "Tag" }));
        fireEvent.click(screen.getByRole("checkbox", { name: "Information" }));

        expect(onFilterChange).toHaveBeenCalledWith("tag", ["Information"]);

        fireEvent.click(screen.getByRole("button", { name: "Date" }));
        fireEvent.click(screen.getByRole("option", { name: "2026-08-20" }));

        expect(onFilterChange).toHaveBeenCalledWith("date", "2026-08-20");
    });
});
