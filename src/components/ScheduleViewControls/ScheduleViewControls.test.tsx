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
    get settingsButton() {
        return screen.getByRole("button", { name: "Settings" });
    },
};

const setup = (view: ScheduleView, collapsed = false) => {
    const onViewChange = vi.fn();
    const listSettings = {
        displayMode: ListDisplayMode.Full,
        onDisplayModeChange: vi.fn(),
        onResetView: vi.fn(),
    };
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
            listSettings={listSettings}
            gridSettings={gridSettings}
            onResetAll={vi.fn()}
            collapsed={collapsed}
        />
    );

    return { onViewChange, listSettings, gridSettings };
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

    it("should pass settings of both views to the menu", () => {
        const { listSettings, gridSettings } = setup(ScheduleView.List);

        expect(pageElements.settingsButton).toHaveTextContent("Settings");

        fireEvent.click(pageElements.settingsButton);
        fireEvent.click(screen.getByRole("button", { name: "Enable compact view" }));
        fireEvent.click(pageElements.settingsButton);
        fireEvent.click(screen.getByRole("button", { name: "Manage visible rooms" }));

        expect(listSettings.onDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Compact);
        expect(gridSettings.onManageRooms).toHaveBeenCalledOnce();
    });

    it("should show compact vertical controls when the panel is collapsed in list view", () => {
        const { onViewChange } = setup(ScheduleView.List, true);

        expect(pageElements.listViewButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("group", { name: "Schedule view" })).toHaveStyle({
            width: "42px",
        });
        expect(pageElements.listViewButton.querySelector("svg")).toBeInTheDocument();
        expect(pageElements.settingsButton).not.toHaveTextContent("Settings");

        fireEvent.click(pageElements.gridViewButton);

        expect(onViewChange).toHaveBeenCalledWith(ScheduleView.Grid);
    });

    it("should show settings without label when panel is collapsed in grid view", () => {
        setup(ScheduleView.Grid, true);

        expect(pageElements.settingsButton).not.toHaveTextContent("Settings");
        expect(pageElements.gridViewButton).toHaveAttribute("aria-pressed", "true");
    });
});
