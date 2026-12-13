import { TfiLayers, TfiLayoutGrid3, TfiViewListAlt } from "react-icons/tfi";

import { ListDisplayMode, ScheduleView } from "../../schedule.types";
import { CheckboxComponent } from "../Checkbox";
import { GridSettingsMenuComponent } from "../GridSettingsMenu";
import type { GridSettingsActions } from "../GridSettingsMenu";
import { SegmentedButtonGroupComponent } from "../SegmentedButtonGroup";
import { ViewControls } from "./ScheduleViewControls.styled";

const VIEW_OPTIONS = [
    { value: ScheduleView.List, content: "List view", icon: <TfiViewListAlt /> },
    { value: ScheduleView.Grid, content: "Grid view", icon: <TfiLayoutGrid3 /> },
] as const;

interface ScheduleViewControlsProps {
    view: ScheduleView;
    onViewChange: (view: ScheduleView) => void;
    listDisplayMode: ListDisplayMode;
    onListDisplayModeChange: (mode: ListDisplayMode) => void;
    gridSettings: GridSettingsActions;
    collapsed?: boolean;
}

export const ScheduleViewControlsComponent = ({
    view,
    onViewChange,
    listDisplayMode,
    onListDisplayModeChange,
    gridSettings,
    collapsed = false,
}: ScheduleViewControlsProps) => (
    <ViewControls $collapsed={collapsed} $gridView={view === ScheduleView.Grid}>
        <SegmentedButtonGroupComponent
            aria-label="Schedule view"
            orientation={collapsed ? "vertical" : "horizontal"}
            options={VIEW_OPTIONS}
            value={view}
            onChange={onViewChange}
            fill={!collapsed}
        />
        {view === ScheduleView.Grid ? (
            <GridSettingsMenuComponent {...gridSettings} compact={collapsed} />
        ) : (
            <CheckboxComponent
                label="Compact"
                compact={collapsed}
                checked={listDisplayMode === ListDisplayMode.Compact}
                onChange={(checked) =>
                    onListDisplayModeChange(
                        checked ? ListDisplayMode.Compact : ListDisplayMode.Full
                    )
                }
                icon={<TfiLayers aria-hidden="true" focusable="false" />}
                bold
            />
        )}
    </ViewControls>
);
