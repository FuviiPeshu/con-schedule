import { GridOrientation } from "../schedule.types";
import type { GridRoom, PositionedEvent } from "../schedule.types";

export const GRID_CELL_HEIGHT = 100;
export const GRID_HALF_CELL_HEIGHT = GRID_CELL_HEIGHT / 2;
export const ROOM_COLUMN_MIN_WIDTH = 256;
export const TIME_COLUMN_WIDTH = 80;
export const GRID_EVENT_MARGIN = 2;
export const MINIMUM_TIMELINE_MINUTES = 16 * 60;
export const GRID_HALF_HOUR_WIDTH = 72;
export const GRID_ROOM_ROW_HEIGHT = 112;
export const GRID_ROOM_LABEL_WIDTH = 176;
export const GRID_MAXIMUM_VISIBLE_OVERLAP_LANES = 3;
export const GRID_MINIMUM_EVENT_LANE_HEIGHT = GRID_ROOM_ROW_HEIGHT / 2;
export const GRID_STICKY_MARGIN = 2;

export type GridEventLayout = {
    top: number;
    height: number;
    left: number;
    width: number;
};

export type GridItemGhost = {
    layout: GridEventLayout;
    orientation: GridOrientation;
};

export type GridEventCluster = {
    id: number;
    events: PositionedEvent[];
    roomIndex: number;
    startMinute: number;
    endMinute: number;
};

export type GridDisplayItem =
    { kind: "event"; value: PositionedEvent } | { kind: "cluster"; value: GridEventCluster };

export type GridRoomRow = GridRoom & {
    placeholder?: boolean;
};

export type GridLayout = {
    timelineHeight: number;
    roomColumnWidths: number[];
    roomColumnOffsets: number[];
    gridWidth: number;
    timelineWidth: number;
    alternateGridWidth: number;
    horizontalGridWidth: number;
    gridRows: GridRoomRow[];
    gridRowHeights: number[];
    gridRowOffsets: number[];
    gridBodyWidth: number;
    gridBodyHeight: number;
    gridLaneOffsetWidth: number;
    gridLaneWidth: number;
};

export type GridTimelineLayout = {
    timelineStartMinute: number;
    timelineEndMinute: number;
    timelineHalfHours: number;
};

/** Adds placeholder columns when needed to fill the grid viewport */
export const getGridRoomsWithPlaceholders = (
    rooms: GridRoom[],
    availableWidth: number
): GridRoom[] => {
    const availableRoomWidth = Math.max(0, availableWidth - TIME_COLUMN_WIDTH);
    const minimumGridRoomCount = Math.max(
        rooms.length,
        Math.max(1, Math.ceil(availableRoomWidth / ROOM_COLUMN_MIN_WIDTH))
    );
    const hasRoomRemainder =
        availableWidth > TIME_COLUMN_WIDTH + rooms.length * ROOM_COLUMN_MIN_WIDTH;
    const placeholderCount =
        minimumGridRoomCount -
        rooms.length +
        (minimumGridRoomCount === rooms.length && hasRoomRemainder ? 1 : 0);

    return [
        ...rooms,
        ...Array.from({ length: placeholderCount }, (_, index) => ({
            value: `__empty-room-${index}`,
            label: "",
            placeholder: true,
        })),
    ];
};

/** Adds half-hour leading buffer and keeps the timeline at least 16 hours long */
export const getGridTimelineLayout = (events: PositionedEvent[]): GridTimelineLayout => {
    if (events.length === 0) {
        return { timelineStartMinute: 0, timelineEndMinute: 30, timelineHalfHours: 1 };
    }

    const minEventStart = Math.min(...events.map((event) => event.startMinute));
    const maxEventEnd = Math.max(...events.map((event) => event.endMinute));
    const timelineStartMinute = Math.floor(minEventStart / 60) * 60 - 30;
    const timelineEndMinute = Math.max(
        Math.ceil(maxEventEnd / 60) * 60,
        timelineStartMinute + MINIMUM_TIMELINE_MINUTES
    );

    return {
        timelineStartMinute,
        timelineEndMinute,
        timelineHalfHours: Math.max(1, Math.ceil((timelineEndMinute - timelineStartMinute) / 30)),
    };
};

export type GridHourMark = {
    /** Position on the half-hour grid, counted from the timeline start */
    halfHour: number;
    /** Minutes from the convention-day start, used for the label */
    offsetMinutes: number;
};

/** Provides time values and positions for full-hour labels and lines on the grid view */
export const getGridHourMarks = (
    timelineStartMinute: number,
    timelineHalfHours: number
): GridHourMark[] =>
    Array.from({ length: timelineHalfHours + 1 }, (_, halfHour) => ({
        halfHour,
        offsetMinutes: timelineStartMinute + halfHour * 30,
    })).filter(({ offsetMinutes }) => offsetMinutes % 60 === 0);

