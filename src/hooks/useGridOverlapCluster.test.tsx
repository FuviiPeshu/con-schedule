import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../__mocks__/schedule.mocks";
import type { EventSlot } from "../api";
import { getGridDisplayItems } from "../utils/gridLayout.utils";
import { getGridEvents } from "../utils/scheduleEvents.utils";
import { useGridOverlapCluster } from "./useGridOverlapCluster";

const day = "2026-08-20";
const events: EventSlot[] = Array.from({ length: 4 }, (_, index) => ({
    ...EXAMPLE_EVENT_MOCK_DATA,
    id: 900 + index,
    title: `Overlap ${index + 1}`,
}));

const setup = (
    eventId: string | null,
    { visibleEvents = events }: { visibleEvents?: EventSlot[] } = {}
) => {
    const updateSearchParams = vi.fn();
    const displayItems = getGridDisplayItems(getGridEvents(visibleEvents, day));
    const hook = renderHook(() =>
        useGridOverlapCluster({
            eventId,
            events,
            activeDay: day,
            displayItems,
            updateSearchParams,
        })
    );

    return { ...hook, updateSearchParams };
};

const applyLastUpdate = (updateSearchParams: ReturnType<typeof vi.fn>, query = "") => {
    const params = new URLSearchParams(query);
    updateSearchParams.mock.calls[updateSearchParams.mock.calls.length - 1][0](params);
    return params;
};

describe("Hooks / useGridOverlapCluster", () => {
    it("should resolve nothing without an anchor", () => {
        const { result } = setup(null);

        expect(result.current.cluster).toBeNull();
    });

    it("should resolve the visible cluster through any of its events and mark it open", () => {
        const { result } = setup("903");

        expect(result.current.cluster?.id).toBe(900);
        expect(result.current.isOpen(result.current.cluster!)).toBe(true);
    });

    it("should fall back to the full-day cluster when nothing is visible", () => {
        const { result } = setup("901", { visibleEvents: [] });

        expect(result.current.cluster?.events).toHaveLength(4);
        expect(result.current.isOpen(result.current.cluster!)).toBe(false);
    });

    it("should write the cluster id on open and keep other params", () => {
        const { result, updateSearchParams } = setup("902");

        result.current.open(result.current.cluster!);

        expect(applyLastUpdate(updateSearchParams, "date=2026-08-20").toString()).toBe(
            "date=2026-08-20&overlap=900"
        );
    });

    it("should remove only the overlap param on close", () => {
        const { result, updateSearchParams } = setup("900");

        result.current.close();

        expect(applyLastUpdate(updateSearchParams, "date=2026-08-20&overlap=900").toString()).toBe(
            "date=2026-08-20"
        );
    });
});
