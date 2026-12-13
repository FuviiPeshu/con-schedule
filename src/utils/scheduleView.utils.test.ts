import { describe, expect, it } from "vitest";

import { ScheduleView } from "../schedule.types";
import { readStoredScheduleView, resolveScheduleView } from "./scheduleView.utils";
import { STORAGE_KEYS } from "./storage.utils";

const resolve = (query: string, options: { reset?: boolean; storedView?: ScheduleView } = {}) =>
    resolveScheduleView({
        searchParams: new URLSearchParams(query),
        reset: options.reset ?? false,
        storedView: options.storedView ?? ScheduleView.List,
    });

describe("Utils / resolveScheduleView", () => {
    it("should default to list view (e.g. for an unsupported stored view)", () => {
        window.localStorage.setItem(STORAGE_KEYS.view, JSON.stringify("unsupported"));

        expect(readStoredScheduleView()).toBe(ScheduleView.List);
    });

    it("should fall back to the stored view when the URL has no position", () => {
        expect(resolve("", { storedView: ScheduleView.Grid })).toBe(ScheduleView.Grid);
        expect(resolve("?room=Auditorium", { storedView: ScheduleView.List })).toBe(
            ScheduleView.List
        );
    });

    it("should open the grid for a shared day even when the list was stored", () => {
        expect(resolve("?date=2026-08-21", { storedView: ScheduleView.List })).toBe(
            ScheduleView.Grid
        );
    });

    it("should open the list for a page, with or without a day (FULL DAY)", () => {
        expect(resolve("?page=2", { storedView: ScheduleView.Grid })).toBe(ScheduleView.List);
        expect(resolve("?date=2026-08-21&page=1", { storedView: ScheduleView.Grid })).toBe(
            ScheduleView.List
        );
    });

    it("should let reset take priority over a URL-selected view", () => {
        expect(resolve("", { reset: true, storedView: ScheduleView.Grid })).toBe(ScheduleView.List);
        expect(resolve("?date=2026-08-21", { reset: true, storedView: ScheduleView.List })).toBe(
            ScheduleView.List
        );
        expect(resolve("?page=1", { reset: true, storedView: ScheduleView.Grid })).toBe(
            ScheduleView.List
        );
    });
});
