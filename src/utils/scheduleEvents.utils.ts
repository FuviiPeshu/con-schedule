import type { EventSlot } from "../api";
import { CON_NEW_DAY_EVENT_START_TIME } from "../configuration";
import type { CompactEventRowData, GridDay, GridRoom, PositionedEvent } from "../schedule.types";
import {
    formatEventDuration,
    formatEventStart,
    formatEventTime,
    formatScheduleDay,
    getScheduleDayKey,
    getScheduleDayParts,
    getScheduleMinuteOffset,
    isDateDayKey,
    parseClockTime,
    TIME_TBD,
} from "./dateTime.utils";

/** Uses duration and start to calculatr when end is not provided */
const getEventEndIso = (event: EventSlot): string | null => {
    if (event.end) {
        return event.end;
    } else if (!event.start) {
        return null;
    }
    return new Date(Date.parse(event.start) + event.duration * 60_000).toISOString();
};

/** Formats time range shown in grid event card */
export const getGridEventTimeRange = (event: EventSlot): string => {
    const duration = formatEventDuration(event.duration);

    if (!event.start) {
        return `${TIME_TBD} (${duration})`;
    }

    const end = getEventEndIso(event);
    const start = formatEventTime(event.start);

    return end ? `${start} - ${formatEventTime(end)} (${duration})` : `${start} (${duration})`;
};

export interface EventMetaItem {
    key: string;
    label: string;
    group: string;
    slashColor?: string;
}

/** Gets event metadata groups: track, speakers, tags */
export const getEventMetaItems = (event: EventSlot): EventMetaItem[] => [
    {
        key: "track",
        label: event.track.name,
        group: "track",
        slashColor: event.track.color,
    },
    ...event.speakers.map((speaker) => ({
        key: `speaker-${speaker.code}`,
        label: speaker.name,
        group: "speakers",
    })),
    ...event.tags.map((tag) => ({ key: `tag-${tag.id}`, label: tag.tag, group: "tags" })),
];

/** Formats union of connected array of overlapping events */
export const getGridEventGroupTimeRange = (events: PositionedEvent[]): string => {
    const starts = events.flatMap((event) => (event.event.start ? [event.event.start] : []));
    const ends = events.flatMap((event) => {
        const end = getEventEndIso(event.event);
        return end ? [end] : [];
    });

    if (starts.length === 0) {
        return TIME_TBD;
    }

    const start = starts.reduce((earliest, value) =>
        Date.parse(value) < Date.parse(earliest) ? value : earliest
    );
    const end = ends.length
        ? ends.reduce((latest, value) => (Date.parse(value) > Date.parse(latest) ? value : latest))
        : null;

    return `${formatEventTime(start)} - ${end ? formatEventTime(end) : "Open"}`;
};

/** Tests overlap with selected convention-day window (including overnight events) */
export const eventOverlapsScheduleDay = (event: EventSlot, selectedDay: string): boolean => {
    if (!event.start || !isDateDayKey(event.dayKey)) {
        return event.dayKey === selectedDay;
    } else if (!isDateDayKey(selectedDay)) {
        return false;
    }

    const end = getEventEndIso(event);
    if (!end) {
        return false;
    }

    const startMinuteOffset = getScheduleMinuteOffset(event.start, selectedDay);
    const endMinuteOffset = getScheduleMinuteOffset(end, selectedDay);

    return startMinuteOffset < 1440 && endMinuteOffset > 0;
};

/** Keeps grid blocks at least 30 minutes tall */
const getEndMinute = (event: EventSlot, startMinute: number, selectedDay: string) => {
    if (!event.end) {
        return startMinute + Math.max(event.duration, 30);
    }
    return Math.max(startMinute + 30, getScheduleMinuteOffset(event.end, selectedDay));
};

/** Converts room names into sorted grid rooms */
const toSortedGridRooms = (roomNames: Iterable<string>): GridRoom[] =>
    [...roomNames]
        .sort((first, second) => first.localeCompare(second))
        .map((roomName) => ({ value: roomName, label: roomName }));

/** Extracts unique room names from events and returns them as grid rooms */
export const getGridRooms = (events: EventSlot[], selectedDay: string): GridRoom[] =>
    toSortedGridRooms(
        new Set(
            events
                .filter((event) => eventOverlapsScheduleDay(event, selectedDay))
                .map((event) => event.room.name)
        )
    );

/** Returns every room of the schedule */
export const getAllGridRooms = (events: EventSlot[]): GridRoom[] =>
    toSortedGridRooms(new Set(events.map((event) => event.room.name)));

