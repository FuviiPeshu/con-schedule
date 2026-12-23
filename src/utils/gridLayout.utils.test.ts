import { describe, expect, it } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../__mocks__/schedule.mocks";
import { GridOrientation } from "../schedule.types";
import {
    findGridCluster,
    getGridClusterRects,
    getGridDisplayItems,
    getGridEventLayout,
    getGridHourMarks,
    getGridLayout,
    getGridRoomsWithPlaceholders,
    getGridTimelineLayout,
} from "./gridLayout.utils";
import { getGridEvents, getGridRooms } from "./scheduleEvents.utils";

const positionedEventOf = (startMinute: number, endMinute: number) => ({
    event: EXAMPLE_EVENT_MOCK_DATA,
    startMinute,
    endMinute,
    roomIndex: 0,
    laneIndex: 0,
    laneCount: 1,
    overlapGroupId: `0-${startMinute}`,
});

describe("Utils / Grid layout", () => {
    const events = [EXAMPLE_EVENT_MOCK_DATA];
    const rooms = getGridRooms(events, "2026-08-20");
    const [positionedEvent] = getGridEvents(events, "2026-08-20", rooms);
    const timeline = getGridTimelineLayout([positionedEvent]);

    it("should add readable leading buffer and cover the final event", () => {
        expect(timeline).toEqual({
            timelineStartMinute: 570,
            timelineEndMinute: 1530,
            timelineHalfHours: 32,
        });
    });

    it("should position room-oriented events within resized columns", () => {
        const availableWidth = 500;
        const gridRooms = getGridRoomsWithPlaceholders(rooms, availableWidth);
        const layout = getGridLayout({
            orientation: GridOrientation.Rooms,
            gridRooms,
            rooms,
            availableWidth,
            availableHeight: 400,
            roomWidthOverrides: { Auditorium: 320 },
            timelineHalfHours: timeline.timelineHalfHours,
        });

        expect(layout.roomColumnWidths).toEqual([320, 100]);
        expect(layout.roomColumnOffsets).toEqual([0, 320]);
        expect(
            getGridEventLayout(
                positionedEvent,
                GridOrientation.Rooms,
                timeline.timelineStartMinute,
                layout
            )
        ).toEqual({
            top: (80 / 60) * 100 + 2,
            height: 46,
            left: 2,
            width: 316,
        });
    });

    it("should give collapsed room no space in either orientation", () => {
        const params = {
            gridRooms: rooms,
            rooms,
            availableWidth: 500,
            availableHeight: 400,
            roomWidthOverrides: {},
            timelineHalfHours: timeline.timelineHalfHours,
            collapsedRooms: new Set(["Auditorium"]),
        };
        const columns = getGridLayout({ ...params, orientation: GridOrientation.Rooms });
        const rows = getGridLayout({ ...params, orientation: GridOrientation.Times });

        expect(columns.roomColumnWidths[0]).toBe(0);
        expect(rows.gridRowHeights[0]).toBe(0);
        expect(
            getGridEventLayout(
                positionedEvent,
                GridOrientation.Rooms,
                timeline.timelineStartMinute,
                columns
            ).width
        ).toBe(0);
        expect(
            getGridEventLayout(
                positionedEvent,
                GridOrientation.Times,
                timeline.timelineStartMinute,
                rows
            ).height
        ).toBe(0);
    });

    it("should split overlapping events across room-column lanes", () => {
        const layout = getGridLayout({
            orientation: GridOrientation.Rooms,
            gridRooms: rooms,
            rooms,
            positionedEvents: [
                positionedEvent,
                {
                    ...positionedEvent,
                    laneIndex: 1,
                    laneCount: 2,
                    overlapGroupId: "0-overlap",
                },
            ],
            availableWidth: 500,
            availableHeight: 400,
            roomWidthOverrides: { Auditorium: 320 },
            timelineHalfHours: timeline.timelineHalfHours,
        });
        const overlappingLayout = getGridEventLayout(
            {
                ...positionedEvent,
                laneIndex: 1,
                laneCount: 2,
                overlapGroupId: "0-overlap",
            },
            GridOrientation.Rooms,
            timeline.timelineStartMinute,
            layout
        );

        expect(overlappingLayout).toMatchObject({
            left: 162,
            width: 156,
        });
    });

    it("should expand time-oriented rows for readable overlap lanes", () => {
        const events = [0, 1, 2].map((laneIndex) => ({
            ...positionedEvent,
            laneIndex,
            laneCount: 3,
            overlapGroupId: "0-overlap",
        }));
        const layout = getGridLayout({
            orientation: GridOrientation.Times,
            gridRooms: rooms,
            rooms,
            positionedEvents: events,
            availableWidth: 500,
            availableHeight: 400,
            roomWidthOverrides: {},
            timelineHalfHours: timeline.timelineHalfHours,
        });
        const lastLaneLayout = getGridEventLayout(
            events[2],
            GridOrientation.Times,
            timeline.timelineStartMinute,
            layout
        );

        expect(layout.gridRowHeights[0]).toBe(168);
        expect(lastLaneLayout).toMatchObject({ top: 114, height: 52 });
    });

    it("should fit final placeholder row and position time-oriented events", () => {
        const layout = getGridLayout({
            orientation: GridOrientation.Times,
            gridRooms: getGridRoomsWithPlaceholders(rooms, 500),
            rooms,
            availableWidth: 500,
            availableHeight: 400,
            roomWidthOverrides: {},
            timelineHalfHours: timeline.timelineHalfHours,
        });

        expect(layout.gridRowHeights).toEqual([112, 112, 112, 64]);
        expect(layout.gridRowOffsets).toEqual([0, 112, 224, 336]);
        expect(
            getGridEventLayout(
                positionedEvent,
                GridOrientation.Times,
                timeline.timelineStartMinute,
                layout
            )
        ).toEqual({
            top: 2,
            height: 108,
            left: 194,
            width: 68,
        });
    });

    it("should stretch trailing placeholder column to fill the viewport exactly", () => {
        const layout = getGridLayout({
            orientation: GridOrientation.Rooms,
            gridRooms: getGridRoomsWithPlaceholders(rooms, 1000),
            rooms,
            availableWidth: 1000,
            availableHeight: 400,
            roomWidthOverrides: {},
            timelineHalfHours: timeline.timelineHalfHours,
        });

        expect(layout.roomColumnWidths).toEqual([256, 256, 256, 152]);
        expect(layout.gridWidth).toBe(1000);
    });

    it("should not let placeholder columns add scrolling when room is widened past the viewport", () => {
        const layout = getGridLayout({
            orientation: GridOrientation.Rooms,
            gridRooms: getGridRoomsWithPlaceholders(rooms, 900),
            rooms,
            availableWidth: 900,
            availableHeight: 400,
            roomWidthOverrides: { Auditorium: 560 },
            timelineHalfHours: timeline.timelineHalfHours,
        });

        expect(layout.roomColumnWidths).toEqual([560, 256, 4, 0]);
        expect(layout.gridWidth).toBe(900);

        const wider = getGridLayout({
            orientation: GridOrientation.Rooms,
            gridRooms: getGridRoomsWithPlaceholders(rooms, 500),
            rooms,
            availableWidth: 500,
            availableHeight: 400,
            roomWidthOverrides: { Auditorium: 560 },
            timelineHalfHours: timeline.timelineHalfHours,
        });

        expect(wider.gridWidth).toBe(80 + 560);
    });

    it("should keep minimum column widths and overflow horizontally on narrow viewports", () => {
        const layout = getGridLayout({
            orientation: GridOrientation.Rooms,
            gridRooms: getGridRoomsWithPlaceholders(rooms, 200),
            rooms,
            availableWidth: 200,
            availableHeight: 400,
            roomWidthOverrides: {},
            timelineHalfHours: timeline.timelineHalfHours,
        });

        expect(layout.roomColumnWidths[0]).toBe(256);
        expect(layout.gridWidth).toBeGreaterThan(200);
    });

    it("should stretch short timeline across the viewport when columns are times", () => {
        const layout = getGridLayout({
            orientation: GridOrientation.Times,
            gridRooms: [],
            rooms: [],
            availableWidth: 1000,
            availableHeight: 400,
            roomWidthOverrides: {},
            timelineHalfHours: 1,
        });

        expect(layout.timelineWidth).toBe(1000 - 176);
        expect(layout.gridBodyWidth).toBe(1000);
    });
});

