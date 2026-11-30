import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GridSettingsMenuComponent } from "./GridSettingsMenu.component";

const renderMenu = (followScroll = true) => {
    const handlers = {
        onSwapOrientation: vi.fn(),
        onFollowScrollChange: vi.fn(),
        onManageRooms: vi.fn(),
    };

    render(<GridSettingsMenuComponent followScroll={followScroll} {...handlers} />);

    return handlers;
};

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Grid settings" });
    },
};

describe("Components / GridSettingsMenu", () => {
    it("should swap columns and rows and close", () => {
        const { onSwapOrientation } = renderMenu();

        fireEvent.click(pageElements.trigger);
        fireEvent.click(screen.getByRole("button", { name: "Swap columns and rows" }));

        expect(onSwapOrientation).toHaveBeenCalledOnce();
        expect(screen.queryByRole("dialog", { name: "Grid settings" })).not.toBeInTheDocument();
    });

    it("should handle disabling text scroll while it is on", () => {
        const { onFollowScrollChange } = renderMenu(true);

        fireEvent.click(pageElements.trigger);
        fireEvent.click(screen.getByRole("button", { name: "Disable event text scroll" }));

        expect(onFollowScrollChange).toHaveBeenCalledWith(false);
    });

    it("should handle enabling text scroll while it is off", () => {
        const { onFollowScrollChange } = renderMenu(false);

        fireEvent.click(pageElements.trigger);
        fireEvent.click(screen.getByRole("button", { name: "Enable event text scroll" }));

        expect(onFollowScrollChange).toHaveBeenCalledWith(true);
    });

    it("should open visible rooms management and close", () => {
        const { onManageRooms } = renderMenu();

        fireEvent.click(pageElements.trigger);
        fireEvent.click(screen.getByRole("button", { name: "Manage visible rooms" }));

        expect(onManageRooms).toHaveBeenCalledOnce();
        expect(screen.queryByRole("dialog", { name: "Grid settings" })).not.toBeInTheDocument();
    });
});
