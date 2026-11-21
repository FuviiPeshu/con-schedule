import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CalendarDay } from "../../schedule.types";
import { CalendarDayPickerComponent } from "./CalendarDayPicker.component";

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

const days: CalendarDay[] = [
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

const renderPicker = (
    overrides: Partial<Parameters<typeof CalendarDayPickerComponent>[0]> = {}
) => {
    const onSelectDay = vi.fn();

    render(
        <CalendarDayPickerComponent
            days={days}
            activeDay="2026-08-20"
            disabledDays={new Set()}
            onSelectDay={onSelectDay}
            {...overrides}
        />
    );

    return { onSelectDay };
};

describe("Components / CalendarDayPicker", () => {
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
});