/** Assigns side-by-side lanes to connected overlap groups within each room */
const assignOverlapLanes = (events: PositionedEvent[]): PositionedEvent[] => {
    let activeRoomIndex: number | null = null;
    let activeGroupId = "";
    let activeGroup: PositionedEvent[] = [];
    let laneEnds: number[] = [];
    let groupIndex = 0;

    const finishGroup = () => {
        const laneCount = Math.max(1, laneEnds.length);

        activeGroup.forEach((event) => {
            event.laneCount = laneCount;
        });
        activeGroup = [];
    };

    events.forEach((event) => {
        const startsNewGroup =
            activeRoomIndex !== event.roomIndex ||
            laneEnds.every((end) => end <= event.startMinute);

        if (startsNewGroup) {
            finishGroup();
            activeRoomIndex = event.roomIndex;
            activeGroupId = `${event.roomIndex}-${groupIndex}`;
            groupIndex += 1;
            laneEnds = [];
        }

        const availableLane = laneEnds.findIndex((end) => end <= event.startMinute);
        const laneIndex = availableLane === -1 ? laneEnds.length : availableLane;

        laneEnds[laneIndex] = event.endMinute;
        event.laneIndex = laneIndex;
        event.overlapGroupId = activeGroupId;
        activeGroup.push(event);
    });

    finishGroup();
    return events;
};

/** Gets the day used to calculate event time offsets (named days use the day of their earliest timed event) */
const getTimeReferenceDay = (events: EventSlot[], selectedDay: string): string | undefined => {
    if (isDateDayKey(selectedDay)) {
        return selectedDay;
    }

    const firstStart = events.reduce<string | undefined>(
        (first, event) =>
            event.dayKey === selectedDay &&
            event.start &&
            (!first || Date.parse(event.start) < Date.parse(first))
                ? event.start
                : first,
        undefined
    );

    return firstStart ? getScheduleDayKey(firstStart) : undefined;
};

/** Positions events within the grid based on their start, end, room and overlap lanes */
export const getGridEvents = (
    events: EventSlot[],
    selectedDay: string,
    rooms = getGridRooms(events, selectedDay)
): PositionedEvent[] => {
    const roomIndexes = new Map(rooms.map((room, index) => [room.value, index]));
    const timeDay = getTimeReferenceDay(events, selectedDay);
    const unscheduledRoomEnds = new Map<number, number>();
    const positionedEvents = events
        .flatMap((event) => {
            if (!eventOverlapsScheduleDay(event, selectedDay)) {
                return [];
            }

            const roomIndex = roomIndexes.get(event.room.name);
            if (roomIndex === undefined) {
                return [];
            }

            let startMinute: number;
            let endMinute: number;

            if (event.start && timeDay) {
                startMinute = getScheduleMinuteOffset(event.start, timeDay);
                endMinute = getEndMinute(event, startMinute, timeDay);
            } else {
                // Without times the events of a room are stacked one after another
                startMinute = unscheduledRoomEnds.get(roomIndex) ?? 0;
                endMinute = startMinute + Math.max(event.duration, 30);
                unscheduledRoomEnds.set(roomIndex, endMinute);
            }

            return [
                {
                    event,
                    startMinute,
                    endMinute,
                    roomIndex,
                    laneIndex: 0,
                    laneCount: 1,
                    overlapGroupId: "",
                },
            ];
        })
        .sort(
            (first, second) =>
                first.roomIndex - second.roomIndex ||
                first.startMinute - second.startMinute ||
                first.endMinute - second.endMinute
        );

    return assignOverlapLanes(positionedEvents);
};

/** Includes '+N' suffix when offset falls after the convention-day boundary */
export const getGridTimeLabel = (offsetMinutes: number): string => {
    const totalMinutes = parseClockTime(CON_NEW_DAY_EVENT_START_TIME) + offsetMinutes;
    const dayOffset = Math.floor(totalMinutes / 1440);
    const minutes = totalMinutes % 1440;
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;

    return `${String(hours).padStart(2, "0")}:${String(remainder).padStart(2, "0")}${dayOffset > 0 ? ` +${dayOffset}` : ""}`;
};

/** Lists convention days overlapped by events with each day's event count */
export const getGridDays = (events: EventSlot[]): GridDay[] => {
    const dayKeys = new Set<string>();
    const dayNames = new Set<string>();

    events.forEach((event) => {
        if (!isDateDayKey(event.dayKey)) {
            dayNames.add(event.dayKey);
            return;
        }

        dayKeys.add(event.dayKey);

        const end = event.start && getEventEndIso(event);
        if (end) {
            dayKeys.add(getScheduleDayKey(end));
        }
    });

    const days = [...dayKeys].flatMap((value) => {
        const eventsCount = events.filter((event) => eventOverlapsScheduleDay(event, value)).length;

        return eventsCount > 0
            ? [
                  {
                      value,
                      label: formatScheduleDay(value),
                      ...getScheduleDayParts(value),
                      eventsCount,
                  },
              ]
            : [];
    });
    const namedDays = [...dayNames].map((name) => ({
        value: name,
        label: name,
        weekday: name,
        day: "",
        month: "",
        eventsCount: events.filter((event) => event.dayKey === name).length,
    }));

    return [...days, ...namedDays];
};

/** Groups consecutive events by convention day and local start time */
export const getCompactEventRows = (events: EventSlot[]): CompactEventRowData[] => {
    const rows: CompactEventRowData[] = [];

    events.forEach((event) => {
        const { dayKey } = event;
        const timeLabel = formatEventStart(event.start);
        const previousRow = rows[rows.length - 1];

        if (previousRow?.dayKey === dayKey && previousRow.timeLabel === timeLabel) {
            previousRow.events.push(event);
            return;
        }

        rows.push({ dayKey, timeLabel, events: [event] });
    });

    return rows;
};
