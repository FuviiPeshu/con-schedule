import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { GridDay } from "../../schedule.types";
import { DAY_TILE_MIN_WIDTH } from "../../utils/gridDayStrip.utils";
import { GridDayPickerComponent } from "./GridDayPicker.component";

const pageElements = {
    get thursdayButton() {
        return screen.getByRole("button", { name: "Thursday (20th\u00A0August) (2 events)" });
    },
    get fridayButton() {
        return screen.getByRole("button", { name: "Friday (21st\u00A0August) (1 events)" });
    },
    get strip() {
        return screen.getByRole("group", { name: "Schedule days" });
    },
};

const days: GridDay[] = [
    {
        value: "2026-08-20",
        label: "Thursday (20th\u00A0August)",
        weekday: "Thursday",
        day: "20th",
        month: "August",
        eventsCount: 2,
    },
    {
        value: "2026-08-21",
        label: "Friday (21st\u00A0August)",
        weekday: "Friday",
        day: "21st",
        month: "August",
        eventsCount: 1,
    },
];

const renderPicker = (overrides: Partial<Parameters<typeof GridDayPickerComponent>[0]> = {}) => {
    const onSelectDay = vi.fn();

    render(
        <GridDayPickerComponent
            days={days}
            activeDay="2026-08-20"
            disabledDays={new Set()}
            onSelectDay={onSelectDay}
            {...overrides}
        />
    );

    return { onSelectDay };
};

describe("Components / GridDayPicker", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should show weekday, date and event count of every day", () => {
        renderPicker();

        expect(pageElements.thursdayButton).toHaveTextContent("Thursday");
        expect(pageElements.thursdayButton).toHaveTextContent("20th August");
        expect(pageElements.thursdayButton).toHaveTextContent(/2\s*events/);
        expect(pageElements.fridayButton).toHaveTextContent(/1\s*event$/);
    });

    it("should mark only active day as pressed", () => {
        renderPicker({ activeDay: "2026-08-21" });

        expect(pageElements.thursdayButton).toHaveAttribute("aria-pressed", "false");
        expect(pageElements.fridayButton).toHaveAttribute("aria-pressed", "true");
    });

    it("should show weekday and ISO date as tooltip", () => {
        renderPicker();

        expect(pageElements.thursdayButton).toHaveAttribute("title", "Thursday (2026-08-20)");
        expect(pageElements.fridayButton).toHaveAttribute("title", "Friday (2026-08-21)");
    });

    it("should handle day selection", () => {
        const { onSelectDay } = renderPicker();

        fireEvent.click(pageElements.fridayButton);

        expect(onSelectDay).toHaveBeenCalledOnce();
        expect(onSelectDay).toHaveBeenCalledWith("2026-08-21");
    });

    it("should keep disabled days visible but not clickable", () => {
        const { onSelectDay } = renderPicker({ disabledDays: new Set(["2026-08-20"]) });

        expect(pageElements.thursdayButton).toBeDisabled();
        expect(pageElements.fridayButton).toBeEnabled();

        fireEvent.click(pageElements.thursdayButton);

        expect(onSelectDay).not.toHaveBeenCalled();
    });

    it("should add decorative triangles only at the two ends of a single row", () => {
        vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
            width: 600,
        } as DOMRect);

        renderPicker();

        expect(pageElements.strip.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
    });

    it("should add triangles to both sides of every tile when each day has its own row", () => {
        vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
            width: 130,
        } as DOMRect);

        renderPicker();

        expect(pageElements.strip.querySelectorAll('[aria-hidden="true"]')).toHaveLength(
            days.length * 2
        );
    });

    describe("uneven last row", () => {
        const manyDays = (count: number): GridDay[] =>
            Array.from({ length: count }, (_, index) => ({
                value: `2026-08-${String(10 + index).padStart(2, "0")}`,
                label: `Day ${index}`,
                weekday: `Day ${index}`,
                day: "1st",
                month: "August",
                eventsCount: 1,
            }));

        const renderWithColumns = (count: number, columns: number) => {
            vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
                width: columns * DAY_TILE_MIN_WIDTH,
            } as DOMRect);

            renderPicker({ days: manyDays(count), activeDay: "2026-08-10" });
        };

        // Position of each cell: "filler" or the day's label
        const readCells = () =>
            [...pageElements.strip.children].map((cell) =>
                cell.querySelector("[data-day-filler]")
                    ? "filler"
                    : (cell.querySelector("button")?.getAttribute("aria-label") ?? "")
            );

        it("should not add fillers to full rows", () => {
            renderWithColumns(6, 3);

            expect(pageElements.strip.querySelectorAll("[data-day-filler]")).toHaveLength(0);
        });

        it("should fill single empty spot after the last day", () => {
            renderWithColumns(8, 3);

            expect(readCells().slice(-3)).toEqual([
                "Day 6 (1 events)",
                "Day 7 (1 events)",
                "filler",
            ]);
        });

        it("should center last day between fillers when even number of spots is left", () => {
            renderWithColumns(7, 3);

            expect(readCells().slice(-3)).toEqual(["filler", "Day 6 (1 events)", "filler"]);
        });

        it("should put extra filler on the right when odd number of spots is left", () => {
            renderWithColumns(13, 4);

            expect(readCells().slice(-4)).toEqual([
                "filler",
                "Day 12 (1 events)",
                "filler",
                "filler",
            ]);
        });

        it("should close every row with triangles", () => {
            renderWithColumns(7, 3);

            expect(
                pageElements.strip.querySelectorAll('[aria-hidden="true"]:not([data-day-filler])')
            ).toHaveLength(6); // two triangles, three rows
        });
    });
});
