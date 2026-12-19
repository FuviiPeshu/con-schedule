import { describe, expect, it } from "vitest";

import {
    EXAMPLE_EVENT_MOCK_DATA,
    OTHER_EXAMPLE_EVENT_MOCK_DATA,
} from "../__mocks__/schedule.mocks";
import {
    eventOverlapsScheduleDay,
    getAllGridRooms,
    getCompactEventRows,
    getEventMetaItems,
    getGridDays,
    getGridEvents,
    getGridEventTimeRange,
    getGridRooms,
} from "./scheduleEvents.utils";

const opening = EXAMPLE_EVENT_MOCK_DATA;
const lounge = OTHER_EXAMPLE_EVENT_MOCK_DATA;

describe("Utils / getGridEventTimeRange", () => {
    it("should include end time and formatted duration", () => {
        expect(getGridEventTimeRange(opening)).toBe("16:50 - 17:20 (30m)");
    });
});

describe("Utils / getEventMetaItems", () => {
    it("should list metadata in groups: track, speakers, tags", () => {
        expect(getEventMetaItems(opening)).toEqual([
            { key: "track", label: "Performance", group: "track", slashColor: "#6932DD" },
            { key: "speaker-SPEAK1", label: "Conops", group: "speakers" },
            { key: "speaker-SPEAK2", label: "John Eurofurence", group: "speakers" },
            { key: "tag-22", label: "Information", group: "tags" },
        ]);
    });

    it("should only list track for event without speakers and tags", () => {
        expect(getEventMetaItems({ ...opening, speakers: [], tags: [] })).toEqual([
            { key: "track", label: "Performance", group: "track", slashColor: "#6932DD" },
        ]);
    });
});

describe("Utils / getCompactEventRows", () => {
    it("should group consecutive events that start at the same time on the same day", () => {
        const sameStart = { ...opening, id: 1, room: { id: 2, name: "Second Room" } };
        const later = { ...opening, id: 2, start: "2026-08-20T18:00:00+02:00" };

        const rows = getCompactEventRows([opening, sameStart, later]);

        expect(rows.map((row) => row.timeLabel)).toEqual(["16:50", "18:00"]);
        expect(rows[0].events).toEqual([opening, sameStart]);
        expect(rows[0].dayKey).toBe("2026-08-20");
    });

    it("should not merge events with the same clock time on different days", () => {
        const nextDay = {
            ...opening,
            id: 3,
            start: "2026-08-21T16:50:00+02:00",
            end: "2026-08-21T17:20:00+02:00",
            dayKey: "2026-08-21",
        };

        const rows = getCompactEventRows([opening, nextDay]);

        expect(rows).toHaveLength(2);
        expect(rows.map((row) => row.dayKey)).toEqual(["2026-08-20", "2026-08-21"]);
    });

    it("should only merge neighbouring events", () => {
        const interleaved = { ...opening, id: 4, start: "2026-08-20T18:00:00+02:00" };

        const rows = getCompactEventRows([opening, interleaved, { ...opening, id: 5 }]);

        expect(rows.map((row) => row.timeLabel)).toEqual(["16:50", "18:00", "16:50"]);
    });

    it("should collect events of unscheduled day into TBD rows", () => {
        const first = { ...opening, id: 6, start: null, end: null, dayKey: "Unscheduled" };
        const second = { ...first, id: 7 };

        const rows = getCompactEventRows([first, second]);

        expect(rows).toHaveLength(1);
        expect(rows[0]).toMatchObject({
            dayKey: "Unscheduled",
            timeLabel: "TBD",
        });
        expect(rows[0].events).toHaveLength(2);
    });
});

