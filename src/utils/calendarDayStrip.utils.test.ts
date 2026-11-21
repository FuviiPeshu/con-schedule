import { describe, expect, it } from "vitest";

import { DAY_TILE_MIN_WIDTH, getDayColumns } from "./calendarDayStrip.utils";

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