/** Collapses dense overlap groups into clusters (selecting cluster opens modal with its events) */
export const getGridDisplayItems = (events: PositionedEvent[]): GridDisplayItem[] => {
    const groupedEvents = new Map<string, PositionedEvent[]>();

    events.forEach((event) => {
        const group = groupedEvents.get(event.overlapGroupId) ?? [];
        group.push(event);
        groupedEvents.set(event.overlapGroupId, group);
    });

    const emittedGroups = new Set<string>();

    return events.flatMap((event): GridDisplayItem[] => {
        if (event.laneCount <= GRID_MAXIMUM_VISIBLE_OVERLAP_LANES) {
            return [{ kind: "event", value: event }];
        } else if (emittedGroups.has(event.overlapGroupId)) {
            return [];
        }

        emittedGroups.add(event.overlapGroupId);
        const group = groupedEvents.get(event.overlapGroupId) ?? [event];

        return [
            {
                kind: "cluster",
                value: {
                    id: group[0].event.id,
                    events: group,
                    roomIndex: event.roomIndex,
                    startMinute: Math.min(...group.map((item) => item.startMinute)),
                    endMinute: Math.max(...group.map((item) => item.endMinute)),
                },
            },
        ];
    });
};

/** Finds cluster containing provided event id */
export const findGridCluster = (
    items: GridDisplayItem[],
    eventId: string | null
): GridEventCluster | null => {
    if (!eventId) {
        return null;
    }

    for (const item of items) {
        if (
            item.kind === "cluster" &&
            item.value.events.some(({ event }) => String(event.id) === eventId)
        ) {
            return item.value;
        }
    }

    return null;
};

/** Get visual event rects for cluster (each event position and size inside it) */
export const getGridClusterRects = (
    { events, startMinute, endMinute }: GridEventCluster,
    orientation: GridOrientation
) => {
    const span = Math.max(1, endMinute - startMinute);
    const timeAxisIsVertical = orientation === GridOrientation.Rooms;

    return events.map((positioned) => {
        const across = (positioned.laneIndex / positioned.laneCount) * 100;
        const acrossSize = 100 / positioned.laneCount;
        const along = ((positioned.startMinute - startMinute) / span) * 100;
        const alongSize = ((positioned.endMinute - positioned.startMinute) / span) * 100;

        return {
            id: positioned.event.id,
            color: positioned.event.track.color,
            x: timeAxisIsVertical ? across : along,
            y: timeAxisIsVertical ? along : across,
            width: timeAxisIsVertical ? acrossSize : alongSize,
            height: timeAxisIsVertical ? alongSize : acrossSize,
        };
    });
};

interface GridLayoutParams {
    orientation: GridOrientation;
    gridRooms: GridRoom[];
    rooms: GridRoom[];
    positionedEvents?: PositionedEvent[];
    availableWidth: number;
    availableHeight: number;
    roomWidthOverrides: Record<string, number>;
    timelineHalfHours: number;
    collapsedRooms?: ReadonlySet<string>;
}

