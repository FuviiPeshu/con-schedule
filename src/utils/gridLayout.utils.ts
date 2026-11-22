import { GridOrientation } from "../schedule.types";
import type { GridRoom, PositionedEvent } from "../schedule.types";

export const gridCellHeight = 100;
export const gridHalfCellHeight = gridCellHeight / 2;
export const roomColumnMinWidth = 256;
export const timeColumnWidth = 80;
export const gridEventMargin = 2;
export const minimumTimelineMinutes = 16 * 60;
export const gridHalfHourWidth = 72;
export const gridRoomRowHeight = 112;
export const gridRoomLabelWidth = 176;

export type GridEventLayout = {
    top: number;
    height: number;
    left: number;
    width: number;
};

export type GridRoomRow = GridRoom & {
    placeholder?: boolean;
};

export type GridLayout = {
    timelineHeight: number;
    roomColumnWidths: number[];
    roomColumnOffsets: number[];
    resolvedRoomColumns: string;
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
    const availableRoomWidth = Math.max(0, availableWidth - timeColumnWidth);
    const minimumGridRoomCount = Math.max(
        rooms.length,
        Math.max(1, Math.ceil(availableRoomWidth / roomColumnMinWidth))
    );
    const hasRoomRemainder = availableWidth > timeColumnWidth + rooms.length * roomColumnMinWidth;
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

/** Adds a half-hour leading buffer and keeps the timeline at least 16 hours long */
export const getGridTimelineLayout = (events: PositionedEvent[]): GridTimelineLayout => {
    const minEventStart = events.length ? Math.min(...events.map((event) => event.startMinute)) : 0;
    const maxEventEnd = events.length ? Math.max(...events.map((event) => event.endMinute)) : 1440;
    const timelineStartMinute = Math.floor(minEventStart / 60) * 60 - 30;
    const timelineEndMinute = Math.max(
        Math.ceil(maxEventEnd / 60) * 60,
        timelineStartMinute + minimumTimelineMinutes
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

/** Marks full hours only; half-hour edge buffers intentionally have no mark */
export const getGridHourMarks = (
    timelineStartMinute: number,
    timelineHalfHours: number
): GridHourMark[] =>
    Array.from({ length: timelineHalfHours + 1 }, (_, halfHour) => ({
        halfHour,
        offsetMinutes: timelineStartMinute + halfHour * 30,
    })).filter(({ offsetMinutes }) => offsetMinutes % 60 === 0);

interface GridLayoutParams {
    orientation: GridOrientation;
    gridRooms: GridRoom[];
    rooms: GridRoom[];
    availableWidth: number;
    availableHeight: number;
    roomWidthOverrides: Record<string, number>;
    timelineHalfHours: number;
}

/** Computes layout for the grid grid, including room column widths and offsets */
export const getGridLayout = ({
    orientation,
    gridRooms,
    rooms,
    availableWidth,
    availableHeight,
    roomWidthOverrides,
    timelineHalfHours,
}: GridLayoutParams): GridLayout => {
    const timelineHeight = Math.max(timelineHalfHours * gridHalfCellHeight, availableHeight);
    const baseRoomWidths = gridRooms.map(
        (room) => roomWidthOverrides[room.value] ?? roomColumnMinWidth
    );
    const realRoomsWidth = baseRoomWidths.reduce(
        (total, width, roomIndex) => (gridRooms[roomIndex].placeholder ? total : total + width),
        0
    );
    let placeholderSpace = Math.max(0, availableWidth - timeColumnWidth - realRoomsWidth);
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

    const gridWidth = timeColumnWidth + totalRoomWidth;
    const timelineWidth = timelineHalfHours * gridHalfHourWidth;
    const alternateGridWidth = gridRoomLabelWidth + timelineWidth;
    const minimumRoomRowCount = Math.max(
        rooms.length,
        Math.ceil(availableHeight / gridRoomRowHeight)
    );
    const gridRows: GridRoomRow[] = [
        ...rooms,
        ...Array.from({ length: minimumRoomRowCount - rooms.length }, (_, index) => ({
            value: `__empty-room-row-${index}`,
            label: "",
            placeholder: true,
        })),
    ];
    const gridBodyHeight =
        orientation === GridOrientation.Rooms
            ? timelineHeight
            : Math.max(availableHeight, rooms.length * gridRoomRowHeight);
    const gridRowHeights = gridRows.map((_, rowIndex) =>
        orientation === GridOrientation.Times &&
        rowIndex === gridRows.length - 1 &&
        gridRows.length > rooms.length
            ? Math.max(0, gridBodyHeight - rowIndex * gridRoomRowHeight)
            : gridRoomRowHeight
    );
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
        resolvedRoomColumns: `${timeColumnWidth}px ${roomColumnWidths.map((width) => `${width}px`).join(" ")}`,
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
            orientation === GridOrientation.Rooms ? timeColumnWidth : gridRoomLabelWidth,
        gridLaneWidth:
            orientation === GridOrientation.Rooms ? gridWidth - timeColumnWidth : timelineWidth,
    };
};

/** Computes layout for an individual grid event within the grid */
export const getGridEventLayout = (
    event: PositionedEvent,
    orientation: GridOrientation,
    timelineStartMinute: number,
    layout: GridLayout
): GridEventLayout =>
    orientation === GridOrientation.Rooms
        ? {
              top:
                  ((event.startMinute - timelineStartMinute) / 60) * gridCellHeight +
                  gridEventMargin,
              height:
                  ((event.endMinute - event.startMinute) / 60) * gridCellHeight - gridEventMargin,
              left: layout.roomColumnOffsets[event.roomIndex] + gridEventMargin,
              width: layout.roomColumnWidths[event.roomIndex] - gridEventMargin,
          }
        : {
              top: layout.gridRowOffsets[event.roomIndex] + gridEventMargin,
              height: layout.gridRowHeights[event.roomIndex] - gridEventMargin * 2,
              left:
                  ((event.startMinute - timelineStartMinute) / 30) * gridHalfHourWidth +
                  gridEventMargin,
              width:
                  ((event.endMinute - event.startMinute) / 30) * gridHalfHourWidth -
                  gridEventMargin * 2,
          };
