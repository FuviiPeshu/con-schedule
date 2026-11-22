import { useElementWidth } from "../../hooks/useElementWidth";
import type { GridDay } from "../../schedule.types";
import { getDayColumns } from "../../utils/gridDayStrip.utils";
import { getDayKeyTitle } from "../../utils/scheduleFilters.utils";
import {
    GridDayButton,
    GridDayCell,
    GridDayDate,
    GridDayDateDetails,
    GridDayEdge,
    GridDayEventCount,
    GridDayMeta,
    GridDayNumber,
    GridDayPicker,
    GridDayStrip,
    GridDayWeekday,
} from "./GridDayPicker.styled";

interface GridDayPickerProps {
    days: GridDay[];
    activeDay: string;
    disabledDays: ReadonlySet<string>;
    onSelectDay: (day: string) => void;
}

export const GridDayPickerComponent = ({
    days,
    activeDay,
    disabledDays,
    onSelectDay,
}: GridDayPickerProps) => {
    const [stripRef, stripWidth] = useElementWidth<HTMLDivElement>();
    const columns = getDayColumns(days.length, stripWidth);

    return (
        <GridDayPicker>
            <GridDayStrip
                ref={stripRef}
                role="group"
                aria-label="Schedule days"
                $columns={columns}
                $compact={columns < days.length}
            >
                {days.map((day, index) => {
                    const isActive = day.value === activeDay;
                    const column = index % columns;
                    const isRowEnd = column === columns - 1 || index === days.length - 1;

                    return (
                        <GridDayCell
                            key={day.value}
                            $mirrored={Math.floor(index / columns) % 2 === 1}
                        >
                            {column === 0 && <GridDayEdge aria-hidden $side="start" />}
                            <GridDayButton
                                type="button"
                                aria-label={`${day.label} (${day.eventsCount} events)`}
                                aria-pressed={isActive}
                                title={getDayKeyTitle(day.value)}
                                disabled={disabledDays.has(day.value)}
                                onClick={() => onSelectDay(day.value)}
                                $active={isActive}
                            >
                                <GridDayDate>
                                    <GridDayWeekday $active={isActive}>
                                        {day.day} {day.month}
                                    </GridDayWeekday>
                                    <GridDayDateDetails>
                                        <GridDayNumber $active={isActive}>
                                            {day.weekday}
                                        </GridDayNumber>
                                    </GridDayDateDetails>
                                </GridDayDate>
                                <GridDayMeta $active={isActive}>
                                    <GridDayEventCount $active={isActive}>
                                        {day.eventsCount}
                                    </GridDayEventCount>
                                    <span>{day.eventsCount === 1 ? "event" : "events"}</span>
                                </GridDayMeta>
                            </GridDayButton>
                            {isRowEnd && <GridDayEdge aria-hidden $side="end" />}
                        </GridDayCell>
                    );
                })}
            </GridDayStrip>
        </GridDayPicker>
    );
};