describe("Utils / getGridDisplayItems", () => {
    it("should keep readable lanes and collapse dense overlap groups", () => {
        const readable = positionedEventOf(10, 40);
        const dense = [0, 1, 2, 3].map((laneIndex) => ({
            ...positionedEventOf(50, 80),
            laneIndex,
            laneCount: 4,
            overlapGroupId: "0-dense",
        }));

        const items = getGridDisplayItems([readable, ...dense]);

        expect(items).toHaveLength(2);
        expect(items[0]).toEqual({ kind: "event", value: readable });
        expect(items[1].kind).toBe("cluster");

        if (items[1].kind === "cluster") {
            expect(items[1].value.events).toHaveLength(4);
            expect(items[1].value.startMinute).toBe(50);
            expect(items[1].value.endMinute).toBe(80);
        }
    });

    it("should identify cluster by its anchor event, independent of visible rooms", () => {
        const earlierRoomEvent = {
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: 700,
            room: { id: 2, name: "A Room" },
            start: "2026-08-20T09:00:00+02:00",
            end: "2026-08-20T09:30:00+02:00",
        };
        const denseRoomEvents = Array.from({ length: 4 }, (_, index) => ({
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: 710 + index,
            room: { id: 3, name: "Z Room" },
            start: "2026-08-20T16:50:00+02:00",
            end: "2026-08-20T17:20:00+02:00",
        }));
        const allEvents = [earlierRoomEvent, ...denseRoomEvents];
        const allRooms = getGridRooms(allEvents, "2026-08-20");
        const allRoomItems = getGridDisplayItems(getGridEvents(allEvents, "2026-08-20", allRooms));
        const visibleRoomItems = getGridDisplayItems(
            getGridEvents(allEvents, "2026-08-20", [{ value: "Z Room", label: "Z Room" }])
        );
        const allRoomCluster = allRoomItems.find((item) => item.kind === "cluster");
        const visibleRoomCluster = visibleRoomItems.find((item) => item.kind === "cluster");

        expect(allRoomCluster?.kind).toBe("cluster");
        expect(visibleRoomCluster?.kind).toBe("cluster");

        if (allRoomCluster?.kind === "cluster" && visibleRoomCluster?.kind === "cluster") {
            expect(allRoomCluster.value.id).toBe(710);
            expect(visibleRoomCluster.value.id).toBe(allRoomCluster.value.id);
        }
    });
});

