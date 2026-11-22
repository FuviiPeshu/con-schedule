import { useEffect, useMemo } from "react";

import type { EventSlot } from "../api";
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
    const gridDays = useMemo(() => getGridDays(events), [events]);
    const matchingGridDays = useMemo(() => getGridDays(filteredEvents), [filteredEvents]);
    const disabledGridDays = useMemo(() => {
        const matchingDays = new Set(matchingGridDays.map((day) => day.value));

        return new Set(
            gridDays.filter((day) => !matchingDays.has(day.value)).map((day) => day.value)
        );
    }, [gridDays, matchingGridDays]);

    // A shared day stays selected even when filters leave it empty; only unknown days fall back
    const activeDay = gridDays.some((day) => day.value === selectedDay)
        ? selectedDay
        : (matchingGridDays[0]?.value ?? gridDays[0]?.value ?? "");

    useEffect(() => {
        if (!activeDay || activeDay === selectedDay) {
            return;
        }

        updateSearchParams((nextParams) => {
            nextParams.delete("page");
            nextParams.set("date", activeDay);
        });
    }, [activeDay, selectedDay, updateSearchParams]);

    const setSelectedDay = (day: string) => {
        updateSearchParams((nextParams) => {
            nextParams.set("date", day);
            nextParams.delete("page");
        });
    };

    return { gridDays, disabledGridDays, activeDay, setSelectedDay };
};
