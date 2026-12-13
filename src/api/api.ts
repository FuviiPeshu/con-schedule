import { API_BASE } from "../configuration";
import type { ScheduleData } from "../schedule.types";
import { getScheduleDayKey, isDateDayKey } from "../utils/dateTime.utils";
import type { ApiEventSlot, EventSlot, ScheduleDay, ScheduleResponse } from "./api.types";

export const fetchSchedule = async (signal?: AbortSignal): Promise<ScheduleResponse> => {
    const response = await fetch(API_BASE, {
        signal,
        headers: { Accept: "application/json" },
    });

    if (!response.ok) {
        throw new Error(`Schedule fetch failed: ${response.status} ${response.statusText}`);
    }

    return (await response.json()) as ScheduleResponse;
};

/** Day under which event is shown (e.g. "2026-08-20" or the plain name if it has no date like "Day one") */
const getDayKey = (day: ScheduleDay, slot: ApiEventSlot): string => {
    if (!isDateDayKey(day.date)) {
        return day.label || day.date;
    }
    return slot.start ? getScheduleDayKey(slot.start) : day.date;
};

/** Flattens all days slots into one array (days by date then named days by name, events without start times are last) */
export const buildScheduleData = (schedule: ScheduleResponse): ScheduleData => {
    const events: EventSlot[] = schedule.days
        .flatMap((day) => day.slots.map((slot) => ({ ...slot, dayKey: getDayKey(day, slot) })))
        .sort((a, b) => {
            const dayOrder =
                Number(!isDateDayKey(a.dayKey)) - Number(!isDateDayKey(b.dayKey)) ||
                a.dayKey.localeCompare(b.dayKey);

            if (dayOrder !== 0) {
                return dayOrder;
            } else if (!a.start || !b.start) {
                return Number(!a.start) - Number(!b.start); // move events with start times before those without (Number(!start) = 1 if start is missing, 0 if it exists)
            }
            return Date.parse(a.start) - Date.parse(b.start);
        });

    return { events };
};