/** Computes layout for the grid including room column widths and offsets */
export const getGridLayout = ({
    orientation,
    gridRooms,
    rooms,
    positionedEvents = [],
    availableWidth,
    availableHeight,
    roomWidthOverrides,
    timelineHalfHours,
    collapsedRooms = new Set(),
}: GridLayoutParams): GridLayout => {
    const timelineHeight = Math.max(timelineHalfHours * GRID_HALF_CELL_HEIGHT, availableHeight);
    const baseRoomWidths = gridRooms.map((room) =>
        collapsedRooms.has(room.value)
            ? 0
            : (roomWidthOverrides[room.value] ?? ROOM_COLUMN_MIN_WIDTH)
    );
    const realRoomsWidth = baseRoomWidths.reduce(
        (total, width, roomIndex) => (gridRooms[roomIndex].placeholder ? total : total + width),
        0
    );
    let placeholderSpace = Math.max(0, availableWidth - TIME_COLUMN_WIDTH - realRoomsWidth);
    const roomColumnWidths = gridRooms.map((room, roomIndex) => {
        if (!room.placeholder || availableWidth <= 0) {
            return baseRoomWidths[roomIndex];
        }

        const isLast = roomIndex === gridRooms.length - 1;
        const width = isLast
            ? placeholderSpace
            : Math.min(baseRoomWidths[roomIndex], placeholderSpace);

        placeholderSpace -= width;

        return width;
    });
    const roomColumnOffsets: number[] = [];
    let totalRoomWidth = 0;

    roomColumnWidths.forEach((width) => {
        roomColumnOffsets.push(totalRoomWidth);
        totalRoomWidth += width;
    });

    const gridWidth = TIME_COLUMN_WIDTH + totalRoomWidth;
    const timelineWidth = Math.max(
        timelineHalfHours * GRID_HALF_HOUR_WIDTH,
        availableWidth - GRID_ROOM_LABEL_WIDTH
    );
    const alternateGridWidth = GRID_ROOM_LABEL_WIDTH + timelineWidth;
    const openRoomCount = rooms.filter((room) => !collapsedRooms.has(room.value)).length;
    const placeholderRowCount =
        Math.max(openRoomCount, Math.ceil(availableHeight / GRID_ROOM_ROW_HEIGHT)) - openRoomCount;
    const gridRows: GridRoomRow[] = [
        ...rooms,
        ...Array.from({ length: placeholderRowCount }, (_, index) => ({
            value: `__empty-room-row-${index}`,
            label: "",
            placeholder: true,
        })),
    ];
    const roomLaneCounts = rooms.map((_, roomIndex) =>
        positionedEvents.reduce(
            (maximum, event) =>
                event.roomIndex === roomIndex &&
                event.laneCount <= GRID_MAXIMUM_VISIBLE_OVERLAP_LANES
                    ? Math.max(maximum, event.laneCount)
                    : maximum,
            1
        )
    );
    const minimumGridRowHeights = gridRows.map((row, rowIndex) => {
        if (collapsedRooms.has(row.value)) {
            return 0;
        }

        return rowIndex < rooms.length
            ? Math.max(
                  GRID_ROOM_ROW_HEIGHT,
                  roomLaneCounts[rowIndex] * GRID_MINIMUM_EVENT_LANE_HEIGHT
              )
            : GRID_ROOM_ROW_HEIGHT;
    });
    const minimumGridBodyHeight = minimumGridRowHeights
        .slice(0, rooms.length)
        .reduce((total, height) => total + height, 0);
    const gridBodyHeight =
        orientation === GridOrientation.Rooms
            ? timelineHeight
            : Math.max(availableHeight, minimumGridBodyHeight);
    const gridRowHeights = gridRows.map((_, rowIndex) => {
        const isFinalPlaceholder =
            orientation === GridOrientation.Times &&
            rowIndex === gridRows.length - 1 &&
            gridRows.length > rooms.length;

        if (!isFinalPlaceholder) {
            return minimumGridRowHeights[rowIndex];
        }

        const precedingHeight = minimumGridRowHeights
            .slice(0, rowIndex)
            .reduce((total, height) => total + height, 0);
        return Math.max(0, gridBodyHeight - precedingHeight);
    });
    const gridRowOffsets: number[] = [];
    let totalRowHeight = 0;

    gridRowHeights.forEach((height) => {
        gridRowOffsets.push(totalRowHeight);
        totalRowHeight += height;
    });

    return {
        timelineHeight,
        roomColumnWidths,
        roomColumnOffsets,
        gridWidth,
        timelineWidth,
        alternateGridWidth,
        horizontalGridWidth: orientation === GridOrientation.Rooms ? gridWidth : alternateGridWidth,
        gridRows,
        gridRowHeights,
        gridRowOffsets,
        gridBodyWidth: orientation === GridOrientation.Rooms ? gridWidth : alternateGridWidth,
        gridBodyHeight,
        gridLaneOffsetWidth:
            orientation === GridOrientation.Rooms ? TIME_COLUMN_WIDTH : GRID_ROOM_LABEL_WIDTH,
        gridLaneWidth:
            orientation === GridOrientation.Rooms ? gridWidth - TIME_COLUMN_WIDTH : timelineWidth,
    };
};

/** Computes layout for individual grid event within its overlap lane */
export const getGridEventLayout = (
    event: PositionedEvent,
    orientation: GridOrientation,
    timelineStartMinute: number,
    layout: GridLayout
): GridEventLayout => {
    const laneCount = Math.max(1, event.laneCount);
    const laneHeight = layout.gridRowHeights[event.roomIndex] / laneCount;

    if (orientation === GridOrientation.Rooms) {
        const laneWidth = layout.roomColumnWidths[event.roomIndex] / laneCount;
        return {
            top:
                ((event.startMinute - timelineStartMinute) / 60) * GRID_CELL_HEIGHT +
                GRID_EVENT_MARGIN,
            height:
                ((event.endMinute - event.startMinute) / 60) * GRID_CELL_HEIGHT -
                GRID_EVENT_MARGIN * 2,
            left:
                layout.roomColumnOffsets[event.roomIndex] +
                event.laneIndex * laneWidth +
                GRID_EVENT_MARGIN,
            width: Math.max(0, laneWidth - GRID_EVENT_MARGIN * 2),
        };
    }
    return {
        top:
            layout.gridRowOffsets[event.roomIndex] +
            event.laneIndex * laneHeight +
            GRID_EVENT_MARGIN,
        height: Math.max(0, laneHeight - GRID_EVENT_MARGIN * 2),
        left:
            ((event.startMinute - timelineStartMinute) / 30) * GRID_HALF_HOUR_WIDTH +
            GRID_EVENT_MARGIN,
        width:
            ((event.endMinute - event.startMinute) / 30) * GRID_HALF_HOUR_WIDTH -
            GRID_EVENT_MARGIN * 2,
    };
};
