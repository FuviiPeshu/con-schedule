import { TfiLayoutGrid3, TfiViewListAlt } from "react-icons/tfi";

import { ScheduleView } from "../../schedule.types";
import { SegmentedButtonGroupComponent } from "../SegmentedButtonGroup";
import { SettingsMenuComponent } from "../SettingsMenu";
import type { GridSettingsActions, ListSettingsActions } from "../SettingsMenu";
import { ViewControls } from "./ScheduleViewControls.styled";

const VIEW_OPTIONS = [
    { value: ScheduleView.List, content: "List view", icon: <TfiViewListAlt /> },
    { value: ScheduleView.Grid, content: "Grid view", icon: <TfiLayoutGrid3 /> },
] as const;

interface ScheduleViewControlsProps {
    view: ScheduleView;
    onViewChange: (view: ScheduleView) => void;
    listSettings: ListSettingsActions;
    gridSettings: GridSettingsActions;
    onResetAll: () => void;
    collapsed?: boolean;
}

export const ScheduleViewControlsComponent = ({
    view,
    onViewChange,
    listSettings,
    gridSettings,
    onResetAll,
    collapsed = false,
}: ScheduleViewControlsProps) => (
    <ViewControls $collapsed={collapsed}>
        <SegmentedButtonGroupComponent
            aria-label="Schedule view"
            orientation={collapsed ? "vertical" : "horizontal"}
            options={VIEW_OPTIONS}
            value={view}
            onChange={onViewChange}
            fill={!collapsed}
        />
        <SettingsMenuComponent
            list={listSettings}
            grid={gridSettings}
            onResetAll={onResetAll}
            compact={collapsed}
        />
    </ViewControls>
);
