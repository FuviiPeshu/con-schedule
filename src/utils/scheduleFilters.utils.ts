import type { EventSlot } from "../api";
import type { FilterOption, FilterOptions, ScheduleFilters } from "../schedule.types";
import { formatScheduleDay, formatScheduleDayTooltip, isDateDayKey } from "./dateTime.utils";
import { normalizeText } from "./text.utils";

export const EMPTY_FILTERS: ScheduleFilters = {
    room: [],
    date: "",
    tag: [],
    speaker: [],
    track: [],
    search: "",
};

/** Removes empty values, deduplicates, and sorts locale-aware */
export const uniqueValues = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort((first, second) => first.localeCompare(second));

/** Removes empty values, deduplicates by value, and sorts by label */
export const uniqueOptions = (options: FilterOption[]) => {
    const optionsByValue = new Map<string, FilterOption>();

    options.forEach((option) => {
        if (option.value) {
            optionsByValue.set(option.value, option);
        }
    });

    return [...optionsByValue.values()].sort((first, second) =>
        first.label.localeCompare(second.label)
    );
};

const valuesToOptions = (values: string[]): FilterOption[] =>
    uniqueValues(values).map((value) => ({ value, label: value }));

/** Formats schedule day key for normal display; day names are shown as they are */
export const formatDayKey = (dayKey: string): string =>
    isDateDayKey(dayKey) ? formatScheduleDay(dayKey) : dayKey;

/** Tooltip for formatted day label, none for days without a date */
export const getDayKeyTitle = (dayKey: string): string | undefined =>
    isDateDayKey(dayKey) ? formatScheduleDayTooltip(dayKey) : undefined;

/** Gets unique filter options from provided events list */
export const getFilterOptions = (events: EventSlot[]): FilterOptions => ({
    room: valuesToOptions(events.map((event) => event.room.name)),
    date: uniqueValues(events.map((event) => event.dayKey)).map((value) => ({
        value,
        label: formatDayKey(value),
        title: getDayKeyTitle(value),
    })),
    tag: uniqueOptions(
        events.flatMap((event) => event.tags.map((tag) => ({ value: tag.tag, label: tag.tag })))
    ),
    speaker: uniqueOptions(
        events.flatMap((event) =>
            event.speakers.map((speaker) => ({ value: speaker.code, label: speaker.name }))
        )
    ),
    track: uniqueOptions(
        events.map((event) => ({
            value: String(event.track.id),
            label: event.track.name,
            color: event.track.color,
        }))
    ),
});

const searchTextCache = new WeakMap<EventSlot, string>();

/** Returns normalized text from the fields supported by schedule search */
export const getEventSearchText = (event: EventSlot) => {
    const cached = searchTextCache.get(event);

    if (cached !== undefined) {
        return cached;
    }

    const searchText = [
        event.id,
        event.code,
        event.title,
        event.raw_abstract,
        event.raw_description,
        event.room.name,
        ...event.speakers.map((speaker) => speaker.name),
        ...event.tags.map((tag) => tag.tag),
    ]
        .map((value) => String(value ?? ""))
        .join(" ")
        .toLocaleLowerCase();

    searchTextCache.set(event, searchText);

    return searchText;
};

/** Checks if event matches selected filters */
export const eventMatchesFilters = (event: EventSlot, filters: ScheduleFilters) => {
    const searchQuery = normalizeText(filters.search);

    return (
        (filters.room.length === 0 || filters.room.includes(event.room.name)) &&
        (!filters.date || event.dayKey === filters.date) &&
        (filters.tag.length === 0 || event.tags.some((tag) => filters.tag.includes(tag.tag))) &&
        (filters.speaker.length === 0 ||
            event.speakers.some((speaker) => filters.speaker.includes(speaker.code))) &&
        (filters.track.length === 0 || filters.track.includes(String(event.track.id))) &&
        (!searchQuery || getEventSearchText(event).includes(searchQuery))
    );
};
