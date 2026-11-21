import { useElementWidth } from "../../hooks/useElementWidth";
import type { CalendarDay } from "../../schedule.types";
import { getDayColumns } from "../../utils/calendarDayStrip.utils";
import { getDayKeyTitle } from "../../utils/scheduleFilters.utils";
import {
    CalendarDayButton,
    CalendarDayCell,
    CalendarDayDate,
    CalendarDayDateDetails,
    CalendarDayEdge,
    CalendarDayEventCount,
    CalendarDayMeta,
    CalendarDayNumber,
    CalendarDayPicker,
    CalendarDayStrip,
    CalendarDayWeekday,
} from "./CalendarDayPicker.styled";

interface CalendarDayPickerProps {
    days: CalendarDay[];
    activeDay: string;
    disabledDays: ReadonlySet<string>;
    onSelectDay: (day: string) => void;
}

export const CalendarDayPickerComponent = ({
    days,
    activeDay,
    disabledDays,
    onSelectDay,
}: CalendarDayPickerProps) => {
    const [stripRef, stripWidth] = useElementWidth<HTMLDivElement>();
    const columns = getDayColumns(days.length, stripWidth);

    return (
        <CalendarDayPicker>
            <CalendarDayStrip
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
                        <CalendarDayCell
                            key={day.value}
                            $mirrored={Math.floor(index / columns) % 2 === 1}
                        >
                            {column === 0 && <CalendarDayEdge aria-hidden $side="start" />}
                            <CalendarDayButton
                                type="button"
                                aria-label={`${day.label} (${day.eventsCount} events)`}
                                aria-pressed={isActive}
                                title={getDayKeyTitle(day.value)}
                                disabled={disabledDays.has(day.value)}
                                onClick={() => onSelectDay(day.value)}
                                $active={isActive}
                            >
                                <CalendarDayDate>
                                    <CalendarDayWeekday $active={isActive}>
                                        {day.day} {day.month}
                                    </CalendarDayWeekday>
                                    <CalendarDayDateDetails>
                                        <CalendarDayNumber $active={isActive}>
                                            {day.weekday}
                                        </CalendarDayNumber>
                                    </CalendarDayDateDetails>
                                </CalendarDayDate>
                                <CalendarDayMeta $active={isActive}>
                                    <CalendarDayEventCount $active={isActive}>
                                        {day.eventsCount}
                                    </CalendarDayEventCount>
                                    <span>{day.eventsCount === 1 ? "event" : "events"}</span>
                                </CalendarDayMeta>
                            </CalendarDayButton>
                            {isRowEnd && <CalendarDayEdge aria-hidden $side="end" />}
                        </CalendarDayCell>
                    );
                })}
            </CalendarDayStrip>
        </CalendarDayPicker>
    );
};
