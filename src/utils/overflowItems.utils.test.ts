import { describe, expect, it } from "vitest";

import { getRowsNeeded, getSplitRowsNeeded, getVisibleItemCount } from "./overflowItems.utils";

describe("Utils / getVisibleItemCount", () => {
    const widths = [50, 50, 50, 50];
    const base = { widths, gap: 10, markerWidth: 10, maxRows: 1 };

    it("should keep every item when they all fit", () => {
        expect(getVisibleItemCount({ ...base, available: 230 })).toBe(4);
        expect(getVisibleItemCount({ ...base, available: 400 })).toBe(4);
    });

    it("should drop trailing items only and leave room for overflow marker", () => {
        expect(getVisibleItemCount({ ...base, available: 200 })).toBe(3);
        expect(getVisibleItemCount({ ...base, available: 189 })).toBe(2);
    });

    it("should always keep the first item", () => {
        expect(getVisibleItemCount({ ...base, available: 30 })).toBe(1);
        expect(getVisibleItemCount({ ...base, widths: [80], available: 30 })).toBe(1);
    });

    it("should handle no items", () => {
        expect(getVisibleItemCount({ ...base, widths: [], available: 100 })).toBe(0);
    });

    it("should fill more rows if they are allowed", () => {
        expect(getVisibleItemCount({ ...base, available: 120, maxRows: 2 })).toBe(4);
        expect(getVisibleItemCount({ ...base, available: 120, maxRows: 1 })).toBe(1);
    });

    it("should keep overflow marker on the last allowed row", () => {
        expect(getVisibleItemCount({ ...base, available: 60, maxRows: 3 })).toBe(2);
    });
});

describe("Utils / getRowsNeeded", () => {
    it("should calculate needed rows properly", () => {
        const params = { widths: [50, 50, 50, 50], gap: 10 };

        expect(getRowsNeeded({ ...params, available: 230 })).toBe(1);
        expect(getRowsNeeded({ ...params, available: 120 })).toBe(2);
        expect(getRowsNeeded({ ...params, available: 60 })).toBe(4);
    });

    it("should split rows for items wider than the available space", () => {
        expect(getRowsNeeded({ widths: [300, 20], gap: 10, available: 100 })).toBe(2);
    });
});

describe("Utils / getSplitRowsNeeded", () => {
    it("should split groups into separate rows", () => {
        const groups = [[50, 50], [50]];

        expect(getSplitRowsNeeded({ groups, gap: 10, available: 400 })).toBe(2);
        expect(getRowsNeeded({ widths: [50, 50, 50], gap: 10, available: 400 })).toBe(1);
    });

    it("should wrap group that does not fit into its own row", () => {
        expect(getSplitRowsNeeded({ groups: [[50, 50, 50], [50]], gap: 10, available: 120 })).toBe(
            3
        );
    });

    it("shouldn't need rows without groups", () => {
        expect(getSplitRowsNeeded({ groups: [], gap: 10, available: 120 })).toBe(0);
    });
});
