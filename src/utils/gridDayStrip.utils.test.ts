import { describe, expect, it } from "vitest";

import type { GridDay } from "../schedule.types";
import {
    DAY_TILE_MIN_WIDTH,
    getDayColumns,
    getGridDayStripCells,
    type GridDayStripCell,
} from "./gridDayStrip.utils";

const makeDays = (count: number): GridDay[] =>
    Array.from({ length: count }, (_, index) => ({
        value: `mockDay${index + 1}`,
        label: `Day ${index}`,
        weekday: `Day ${index}`,
        day: String(index + 1),
        month: "Mock Month",
        eventsCount: 1,
    }));

const readCellLabels = (cells: GridDayStripCell[]) =>
    cells.map((cell) => ("filler" in cell ? "filler" : cell.label));

describe("Utils / getDayColumns", () => {
    it("should keep all days in one row when the strip is wide enough", () => {
        expect(getDayColumns(6, 6 * DAY_TILE_MIN_WIDTH)).toBe(6);
        expect(getDayColumns(6, 2000)).toBe(6);
    });

    it("should wrap into rows of equal length as the strip narrows", () => {
        expect(getDayColumns(6, 6 * DAY_TILE_MIN_WIDTH - 1)).toBe(3);
        expect(getDayColumns(6, 3 * DAY_TILE_MIN_WIDTH)).toBe(3);
        expect(getDayColumns(6, 3 * DAY_TILE_MIN_WIDTH - 1)).toBe(2);
        expect(getDayColumns(6, 2 * DAY_TILE_MIN_WIDTH)).toBe(2);
    });

    it("should never use uneven column counts", () => {
        expect(getDayColumns(7, 6 * DAY_TILE_MIN_WIDTH)).toBe(4);
        expect(getDayColumns(7, 3 * DAY_TILE_MIN_WIDTH)).toBe(3);
    });

    it("should fall back to single column when nothing fits or width is unknown", () => {
        expect(getDayColumns(6, DAY_TILE_MIN_WIDTH - 1)).toBe(1);
        expect(getDayColumns(6, 0)).toBe(1);
        expect(getDayColumns(0, 1000)).toBe(1);
    });
});

describe("Utils / getGridDayStripCells", () => {
    it("should not add filler cells to complete rows", () => {
        const days = makeDays(6);

        expect(getGridDayStripCells(days, 3)).toEqual(days);
    });

    it("should fill single empty spot after the days", () => {
        expect(readCellLabels(getGridDayStripCells(makeDays(8), 3)).slice(-3)).toEqual([
            "Day 6",
            "Day 7",
            "filler",
        ]);
    });

    it("should center one day between fillers", () => {
        expect(readCellLabels(getGridDayStripCells(makeDays(7), 3)).slice(-3)).toEqual([
            "filler",
            "Day 6",
            "filler",
        ]);
    });

    it("should put extra filler on the right", () => {
        expect(readCellLabels(getGridDayStripCells(makeDays(13), 4)).slice(-4)).toEqual([
            "filler",
            "Day 12",
            "filler",
            "filler",
        ]);
    });
});
