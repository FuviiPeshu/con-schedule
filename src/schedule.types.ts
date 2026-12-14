import type { EventSlot } from "./api";
import { PAGE_SIZE_OPTIONS } from "./configuration";

export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export type ScheduleData = {
    events: EventSlot[];
};

export interface ScheduleFilters {
    room: string[];
    date: string;
    tag: string[];
    speaker: string[];
    track: string[];
    search: string;
}

export type FilterOption = {
    value: string;
    label: string;
    title?: string;
    color?: string;
    disabled?: boolean;
};

export type FilterKey = keyof ScheduleFilters;
export type SelectFilterKey = Exclude<FilterKey, "search">;

export type FilterOptions = Record<SelectFilterKey, FilterOption[]>;

export type FilterAppliedConfig = {
    filterKey: FilterKey;
    label: string;
};

export type FilterUIConfig = FilterAppliedConfig & { emptyLabel: string };

export type SelectFilterUIConfig = FilterUIConfig & { filterKey: SelectFilterKey };

export type GridDay = {
    value: string;
    label: string;
    weekday: string;
    month: string;
    day: string;
    eventsCount: number;
};

export type GridRoom = {
    value: string;
    label: string;
    placeholder?: boolean;
};

export type PositionedEvent = {
    event: EventSlot;
    startMinute: number;
    endMinute: number;
    roomIndex: number;
    laneIndex: number;
    laneCount: number;
    overlapGroupId: string;
};

export type CompactEventRowData = {
    dayKey: string;
    timeLabel: string;
    events: EventSlot[];
};

export const ScheduleView = {
    List: "list",
    Grid: "grid",
} as const;
export type ScheduleView = (typeof ScheduleView)[keyof typeof ScheduleView];

export const ListDisplayMode = {
    Full: "full",
    Compact: "compact",
} as const;
export type ListDisplayMode = (typeof ListDisplayMode)[keyof typeof ListDisplayMode];

export const GridOrientation = {
    Rooms: "rooms",
    Times: "times",
} as const;
export type GridOrientation = (typeof GridOrientation)[keyof typeof GridOrientation];

export const FeedState = {
    Countdown: "Countdown",
    Live: "Live",
    Archive: "Archive",
} as const;
export type FeedState = (typeof FeedState)[keyof typeof FeedState];

export const EventState = {
    Upcoming: "Upcoming",
    Live: "Live",
    Finished: "Finished",
    Unknown: "Unknown",
} as const;
export type EventState = (typeof EventState)[keyof typeof EventState];
