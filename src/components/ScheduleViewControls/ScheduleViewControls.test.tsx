import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ListDisplayMode, ScheduleView } from "../../schedule.types";
import { ScheduleViewControlsComponent } from "./ScheduleViewControls.component";

const pageElements = {
    get listViewButton() {
        return screen.getByRole("button", { name: "List view" });
    },
    get gridViewButton() {
        return screen.getByRole("button", { name: "Grid view" });
    },
    get compactViewCheckbox() {
        return screen.getByRole("checkbox", { name: "Compact" });
    },
    get compactViewCheckboxIfPresent() {
        return screen.queryByRole("checkbox", { name: "Compact" });
    },
};

const setup = (
    view: ScheduleView,
    listDisplayMode: ListDisplayMode = ListDisplayMode.Full,
    collapsed = false
) => {
    const onViewChange = vi.fn();
    const onListDisplayModeChange = vi.fn();

    render(
        <ScheduleViewControlsComponent
            view={view}
            onViewChange={onViewChange}
            listDisplayMode={listDisplayMode}
            onListDisplayModeChange={onListDisplayModeChange}
            collapsed={collapsed}
        />
    );

    return { onViewChange, onListDisplayModeChange };
};

describe("Components / ScheduleViewControls", () => {
    it("should mark active view and request the other one", () => {
        const { onViewChange } = setup(ScheduleView.List);

        expect(pageElements.listViewButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "false");

        fireEvent.click(pageElements.gridViewButton);

        expect(onViewChange).toHaveBeenCalledWith(ScheduleView.Grid);
    });

    it("should offer compact option in the list and report its change", () => {
        const { onListDisplayModeChange } = setup(ScheduleView.List);

        fireEvent.click(pageElements.compactViewCheckbox);

        expect(onListDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Compact);
    });

    it("should reflect compact mode and turn it off again", () => {
        const { onListDisplayModeChange } = setup(ScheduleView.List, ListDisplayMode.Compact);

        expect(pageElements.compactViewCheckbox).toBeChecked();

        fireEvent.click(pageElements.compactViewCheckbox);

        expect(onListDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Full);
    });

    it("should disable compact option in the grid view", () => {
        setup(ScheduleView.Grid);

        expect(pageElements.compactViewCheckbox).toBeDisabled();
    });

    it("should show compact vertical controls when the panel is collapsed", () => {
        const { onViewChange, onListDisplayModeChange } = setup(
            ScheduleView.List,
            ListDisplayMode.Compact,
            true
        );

        expect(pageElements.listViewButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "false");
        expect(pageElements.listViewButton.querySelector("svg")).toBeInTheDocument();
        expect(pageElements.compactViewCheckbox).toBeChecked();
        expect(screen.queryByText("Compact")).not.toBeInTheDocument();

        fireEvent.click(pageElements.gridViewButton);
        fireEvent.click(pageElements.compactViewCheckbox);

        expect(onViewChange).toHaveBeenCalledWith(ScheduleView.Grid);
        expect(onListDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Full);
    });

    it("should disable compact control when a collapsed panel shows grid view", () => {
        setup(ScheduleView.Grid, ListDisplayMode.Full, true);

        expect(pageElements.compactViewCheckbox).toBeDisabled();
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
    });
});
