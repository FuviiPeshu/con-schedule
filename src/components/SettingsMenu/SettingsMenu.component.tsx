import { useState } from "react";
import {
    TfiBackLeft,
    TfiControlShuffle,
    TfiLayers,
    TfiLayoutSidebar2,
    TfiLayoutSlider,
    TfiSettings,
} from "react-icons/tfi";

import { ListDisplayMode } from "../../schedule.types";
import { ButtonComponent } from "../Button";
import { FloatingActionButton } from "../FloatingActionCorner";
import { PopoverComponent } from "../Popover";
import {
    CollapsedSettingsTrigger,
    SettingsItem,
    SettingsItemIcon,
    SettingsList,
    SettingsResetWrapper,
    SettingsSection,
    SettingsSectionTitle,
    SettingsTrigger,
} from "./SettingsMenu.styled";

export interface ListSettingsActions {
    displayMode: ListDisplayMode;
    onDisplayModeChange: (mode: ListDisplayMode) => void;
    onResetView: () => void;
}

export interface GridSettingsActions {
    onSwapOrientation: () => void;
    followScroll: boolean;
    onFollowScrollChange: (followScroll: boolean) => void;
    onManageRooms: () => void;
    onResetView: () => void;
}

export interface SettingsMenuProps {
    list: ListSettingsActions;
    grid: GridSettingsActions;
    onResetAll: () => void;
    compact?: boolean;
    floating?: boolean;
}

export const SettingsMenuComponent = ({
    list,
    grid,
    onResetAll,
    compact = false,
    floating = false,
}: SettingsMenuProps) => {
    const [open, setOpen] = useState(false);
    const isCompactList = list.displayMode === ListDisplayMode.Compact;

    const sections = [
        {
            title: "List view",
            items: [
                {
                    label: `${isCompactList ? "Disable" : "Enable"} compact view`,
                    icon: <TfiLayers aria-hidden="true" focusable="false" />,
                    onClick: () =>
                        list.onDisplayModeChange(
                            isCompactList ? ListDisplayMode.Full : ListDisplayMode.Compact
                        ),
                },
                {
                    label: "Reset list view",
                    icon: <TfiBackLeft aria-hidden="true" focusable="false" />,
                    onClick: list.onResetView,
                },
            ],
        },
        {
            title: "Grid view",
            items: [
                {
                    label: "Swap columns and rows",
                    icon: <TfiControlShuffle aria-hidden="true" focusable="false" />,
                    onClick: grid.onSwapOrientation,
                },
                {
                    label: `${grid.followScroll ? "Disable" : "Enable"} event text scroll`,
                    icon: <TfiLayoutSlider aria-hidden="true" focusable="false" />,
                    onClick: () => grid.onFollowScrollChange(!grid.followScroll),
                },
                {
                    label: "Manage visible rooms",
                    icon: <TfiLayoutSidebar2 aria-hidden="true" focusable="false" />,
                    onClick: grid.onManageRooms,
                },
                {
                    label: "Reset grid view",
                    icon: <TfiBackLeft aria-hidden="true" focusable="false" />,
                    onClick: grid.onResetView,
                },
            ],
        },
    ];

    const triggerProps = {
        type: "button",
        "aria-label": "Settings",
        title: "Settings",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        onClick: () => setOpen((isOpen) => !isOpen),
    } as const;
    const icon = <TfiSettings aria-hidden="true" focusable="false" />;

    let trigger = (
        <SettingsTrigger {...triggerProps}>
            Settings
            {icon}
        </SettingsTrigger>
    );

    if (floating) {
        trigger = (
            <FloatingActionButton {...triggerProps} variant="icon">
                {icon}
            </FloatingActionButton>
        );
    } else if (compact) {
        trigger = (
            <CollapsedSettingsTrigger {...triggerProps} variant="icon">
                {icon}
            </CollapsedSettingsTrigger>
        );
    }

    return (
        <PopoverComponent
            open={open}
            onClose={() => setOpen(false)}
            label="Settings"
            align={floating || compact ? "stretch" : "center"}
            trigger={trigger}
        >
            <SettingsList>
                {sections.map(({ title, items }) => (
                    <SettingsSection key={title} role="group" aria-label={title}>
                        <SettingsSectionTitle aria-hidden="true">{title}</SettingsSectionTitle>
                        {items.map((item) => (
                            <SettingsItem
                                key={item.label}
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    item.onClick();
                                }}
                                data-popover-item
                            >
                                <SettingsItemIcon aria-hidden="true">{item.icon}</SettingsItemIcon>
                                {item.label}
                            </SettingsItem>
                        ))}
                    </SettingsSection>
                ))}
                <SettingsResetWrapper>
                    <ButtonComponent
                        variant="primary"
                        onClick={() => {
                            setOpen(false);
                            onResetAll();
                        }}
                        data-popover-item
                    >
                        Reset all
                    </ButtonComponent>
                </SettingsResetWrapper>
            </SettingsList>
        </PopoverComponent>
    );
};
