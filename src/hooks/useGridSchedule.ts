import { useEffect, useMemo } from "react";

import type { EventSlot } from "../api";
import { SCHEDULE_QUERY_KEYS } from "../configuration";
import { getGridDays } from "../utils/scheduleEvents.utils";

interface UseGridScheduleParams {
    events: EventSlot[];
    /** Events matching the active result filters (room, tag, speaker, search) */
    filteredEvents: EventSlot[];
    /** Day from the `date` query parameter, empty when absent */
    selectedDay: string;
    updateSearchParams: (update: (params: URLSearchParams) => void) => void;
}

export const useGridSchedule = ({
    events,
    filteredEvents,
    selectedDay,
    updateSearchParams,
}: UseGridScheduleParams) => {
    const allGridDays = useMemo(() => getGridDays(events), [events]);
    const matchingGridDays = useMemo(() => getGridDays(filteredEvents), [filteredEvents]);
    const gridDays = useMemo(() => {
        const matchingCountsByDay = new Map<string, number>();
        matchingGridDays.forEach(({ value, eventsCount }) => {
            matchingCountsByDay.set(value, eventsCount);
        });

        return allGridDays.map((day) => ({
            ...day,
            eventsCount: matchingCountsByDay.get(day.value) ?? 0,
        }));
    }, [allGridDays, matchingGridDays]);
    const disabledGridDays = useMemo(() => {
        const matchingDays = new Set(matchingGridDays.map((day) => day.value));

        return new Set(
            allGridDays.filter((day) => !matchingDays.has(day.value)).map((day) => day.value)
        );
    }, [allGridDays, matchingGridDays]);

    // Shared day stays selected even when filters leave it empty (only unknown days fall back)
    const activeDay = allGridDays.some((day) => day.value === selectedDay)
        ? selectedDay
        : (matchingGridDays[0]?.value ?? gridDays[0]?.value ?? "");

    useEffect(() => {
        if (!activeDay || activeDay === selectedDay) {
            return;
        }

        updateSearchParams((nextParams) => {
            nextParams.delete(SCHEDULE_QUERY_KEYS.page);
            nextParams.delete(SCHEDULE_QUERY_KEYS.overlap);
            nextParams.set(SCHEDULE_QUERY_KEYS.date, activeDay);
        });
    }, [activeDay, selectedDay, updateSearchParams]);

    const setSelectedDay = (day: string) => {
        updateSearchParams((nextParams) => {
            nextParams.delete(SCHEDULE_QUERY_KEYS.overlap);
            nextParams.set(SCHEDULE_QUERY_KEYS.date, day);
            nextParams.delete(SCHEDULE_QUERY_KEYS.page);
        });
    };

    return { gridDays, disabledGridDays, activeDay, setSelectedDay };
};
