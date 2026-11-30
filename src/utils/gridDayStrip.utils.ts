import type { GridDay } from "../schedule.types";

export const DAY_TILE_MIN_WIDTH = 150;

export type GridDayStripCell = GridDay | { filler: string };

/** Get all possible column counts that split days into equal length rows */
const getDayColumnCounts = (dayCount: number) => [
    ...new Set(
        Array.from({ length: dayCount }, (_, index) => Math.ceil(dayCount / (dayCount - index)))
    ),
];

/** Get number of day columns that fit within the strip width */
export const getDayColumns = (dayCount: number, stripWidth: number): number =>
    getDayColumnCounts(dayCount)
        .filter((columns) => columns * DAY_TILE_MIN_WIDTH <= stripWidth)
        .at(-1) ?? 1;

/** Adds filler cells around an uneven last row (with the extra cell on the right if needed) */
export const getGridDayStripCells = (days: GridDay[], columns: number): GridDayStripCell[] => {
    const lastRowDays = days.length % columns;
    const emptySpots = lastRowDays === 0 ? 0 : columns - lastRowDays;
    const leading = Math.floor(emptySpots / 2);
    const trailing = emptySpots - leading;
    const lastRowStart = days.length - lastRowDays;

    return [
        ...days.slice(0, lastRowStart),
        ...Array.from({ length: leading }, (_, index) => ({ filler: `leading-${index}` })),
        ...days.slice(lastRowStart),
        ...Array.from({ length: trailing }, (_, index) => ({ filler: `trailing-${index}` })),
    ];
};
