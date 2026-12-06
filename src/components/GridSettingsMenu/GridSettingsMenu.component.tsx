import { useState } from "react";
import {
    TfiAngleDown,
    TfiBackLeft,
    TfiControlShuffle,
    TfiLayoutSidebar2,
    TfiLayoutSlider,
    TfiSettings,
} from "react-icons/tfi";

import { CheckboxIcon } from "../Checkbox/Checkbox.styled";
import { FloatingActionButton } from "../FloatingActionCorner";
import { PopoverComponent } from "../Popover";
import {
    GridSettingsCaret,
    GridSettingsItem,
    GridSettingsItemIcon,
    GridSettingsList,
    GridSettingsTrigger,
} from "./GridSettingsMenu.styled";

export interface GridSettingsMenuProps {
    onSwapOrientation: () => void;
    followScroll: boolean;
    onFollowScrollChange: (followScroll: boolean) => void;
    onManageRooms: () => void;
    onResetView: () => void;
    /** Shows the button without its label */
    compact?: boolean;
    floating?: boolean;
}

export type GridSettingsActions = Omit<GridSettingsMenuProps, "compact" | "floating">;

export const GridSettingsMenuComponent = ({
    onSwapOrientation,
    followScroll,
    onFollowScrollChange,
    onManageRooms,
    onResetView,
    compact = false,
    floating = false,
}: GridSettingsMenuProps) => {
    const [open, setOpen] = useState(false);

    const handleAction = (action: () => void) => () => {
        setOpen(false);
        action();
    };

    return (
        <PopoverComponent
            open={open}
            onClose={() => setOpen(false)}
            label="Grid settings"
            align="stretch"
            trigger={
                floating ? (
                    <FloatingActionButton
                        variant="icon"
                        aria-label="Grid settings"
                        title="Grid settings"
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        onClick={() => setOpen((isOpen) => !isOpen)}
                    >
                        <TfiSettings aria-hidden="true" focusable="false" />
                    </FloatingActionButton>
                ) : (
                    <GridSettingsTrigger
                        type="button"
                        aria-label="Grid settings"
                        title="Grid settings"
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        onClick={() => setOpen((isOpen) => !isOpen)}
                        $compact={compact}
                    >
                        <GridSettingsCaret aria-hidden="true">
                            <TfiAngleDown aria-hidden="true" focusable="false" />
                        </GridSettingsCaret>
                        {!compact && "Settings"}
                        <CheckboxIcon aria-hidden="true">
                            <TfiSettings aria-hidden="true" focusable="false" />
                        </CheckboxIcon>
                    </GridSettingsTrigger>
                )
            }
        >
            <GridSettingsList>
                <GridSettingsItem
                    type="button"
                    data-popover-item
                    onClick={handleAction(onSwapOrientation)}
                >
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiControlShuffle aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    Swap columns and rows
                </GridSettingsItem>
                <GridSettingsItem
                    type="button"
                    data-popover-item
                    onClick={handleAction(() => onFollowScrollChange(!followScroll))}
                >
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiLayoutSlider aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    {followScroll ? "Disable" : "Enable"} event text scroll
                </GridSettingsItem>
                <GridSettingsItem
                    type="button"
                    data-popover-item
                    onClick={handleAction(onManageRooms)}
                >
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiLayoutSidebar2 aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    Manage visible rooms
                </GridSettingsItem>
                <GridSettingsItem
                    type="button"
                    data-popover-item
                    onClick={handleAction(onResetView)}
                >
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiBackLeft aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    Reset view
                </GridSettingsItem>
            </GridSettingsList>
        </PopoverComponent>
    );
};
