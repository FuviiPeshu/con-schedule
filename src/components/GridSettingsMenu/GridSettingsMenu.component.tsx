import { useState } from "react";
import {
    TfiAngleDown,
    TfiControlShuffle,
    TfiLayoutSidebar2,
    TfiLayoutSlider,
    TfiSettings,
} from "react-icons/tfi";

import { CheckboxIcon } from "../Checkbox/Checkbox.styled";
import { PopoverComponent } from "../Popover";
import {
    GridSettingsCaret,
    GridSettingsCornerIcon,
    GridSettingsCornerTrigger,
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
    /** Shows the button without its label */
    compact?: boolean;
    /** Shows the gear-only button for the grid corner */
    corner?: boolean;
}

export type GridSettingsActions = Omit<GridSettingsMenuProps, "compact" | "corner">;

export const GridSettingsMenuComponent = ({
    onSwapOrientation,
    followScroll,
    onFollowScrollChange,
    onManageRooms,
    compact = false,
    corner = false,
}: GridSettingsMenuProps) => {
    const [open, setOpen] = useState(false);

    const choose = (action: () => void) => () => {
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
                corner ? (
                    <GridSettingsCornerTrigger
                        variant="icon"
                        aria-label="Grid settings"
                        title="Grid settings"
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        onClick={() => setOpen((isOpen) => !isOpen)}
                    >
                        <GridSettingsCornerIcon aria-hidden="true">
                            <TfiSettings aria-hidden="true" focusable="false" />
                        </GridSettingsCornerIcon>
                    </GridSettingsCornerTrigger>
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
                    onClick={choose(onSwapOrientation)}
                >
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiControlShuffle aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    Swap columns and rows
                </GridSettingsItem>
                <GridSettingsItem
                    type="button"
                    data-popover-item
                    onClick={choose(() => onFollowScrollChange(!followScroll))}
                >
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiLayoutSlider aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    {followScroll ? "Disable" : "Enable"} event text scroll
                </GridSettingsItem>
                <GridSettingsItem type="button" data-popover-item onClick={choose(onManageRooms)}>
                    <GridSettingsItemIcon aria-hidden="true">
                        <TfiLayoutSidebar2 aria-hidden="true" focusable="false" />
                    </GridSettingsItemIcon>
                    Manage visible rooms
                </GridSettingsItem>
            </GridSettingsList>
        </PopoverComponent>
    );
};
