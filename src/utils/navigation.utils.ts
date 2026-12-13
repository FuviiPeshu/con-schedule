import type { Location } from "react-router-dom";

import { SCHEDULE_QUERY_KEYS } from "../configuration";
import { ScheduleView } from "../schedule.types";
import type { SelectFilterKey } from "../schedule.types";

/** Router state attached to links that leave the schedule, so the way back can restore its position */
const OPENED_FROM_SCHEDULE_STATE = { fromSchedule: true } as const;
/** Router state asking the schedule to drop its saved position and start from the top of the list */
const RESET_SCHEDULE_STATE = { resetSchedule: true } as const;
/** Router state asking the schedule to start at the top without overriding its URL-selected view */
const RESET_SCHEDULE_SCROLL_STATE = { resetScheduleScroll: true } as const;

const hasStateFlag = (state: unknown, flag: string): boolean =>
    typeof state === "object" &&
    state !== null &&
    (state as Record<string, unknown>)[flag] === true;

export const isOpenedFromSchedule = (state: unknown): boolean =>
    hasStateFlag(state, "fromSchedule");

export const isScheduleReset = (state: unknown): boolean => hasStateFlag(state, "resetSchedule");

export const isScheduleScrollReset = (state: unknown): boolean =>
    isScheduleReset(state) || hasStateFlag(state, "resetScheduleScroll");

/** Link props for an event modal ('search' carries the schedule's filters and position) */
export const getEventLinkProps = (eventId: number, search: string) => ({
    to: { pathname: `/event/${eventId}`, search },
    state: OPENED_FROM_SCHEDULE_STATE,
    "data-morph-origin": true, // make modal grow from this link/element
});

/** Preserves schedule position when navigating from it (otherwise uses the fallback query and resets) */
export const getScheduleLinkProps = (state: unknown, search: string, fallbackSearch: string) =>
    isOpenedFromSchedule(state)
        ? { to: { pathname: "/", search }, state: OPENED_FROM_SCHEDULE_STATE }
        : { to: { pathname: "/", search: fallbackSearch }, state: RESET_SCHEDULE_STATE };

/** Get schedule location for current event modal */
export const getScheduleBehindEvent = (location: Location): Location => {
    const { to, state } = getScheduleLinkProps(location.state, location.search, "?page=1");

    return { ...location, pathname: to.pathname, search: to.search, state };
};

interface ScheduleFilterLinkParams {
    view: ScheduleView;
    filter: Exclude<SelectFilterKey, typeof SCHEDULE_QUERY_KEYS.date>;
    value: string;
    dayKey: string;
}

/** Opens schedule in given view with only provided filter (and view's main one) applied */
export const getScheduleFilterLinkProps = ({
    view,
    filter,
    value,
    dayKey,
}: ScheduleFilterLinkParams) => {
    const params = new URLSearchParams({ [filter]: value });

    if (view === ScheduleView.Grid) {
        params.set(SCHEDULE_QUERY_KEYS.date, dayKey);
    } else {
        params.set(SCHEDULE_QUERY_KEYS.page, "1");
    }

    return { to: { pathname: "/", search: `?${params}` }, state: RESET_SCHEDULE_SCROLL_STATE };
};
