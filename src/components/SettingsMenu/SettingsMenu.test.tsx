import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ListDisplayMode } from "../../schedule.types";
import { SettingsMenuComponent } from "./SettingsMenu.component";

const renderMenu = ({
    displayMode = ListDisplayMode.Full as ListDisplayMode,
    followScroll = true,
    floating = false,
} = {}) => {
    const list = { displayMode, onDisplayModeChange: vi.fn(), onResetView: vi.fn() };
    const grid = {
        followScroll,
        onSwapOrientation: vi.fn(),
        onFollowScrollChange: vi.fn(),
        onManageRooms: vi.fn(),
        onResetView: vi.fn(),
    };
    const onResetAll = vi.fn();

    render(
        <SettingsMenuComponent
            list={list}
            grid={grid}
            onResetAll={onResetAll}
            floating={floating}
        />
    );
    fireEvent.click(pageElements.trigger);

    return { list, grid, onResetAll };
};

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Settings" });
    },
    get dialog() {
        return screen.getByRole("dialog", { name: "Settings" });
    },
    get dialogQuery() {
        return screen.queryByRole("dialog", { name: "Settings" });
    },
    get listSection() {
        return screen.getByRole("group", { name: "List view" });
    },
    get gridSection() {
        return screen.getByRole("group", { name: "Grid view" });
    },
};

describe("Components / SettingsMenu", () => {
    it("should handle enabling compact view when it was disabled", () => {
        const { list } = renderMenu();

        fireEvent.click(screen.getByRole("button", { name: "Enable compact view" }));

        expect(list.onDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Compact);
        expect(pageElements.dialogQuery).not.toBeInTheDocument();
    });

    it("should handle disabling compact view when it was enabled", () => {
        const { list } = renderMenu({ displayMode: ListDisplayMode.Compact });

        fireEvent.click(screen.getByRole("button", { name: "Disable compact view" }));

        expect(list.onDisplayModeChange).toHaveBeenCalledWith(ListDisplayMode.Full);
    });

    it("should handle swapping columns and rows and close menu", () => {
        const { grid } = renderMenu();

        fireEvent.click(screen.getByRole("button", { name: "Swap columns and rows" }));

        expect(grid.onSwapOrientation).toHaveBeenCalledOnce();
        expect(pageElements.dialogQuery).not.toBeInTheDocument();
    });

    it("should handle disabling text scroll when it was enabled", () => {
        const { grid } = renderMenu();

        fireEvent.click(screen.getByRole("button", { name: "Disable event text scroll" }));

        expect(grid.onFollowScrollChange).toHaveBeenCalledWith(false);
    });

    it("should handle enabling text scroll when it was disabled", () => {
        const { grid } = renderMenu({ followScroll: false });

        fireEvent.click(screen.getByRole("button", { name: "Enable event text scroll" }));

        expect(grid.onFollowScrollChange).toHaveBeenCalledWith(true);
    });

    it("should open visible rooms management and close menu", () => {
        const { grid } = renderMenu();

        fireEvent.click(screen.getByRole("button", { name: "Manage visible rooms" }));

        expect(grid.onManageRooms).toHaveBeenCalledOnce();
        expect(pageElements.dialogQuery).not.toBeInTheDocument();
    });

    it("should end each view section with its own reset", () => {
        const { list, grid } = renderMenu();
        const listItems = within(pageElements.listSection).getAllByRole("button");
        const gridItems = within(pageElements.gridSection).getAllByRole("button");

        expect(listItems.at(-1)).toHaveAccessibleName("Reset list view");
        expect(gridItems.at(-1)).toHaveAccessibleName("Reset grid view");

        fireEvent.click(gridItems.at(-1)!);

        expect(grid.onResetView).toHaveBeenCalledOnce();
        expect(list.onResetView).not.toHaveBeenCalled();
    });

    it("should offer reset of all views and close menu", () => {
        const { list, grid, onResetAll } = renderMenu();

        fireEvent.click(screen.getByRole("button", { name: "Reset all" }));

        expect(onResetAll).toHaveBeenCalledOnce();
        expect(list.onResetView).not.toHaveBeenCalled();
        expect(grid.onResetView).not.toHaveBeenCalled();
        expect(pageElements.dialogQuery).not.toBeInTheDocument();
    });

    it("should use shared popover layer for the floating settings panel", () => {
        renderMenu({ floating: true });

        expect(pageElements.dialog).toHaveStyle({ zIndex: "100" });
    });
});
