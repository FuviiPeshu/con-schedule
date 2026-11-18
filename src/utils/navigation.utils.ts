import { ScheduleView } from "../schedule.types";

/** Router state attached to links that leave the schedule, so the way back can restore its position */
const openedFromScheduleState = { fromSchedule: true } as const;
/** Router state asking the schedule to drop its saved position and start from the top of the list */
const resetScheduleState = { resetSchedule: true } as const;
/** Router state asking the schedule to start at the top without overriding its URL-selected view */
const resetScheduleScrollState = { resetScheduleScroll: true } as const;

const hasStateFlag = (state: unknown, flag: string): boolean =>
    typeof state === "object" &&
    state !== null &&
    (state as Record<string, unknown>)[flag] === true;

export const isOpenedFromSchedule = (state: unknown): boolean =>
    hasStateFlag(state, "fromSchedule");

export const isScheduleReset = (state: unknown): boolean => hasStateFlag(state, "resetSchedule");

export const isScheduleScrollReset = (state: unknown): boolean =>
    isScheduleReset(state) || hasStateFlag(state, "resetScheduleScroll");

/** Link props for an event detail page; `search` carries the schedule's filters and position */
export const getEventLinkProps = (eventId: number, search: string) => ({
    to: { pathname: `/event/${eventId}`, search },
    state: openedFromScheduleState,
});

/** Preserves schedule position when returning from it; otherwise uses the fallback query and resets */
export const getScheduleLinkProps = (state: unknown, search: string, fallbackSearch: string) =>
    isOpenedFromSchedule(state)
        ? { to: { pathname: "/", search }, state: openedFromScheduleState }
        : { to: { pathname: "/", search: fallbackSearch }, state: resetScheduleState };

interface ScheduleFilterLinkParams {
    view: ScheduleView;
    filter: "room" | "tag" | "speaker";
    value: string;
    dayKey: string;
}

/** Opens the schedule in the given view with only this filter applied, from the top */
export const getScheduleFilterLinkProps = ({
    view,
    filter,
    value,
    dayKey,
}: ScheduleFilterLinkParams) => {
    const params = new URLSearchParams({ [filter]: value });

    if (view === ScheduleView.Calendar) {
        params.set("date", dayKey);
    } else {
        params.set("page", "1");
    }

    return { to: { pathname: "/", search: `?${params}` }, state: resetScheduleScrollState };
};