describe("Utils / getGridDays", () => {
    it("should count every event overlapping a day including ones continuing past the boundary", () => {
        const days = getGridDays([opening, lounge]);

        expect(days.map((day) => [day.value, day.eventsCount])).toEqual([
            ["2026-08-20", 1],
            ["2026-08-21", 1],
        ]);
    });

    it("should expose formatted label and its grid parts for each day", () => {
        expect(getGridDays([opening])[0]).toMatchObject({
            label: "Thursday (20th\u00A0August)",
            weekday: "Thursday",
            day: "20th",
            month: "August",
        });
    });

    it("should return empty array when no events are provided", () => {
        expect(getGridDays([])).toEqual([]);
    });

    it("should list named days after dated days by their name only", () => {
        const named = { ...opening, id: 40, dayKey: "Day one" };
        const unscheduled = { ...opening, id: 41, start: null, end: null, dayKey: "Unscheduled" };

        const days = getGridDays([named, opening, { ...named, id: 42 }, unscheduled]);

        expect(days.map((day) => [day.value, day.eventsCount])).toEqual([
            ["2026-08-20", 1],
            ["Day one", 2],
            ["Unscheduled", 1],
        ]);
        expect(days[1]).toEqual({
            value: "Day one",
            label: "Day one",
            weekday: "Day one",
            day: "",
            month: "",
            eventsCount: 2,
        });
    });

    it("should keep events of a named day with no start in that day", () => {
        const named = { ...opening, id: 43, dayKey: "Day one", start: null, end: null };

        expect(getGridDays([named]).map((day) => day.value)).toEqual(["Day one"]);
    });

    it("should count start-less event of a dated day in that day and not as a separate day", () => {
        const startless = { ...opening, id: 44, dayKey: "2026-08-20", start: null, end: null };

        expect(getGridDays([opening, startless])).toMatchObject([
            { value: "2026-08-20", label: "Thursday (20th\u00A0August)", eventsCount: 2 },
        ]);
        expect(getGridDays([startless]).map((day) => day.value)).toEqual(["2026-08-20"]);
    });

    it("should place events that end before the day start on the previous day", () => {
        const earlyMorning = {
            ...opening,
            start: "2026-08-21T02:00:00+02:00",
            end: "2026-08-21T04:00:00+02:00",
        };

        expect(getGridDays([earlyMorning]).map((day) => day.value)).toEqual(["2026-08-20"]);
        expect(getGridDays([opening, earlyMorning, lounge]).map((day) => day.value)).toEqual([
            "2026-08-20",
            "2026-08-21",
        ]);
    });

    it("should fall back to the duration when an event has no end time", () => {
        const noEnd = {
            ...opening,
            start: "2026-08-21T05:30:00+02:00",
            end: null,
            duration: 60,
        };

        expect(getGridDays([noEnd]).map((day) => day.value)).toEqual(["2026-08-20", "2026-08-21"]);
    });
});

describe("Utils / eventOverlapsScheduleDay", () => {
    it("should include events crossing the day start boundary but not ones ending exactly at it", () => {
        const crossesBoundary = {
            ...opening,
            start: "2026-08-21T05:00:00+02:00",
            end: "2026-08-21T09:00:00+02:00",
        };
        const endsAtBoundary = {
            ...opening,
            start: "2026-08-21T04:00:00+02:00",
            end: "2026-08-21T06:00:00+02:00",
        };

        expect(eventOverlapsScheduleDay(crossesBoundary, "2026-08-21")).toBe(true);
        expect(eventOverlapsScheduleDay(endsAtBoundary, "2026-08-21")).toBe(false);
    });

    it("should place start-less event only on its own day", () => {
        const unplaced = { ...opening, start: null, end: null };

        expect(eventOverlapsScheduleDay(unplaced, "2026-08-20")).toBe(true);
        expect(eventOverlapsScheduleDay(unplaced, "2026-08-21")).toBe(false);
        expect(eventOverlapsScheduleDay(unplaced, "Unscheduled")).toBe(false);
    });

    it("should place event of a named day only on that named day", () => {
        const named = { ...opening, dayKey: "Day one" };

        expect(eventOverlapsScheduleDay(named, "Day one")).toBe(true);
        expect(eventOverlapsScheduleDay(named, "2026-08-20")).toBe(false);
        expect(eventOverlapsScheduleDay(opening, "Day one")).toBe(false);
    });
});

describe("Utils / getGridRooms", () => {
    it("should return unique rooms sorted by name for the selected day only", () => {
        const rooms = getGridRooms(
            [
                lounge,
                { ...opening, id: 10, room: { id: 3, name: "Mock Room 3" } },
                opening,
                opening,
            ],
            "2026-08-20"
        );

        expect(rooms.map((room) => room.value)).toEqual(["Auditorium", "Mock Room 3"]);
    });

    it("should return rooms of named day for that day only", () => {
        const named = { ...opening, id: 10, dayKey: "Day one", start: null, end: null };

        expect(getGridRooms([opening, named, lounge], "Day one").map((room) => room.value)).toEqual(
            ["Auditorium"]
        );
    });
});

describe("Utils / getAllGridRooms", () => {
    it("should return all unique rooms of every day sorted by name", () => {
        const rooms = getAllGridRooms([
            lounge,
            { ...opening, id: 10, room: { id: 3, name: "Mock Room 3" } },
            opening,
            opening,
        ]);

        expect(rooms.map((room) => room.value)).toEqual([
            "Auditorium",
            "Fursuit Lounge",
            "Mock Room 3",
        ]);
    });

    it("should include rooms of events without a time", () => {
        const unscheduled = { ...opening, id: 11, start: null, end: null };

        expect(getAllGridRooms([unscheduled]).map((room) => room.value)).toEqual(["Auditorium"]);
    });

    it("should return empty array when no events are provided", () => {
        expect(getAllGridRooms([])).toEqual([]);
    });
});

