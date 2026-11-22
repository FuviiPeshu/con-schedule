export const DAY_TILE_MIN_WIDTH = 150;

/** Get all possible column counts that split the days into equal length rows */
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
