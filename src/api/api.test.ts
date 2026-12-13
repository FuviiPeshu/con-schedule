import { afterEach, describe, expect, it, vi } from "vitest";

import {
    EXAMPLE_EVENT_MOCK_DATA,
    OTHER_EXAMPLE_EVENT_MOCK_DATA,
    SCHEDULE_MOCK_DATA,
} from "../__mocks__/schedule.mocks";
import { API_BASE } from "../configuration";
import { buildScheduleData, fetchSchedule } from "./api";
import type { EventSlot, ScheduleResponse } from "./api.types";

describe("API / fetchSchedule", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("should fetch and parse a successful schedule response", async () => {
        const json = vi.fn().mockResolvedValue(SCHEDULE_MOCK_DATA);
        const fetchMock = vi.fn().mockResolvedValue({ ok: true, json });
        const signal = new AbortController().signal;

        vi.stubGlobal("fetch", fetchMock);

        await expect(fetchSchedule(signal)).resolves.toBe(SCHEDULE_MOCK_DATA);
        expect(fetchMock).toHaveBeenCalledWith(API_BASE, {
            signal,
            headers: { Accept: "application/json" },
        });
        expect(json).toHaveBeenCalledOnce();
    });

    it("should throw error for an unsuccessful response", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                status: 503,
                statusText: "Service Unavailable",
            })
        );

        await expect(fetchSchedule()).rejects.toThrow(
            "Schedule fetch failed: 503 Service Unavailable"
        );
    });
});

describe("API / buildScheduleData", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("should flatten days and sort events by start time with undated events last", () => {
        const undatedEvent: EventSlot = {
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: 900,
            start: null,
            end: null,
        };
        const laterEvent: EventSlot = {
            ...OTHER_EXAMPLE_EVENT_MOCK_DATA,
            id: 901,
            start: "2026-08-20T18:00:00+02:00",
            end: "2026-08-20T18:30:00+02:00",
        };
        const earlierEvent: EventSlot = {
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: 902,
            start: "2026-08-20T16:00:00+02:00",
            end: "2026-08-20T16:30:00+02:00",
        };
        const schedule: ScheduleResponse = {
            ...SCHEDULE_MOCK_DATA,
            days: [
                { ...SCHEDULE_MOCK_DATA.days[0], slots: [undatedEvent, laterEvent] },
                { ...SCHEDULE_MOCK_DATA.days[1], slots: [earlierEvent] },
            ],
        };

        expect(buildScheduleData(schedule).events.map((event) => event.id)).toEqual([
            902, 901, 900,
        ]);
    });

    it("should keep events without start times after dated ones in their original order", () => {
        const slots = [
            { ...EXAMPLE_EVENT_MOCK_DATA, id: 910, start: null, end: null },
            { ...EXAMPLE_EVENT_MOCK_DATA, id: 911 },
            { ...EXAMPLE_EVENT_MOCK_DATA, id: 912, start: null, end: null },
            { ...EXAMPLE_EVENT_MOCK_DATA, id: 913, start: null, end: null },
        ];

        const ids = buildScheduleData({
            ...SCHEDULE_MOCK_DATA,
            days: [{ ...SCHEDULE_MOCK_DATA.days[0], slots }],
        }).events.map((event) => event.id);

        expect(ids).toEqual([911, 910, 912, 913]);
    });

    it("should set proper day keys for events (named day by its label, or its date without one)", () => {
        const slot = (id: number) => ({ ...EXAMPLE_EVENT_MOCK_DATA, id });
        const schedule: ScheduleResponse = {
            ...SCHEDULE_MOCK_DATA,
            days: [
                { date: "2026-08-20", label: "Thursday, August 20", slots: [slot(920)] },
                { date: "day-1", label: "Day one", slots: [slot(921)] },
                { date: "unscheduled", label: "Unscheduled", slots: [slot(922)] },
                { date: "Wednesday", label: "", slots: [slot(923)] },
            ],
        };

        const events = buildScheduleData(schedule).events;

        expect(events.map((event) => [event.id, event.dayKey])).toEqual([
            [920, "2026-08-20"],
            [921, "Day one"],
            [922, "Unscheduled"],
            [923, "Wednesday"],
        ]);
    });

    it("should set event day key from its day even without start", () => {
        const schedule: ScheduleResponse = {
            ...SCHEDULE_MOCK_DATA,
            days: [
                {
                    date: "2026-08-20",
                    label: "Thursday, August 20",
                    slots: [
                        { ...EXAMPLE_EVENT_MOCK_DATA, id: 931, start: null, end: null },
                        { ...EXAMPLE_EVENT_MOCK_DATA, id: 930 },
                    ],
                },
            ],
        };

        expect(buildScheduleData(schedule).events.map((event) => [event.id, event.dayKey])).toEqual(
            [
                [930, "2026-08-20"],
                [931, "2026-08-20"],
            ]
        );
    });

    it("should keep after midnight event in previous day if it starts before configured new day start", () => {
        const afterMidnight = {
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: 935,
            start: "2026-08-21T02:00:00+02:00",
            end: "2026-08-21T03:00:00+02:00",
        };
        const schedule: ScheduleResponse = {
            ...SCHEDULE_MOCK_DATA,
            days: [{ ...SCHEDULE_MOCK_DATA.days[0], slots: [afterMidnight] }],
        };

        expect(buildScheduleData(schedule).events[0].dayKey).toBe("2026-08-20");
    });

    it("should keep each day together (days by date then named days)", () => {
        const at = (id: number, start: string | null, dayStart = start) => ({
            ...EXAMPLE_EVENT_MOCK_DATA,
            id,
            start: dayStart,
            end: null,
        });
        const schedule: ScheduleResponse = {
            ...SCHEDULE_MOCK_DATA,
            days: [
                {
                    date: "Overlap test",
                    label: "Overlap Test",
                    slots: [at(940, "2026-08-20T08:00:00+02:00")],
                },
                {
                    date: "2026-08-20",
                    label: "Thursday, August 20",
                    slots: [at(941, null), at(942, "2026-08-20T18:00:00+02:00")],
                },
                { date: "unscheduled", label: "Unscheduled", slots: [at(943, null)] },
                {
                    date: "2026-08-21",
                    label: "Friday, August 21",
                    slots: [at(944, "2026-08-21T10:00:00+02:00")],
                },
            ],
        };

        expect(buildScheduleData(schedule).events.map((event) => event.id)).toEqual([
            942, 941, 944, 940, 943,
        ]);
    });

    it("should return empty event list for schedule without days", () => {
        expect(buildScheduleData({ ...SCHEDULE_MOCK_DATA, days: [] })).toEqual({ events: [] });
    });
});