describe("Utils / getGridEvents", () => {
    it("should skip events in rooms that are not part of the visible rooms", () => {
        const secondRoomEvent = { ...opening, id: 12, room: { id: 2, name: "Second Room" } };
        const visibleRooms = [{ value: "Second Room", label: "Second Room" }];

        const positioned = getGridEvents([opening, secondRoomEvent], "2026-08-20", visibleRooms);

        expect(positioned.map((item) => item.event.id)).toEqual([12]);
        expect(positioned[0].roomIndex).toBe(0);
    });

    it("should order events by room, then start time", () => {
        const earlierInSecondRoom = {
            ...opening,
            id: 11,
            room: { id: 2, name: "Second Room" },
            start: "2026-08-20T10:00:00+02:00",
            end: "2026-08-20T10:30:00+02:00",
        };

        const positioned = getGridEvents([earlierInSecondRoom, opening], "2026-08-20");

        expect(positioned.map((item) => item.event.id)).toEqual([opening.id, 11]);
    });

    it("should assign overlapping events to separate lanes", () => {
        const overlapping = {
            ...opening,
            id: 12,
            start: "2026-08-20T17:00:00+02:00",
            end: "2026-08-20T17:30:00+02:00",
        };

        const positioned = getGridEvents([opening, overlapping], "2026-08-20");

        expect(positioned.map(({ laneIndex, laneCount }) => ({ laneIndex, laneCount }))).toEqual([
            { laneIndex: 0, laneCount: 2 },
            { laneIndex: 1, laneCount: 2 },
        ]);
        expect(positioned[0].overlapGroupId).toBe(positioned[1].overlapGroupId);
    });

    it("should reuse a lane and start new group for back-to-back event", () => {
        const backToBack = {
            ...opening,
            id: 12,
            start: "2026-08-20T17:20:00+02:00",
            end: "2026-08-20T17:50:00+02:00",
        };

        const positioned = getGridEvents([opening, backToBack], "2026-08-20");

        expect(positioned.map(({ laneIndex, laneCount }) => ({ laneIndex, laneCount }))).toEqual([
            { laneIndex: 0, laneCount: 1 },
            { laneIndex: 0, laneCount: 1 },
        ]);
        expect(positioned[0].overlapGroupId).not.toBe(positioned[1].overlapGroupId);
    });

    it("should reuse a freed lane inside a chained overlap group", () => {
        const chained = [
            opening,
            {
                ...opening,
                id: 12,
                start: "2026-08-20T17:00:00+02:00",
                end: "2026-08-20T17:30:00+02:00",
            },
            {
                ...opening,
                id: 13,
                start: "2026-08-20T17:20:00+02:00",
                end: "2026-08-20T17:50:00+02:00",
            },
        ];

        const positioned = getGridEvents(chained, "2026-08-20");

        expect(positioned.map(({ laneIndex, laneCount }) => ({ laneIndex, laneCount }))).toEqual([
            { laneIndex: 0, laneCount: 2 },
            { laneIndex: 1, laneCount: 2 },
            { laneIndex: 0, laneCount: 2 },
        ]);
        expect(new Set(positioned.map((event) => event.overlapGroupId))).toHaveLength(1);
    });

    it("should give events without end at least half-hour slot", () => {
        const shortNoEnd = { ...opening, end: null, duration: 10 };

        const [positioned] = getGridEvents([shortNoEnd], "2026-08-20");

        expect(positioned.endMinute - positioned.startMinute).toBe(30);
    });

    it("should clip nothing and keep offsets past the day boundary for overnight events", () => {
        const [positioned] = getGridEvents([lounge], "2026-08-21");

        expect(positioned.startMinute).toBe(4 * 60);
        expect(positioned.endMinute).toBe(20 * 60);
    });

    it("should stack events of a named day without times one after another within each room", () => {
        const unscheduled = (id: number, room: string, duration: number) => ({
            ...opening,
            id,
            dayKey: "Unscheduled",
            start: null,
            end: null,
            duration,
            room: { id, name: room },
        });
        const events = [
            unscheduled(30, "Auditorium", 60),
            unscheduled(31, "Lounge", 10),
            unscheduled(32, "Auditorium", 90),
            opening,
        ];

        const positioned = getGridEvents(events, "Unscheduled");

        expect(
            positioned.map(({ event, roomIndex, startMinute, endMinute, laneCount }) => [
                event.id,
                roomIndex,
                startMinute,
                endMinute,
                laneCount,
            ])
        ).toEqual([
            [30, 0, 0, 60, 1],
            [32, 0, 60, 150, 1],
            [31, 1, 0, 30, 1],
        ]);
        expect(new Set(positioned.map((item) => item.overlapGroupId)).size).toBe(3);
    });

    it("should position named day by the times of its own events", () => {
        const named = (id: number, start: string, end: string) => ({
            ...opening,
            id,
            dayKey: "Day one",
            start,
            end,
        });
        const events = [
            named(50, "6969-09-21T08:00:00+02:00", "6969-09-21T09:00:00+02:00"),
            named(51, "6969-09-21T10:00:00+02:00", "6969-09-21T11:30:00+02:00"),
            opening,
        ];

        const positioned = getGridEvents(events, "Day one");

        // the convention day starts at 06:00
        expect(
            positioned.map(({ event, startMinute, endMinute }) => [
                event.id,
                startMinute,
                endMinute,
            ])
        ).toEqual([
            [50, 120, 180],
            [51, 240, 330],
        ]);
    });
});