describe("Utils / findGridCluster", () => {
    const denseMember = (eventId: number, laneIndex: number) => ({
        ...positionedEventOf(50, 80),
        event: { ...EXAMPLE_EVENT_MOCK_DATA, id: eventId },
        laneIndex,
        laneCount: 4,
        overlapGroupId: "0-dense",
    });
    const items = getGridDisplayItems([
        positionedEventOf(10, 40),
        ...[500, 501, 502, 503].map((id, index) => denseMember(id, index)),
    ]);

    it("should find cluster through any of its events", () => {
        expect(findGridCluster(items, "500")?.events).toHaveLength(4);
        expect(findGridCluster(items, "503")?.id).toBe(500);
    });

    it("should return nothing without an anchor or for an unknown one", () => {
        expect(findGridCluster(items, null)).toBeNull();
        expect(findGridCluster(items, "999")).toBeNull();
    });

    it("should never treat lone event as a cluster", () => {
        expect(findGridCluster(items, String(EXAMPLE_EVENT_MOCK_DATA.id))).toBeNull();
    });
});

describe("Utils / getGridClusterRects", () => {
    const member = (
        eventId: number,
        laneIndex: number,
        startMinute: number,
        endMinute: number
    ) => ({
        ...positionedEventOf(startMinute, endMinute),
        event: {
            ...EXAMPLE_EVENT_MOCK_DATA,
            id: eventId,
            track: { ...EXAMPLE_EVENT_MOCK_DATA.track, color: `#00000${eventId - 800}` },
        },
        laneIndex,
        laneCount: 2,
    });
    const cluster = {
        id: 801,
        events: [member(801, 0, 100, 160), member(802, 1, 120, 140), member(803, 0, 160, 200)],
        roomIndex: 0,
        startMinute: 100,
        endMinute: 200,
    };

    it("should lay out each event as a rect in its lane when time runs downwards", () => {
        expect(getGridClusterRects(cluster, GridOrientation.Rooms)).toEqual([
            { id: 801, color: "#000001", x: 0, y: 0, width: 50, height: 60 },
            { id: 802, color: "#000002", x: 50, y: 20, width: 50, height: 20 },
            { id: 803, color: "#000003", x: 0, y: 60, width: 50, height: 40 },
        ]);
    });

    it("should turn rects sideways when time runs along the row", () => {
        expect(getGridClusterRects(cluster, GridOrientation.Times)).toEqual([
            { id: 801, color: "#000001", x: 0, y: 0, width: 60, height: 50 },
            { id: 802, color: "#000002", x: 20, y: 50, width: 20, height: 50 },
            { id: 803, color: "#000003", x: 60, y: 0, width: 40, height: 50 },
        ]);
    });

    it("should not divide by zero for cluster without any duration", () => {
        const zeroDurationCluster = { ...cluster, startMinute: 100, endMinute: 100 };

        expect(
            getGridClusterRects(zeroDurationCluster, GridOrientation.Rooms).every((bar) =>
                Number.isFinite(bar.y)
            )
        ).toBe(true);
    });
});

