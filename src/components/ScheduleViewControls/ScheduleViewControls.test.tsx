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
    get gridSettingsButton() {
        return screen.getByRole("button", { name: "Grid settings" });
    },
};

const setup = (
    view: ScheduleView,
    listDisplayMode: ListDisplayMode = ListDisplayMode.Full,
    collapsed = false
) => {
    const onViewChange = vi.fn();
    const onListDisplayModeChange = vi.fn();
    const gridSettings = {
        onSwapOrientation: vi.fn(),
        followScroll: true,
        onFollowScrollChange: vi.fn(),
        onManageRooms: vi.fn(),
        onResetView: vi.fn(),
    };

    render(
        <ScheduleViewControlsComponent
            view={view}
            onViewChange={onViewChange}
            listDisplayMode={listDisplayMode}
            onListDisplayModeChange={onListDisplayModeChange}
            gridSettings={gridSettings}
            collapsed={collapsed}
        />
    );

    return { onViewChange, onListDisplayModeChange, gridSettings };
};

describe("Components / ScheduleViewControls", () => {
    it("should mark active view and handle the other one on view change button click", () => {
        const { onViewChange } = setup(ScheduleView.List);

        expect(pageElements.listViewButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("group", { name: "Schedule view" })).toHaveStyle({
            width: "100%",
        });
        expect(pageElements.listViewButton).toHaveStyle({ flex: "1" });
        expect(pageElements.gridViewButton).toHaveStyle({ flex: "1" });

        fireEvent.click(pageElements.gridViewButton);

        expect(onViewChange).toHaveBeenCalledWith(ScheduleView.Grid);
    });

    it("should offer compact option in the list and report its change", () => {
        const { onListDisplayModeChange } = setup(ScheduleView.List);

        expect(pageElements.compactViewCheckbox.closest("label")).toHaveStyle({
            alignSelf: "flex-start",
        });
        fireEvent.click(pageElements.compactViewCheckbox);

        expect(onListDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Compact);
    });

    it("should reflect compact mode and turn it off again", () => {
        const { onListDisplayModeChange } = setup(ScheduleView.List, ListDisplayMode.Compact);

        expect(pageElements.compactViewCheckbox).toBeChecked();

        fireEvent.click(pageElements.compactViewCheckbox);

        expect(onListDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Full);
    });

    it("should swap compact option for grid settings in grid view", () => {
        const { gridSettings } = setup(ScheduleView.Grid);

        expect(pageElements.compactViewCheckboxIfPresent).not.toBeInTheDocument();
        expect(pageElements.gridSettingsButton).toHaveTextContent("Settings");
        expect(pageElements.gridSettingsButton.parentElement).toHaveStyle({
            alignSelf: "flex-end",
        });

        fireEvent.click(pageElements.gridSettingsButton);
        fireEvent.click(screen.getByRole("button", { name: "Manage visible rooms" }));

        expect(gridSettings.onManageRooms).toHaveBeenCalledOnce();
    });

    it("should not show grid settings in list view", () => {
        setup(ScheduleView.List);

        expect(screen.queryByRole("button", { name: "Grid settings" })).not.toBeInTheDocument();
    });

    it("should show compact vertical controls when the panel is collapsed in list view", () => {
        const { onViewChange, onListDisplayModeChange } = setup(
            ScheduleView.List,
            ListDisplayMode.Compact,
            true
        );

        expect(pageElements.listViewButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("group", { name: "Schedule view" })).toHaveStyle({
            width: "42px",
        });
        expect(pageElements.listViewButton.querySelector("svg")).toBeInTheDocument();
        expect(pageElements.compactViewCheckbox).toBeChecked();
        expect(pageElements.compactViewCheckbox.closest("label")).not.toHaveStyle({
            alignSelf: "flex-start",
        });
        expect(screen.queryByText("Compact")).not.toBeInTheDocument();

        fireEvent.click(pageElements.gridViewButton);
        fireEvent.click(pageElements.compactViewCheckbox);

        expect(onViewChange).toHaveBeenCalledWith(ScheduleView.Grid);
        expect(onListDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Full);
    });

    it("should show grid settings without label when panel is collapsed in grid view", () => {
        setup(ScheduleView.Grid, ListDisplayMode.Full, true);

        expect(pageElements.compactViewCheckboxIfPresent).not.toBeInTheDocument();
        expect(pageElements.gridSettingsButton).not.toHaveTextContent("Settings");
        expect(pageElements.gridSettingsButton.parentElement).not.toHaveStyle({
            alignSelf: "flex-end",
        });
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
    });
});
