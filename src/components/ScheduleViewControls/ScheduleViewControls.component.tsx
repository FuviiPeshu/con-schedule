import { TfiCalendar, TfiViewGrid, TfiViewListAlt } from "react-icons/tfi";

import { ListDisplayMode, ScheduleView } from "../../schedule.types";
import { CheckboxComponent } from "../Checkbox";
import { SegmentedButtonGroupComponent } from "../SegmentedButtonGroup";
import { ViewControls } from "./ScheduleViewControls.styled";

const viewOptions = [
    { value: ScheduleView.List, content: "List view", icon: <TfiViewListAlt /> },
    { value: ScheduleView.Calendar, content: "Calendar view", icon: <TfiCalendar /> },
] as const;

interface ScheduleViewControlsProps {
    view: ScheduleView;
    onViewChange: (view: ScheduleView) => void;
    listDisplayMode: ListDisplayMode;
    onListDisplayModeChange: (mode: ListDisplayMode) => void;
    collapsed?: boolean;
}

export const ScheduleViewControlsComponent = ({
    view,
    onViewChange,
    listDisplayMode,
    onListDisplayModeChange,
    collapsed = false,
}: ScheduleViewControlsProps) => (
    <ViewControls $collapsed={collapsed}>
        <SegmentedButtonGroupComponent
            aria-label="Schedule view"
            orientation={collapsed ? "vertical" : "horizontal"}
            options={viewOptions}
            value={view}
            onChange={onViewChange}
        />
        <CheckboxComponent
            label="Compact"
            compact={collapsed}
            checked={listDisplayMode === ListDisplayMode.Compact}
            disabled={view === ScheduleView.Calendar}
            onChange={(checked) =>
                onListDisplayModeChange(checked ? ListDisplayMode.Compact : ListDisplayMode.Full)
            }
            icon={<TfiViewGrid aria-hidden="true" focusable="false" />}
            bold
        />
    </ViewControls>
);