describe("Utils / getGridRoomsWithPlaceholders", () => {
    const room = (name: string) => ({ value: name, label: name });

    it("should only list given rooms when the viewport is not measured yet", () => {
        expect(getGridRoomsWithPlaceholders([room("Second Room")], 0).map((r) => r.value)).toEqual([
            "Second Room",
        ]);
    });

    it("should add placeholder columns to fill a partial grid width", () => {
        expect(getGridRoomsWithPlaceholders([room("Auditorium")], 600).map((r) => r.value)).toEqual(
            ["Auditorium", "__empty-room-0", "__empty-room-1"]
        );
    });
});

describe("Utils / getGridTimelineLayout", () => {
    it("should provide stub window when there are no events", () => {
        expect(getGridTimelineLayout([])).toEqual({
            timelineStartMinute: 0,
            timelineEndMinute: 30,
            timelineHalfHours: 1,
        });
    });

    it("should extend past minimum window for events ending late", () => {
        const lateEvent = { ...positionedEventOf(100, 2000), roomIndex: 0 };

        expect(getGridTimelineLayout([lateEvent])).toMatchObject({
            timelineStartMinute: 30,
            timelineEndMinute: 2040,
        });
    });

    it("should begin before the day start for events carried over from the previous day", () => {
        const earlyEvent = positionedEventOf(-45, 60);

        expect(getGridTimelineLayout([earlyEvent]).timelineStartMinute).toBe(-90);
    });
});

describe("Utils / getGridHourMarks", () => {
    it("should mark full hours only, skipping the half-hour buffer", () => {
        const marks = getGridHourMarks(570, 32);

        expect(marks).toHaveLength(16);
        expect(marks[0]).toEqual({ halfHour: 1, offsetMinutes: 600 });
        expect(marks[marks.length - 1]).toEqual({ halfHour: 31, offsetMinutes: 1500 });
        expect(marks.every((mark) => mark.offsetMinutes % 60 === 0)).toBe(true);
    });

    it("should include hours that fall before the day start", () => {
        expect(getGridHourMarks(-90, 6).map((mark) => mark.offsetMinutes)).toEqual([-60, 0, 60]);
    });
});
