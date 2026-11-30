import { useElementWidth } from "../../hooks/useElementWidth";
import type { GridDay } from "../../schedule.types";
import { getDayColumns, getGridDayStripCells } from "../../utils/gridDayStrip.utils";
import { getDayKeyTitle } from "../../utils/scheduleFilters.utils";
import {
    GridDayButton,
    GridDayCell,
    GridDayDate,
    GridDayDateDetails,
    GridDayEdge,
    GridDayEventCount,
    GridDayFiller,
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
    const cells = getGridDayStripCells(days, columns);

    return (
        <GridDayPicker>
            <GridDayStrip
                ref={stripRef}
                role="group"
                aria-label="Schedule days"
                $columns={columns}
                $compact={columns < days.length}
            >
                {cells.map((cell, index) => {
                    const isFiller = "filler" in cell;
                    const column = index % columns;
                    const isRowEnd = column === columns - 1;
                    const mirrored = Math.floor(index / columns) % 2 === 1;
                    const key = isFiller ? cell.filler : cell.value;
                    const isActive = isFiller ? false : cell.value === activeDay;

                    return (
                        <GridDayCell key={key} $mirrored={mirrored}>
                            {column === 0 && <GridDayEdge aria-hidden $side="start" />}
                            {isFiller ? (
                                <GridDayFiller aria-hidden data-day-filler />
                            ) : (
                                <GridDayButton
                                    type="button"
                                    aria-label={`${cell.label} (${cell.eventsCount} events)`}
                                    aria-pressed={isActive}
                                    title={getDayKeyTitle(cell.value)}
                                    disabled={disabledDays.has(cell.value)}
                                    onClick={() => onSelectDay(cell.value)}
                                    $active={isActive}
                                >
                                    <GridDayDate>
                                        <GridDayWeekday $active={isActive}>
                                            {cell.day} {cell.month}
                                        </GridDayWeekday>
                                        <GridDayDateDetails>
                                            <GridDayNumber $active={isActive}>
                                                {cell.weekday}
                                            </GridDayNumber>
                                        </GridDayDateDetails>
                                    </GridDayDate>
                                    <GridDayMeta $active={isActive}>
                                        <GridDayEventCount $active={isActive}>
                                            {cell.eventsCount}
                                        </GridDayEventCount>
                                        <span>{cell.eventsCount === 1 ? "event" : "events"}</span>
                                    </GridDayMeta>
                                </GridDayButton>
                            )}
                            {isRowEnd && <GridDayEdge aria-hidden $side="end" />}
                        </GridDayCell>
                    );
                })}
            </GridDayStrip>
        </GridDayPicker>
    );
};
