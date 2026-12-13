import { isWithinInterval } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

import { CON_NEW_DAY_EVENT_START_TIME, CON_TIME_ZONE } from "../configuration";
import { EventState, FeedState } from "../schedule.types";

/** Parses clocklike time string (HH:mm) into total minutes */
export const parseClockTime = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

type LocalDateTime = { dateKey: string; time: string; minutes: number };

const localDateTimeCache = new Map<string, LocalDateTime>(); // timezone formatting is slow and schedule helpers hit the same few hundred timestamps repeatedly

/** Parses each ISO timestamp once in the convention timezone, then reuses its local parts */
const getLocalDateTime = (dateTimeIso: string): LocalDateTime => {
    const cached = localDateTimeCache.get(dateTimeIso);
    if (cached) {
        return cached;
    }

    const [dateKey, time] = formatInTimeZone(
        new Date(dateTimeIso),
        CON_TIME_ZONE,
        "yyyy-MM-dd HH:mm"
    ).split(" ");
    const localDateTime = { dateKey, time, minutes: parseClockTime(time) };

    localDateTimeCache.set(dateTimeIso, localDateTime);

    return localDateTime;
};

/** Formats ISO timestamp as convention's local time (HH:mm) */
export const formatEventTime = (dateTimeIso: string): string => getLocalDateTime(dateTimeIso).time;

/** Shown instead of time when event has no start */
export const TIME_TBD = "TBD";

/** Formats optional start as convention's local time (HH:mm) or just TBD placeholder */
export const formatEventStart = (dateTimeIso: string | null): string =>
    dateTimeIso ? formatEventTime(dateTimeIso) : TIME_TBD;

const getDateParts = (date: Date) => {
    const [weekday, day, month] = formatInTimeZone(date, CON_TIME_ZONE, "EEEE do MMMM").split(" ");

    return { weekday, day, month };
};

/** Returns formatted date string from provided date parts with non-breaking space between day and month */
const formatDateParts = ({ weekday, day, month }: ReturnType<typeof getDateParts>): string =>
    `${weekday} (${day}\u00A0${month})`;

/** Formats ISO timestamp as its convention's local date */
export const formatEventDate = (dateTimeIso: string): string =>
    formatDateParts(getDateParts(new Date(dateTimeIso)));

/** Tooltip form of an event date (date in brackets in yyyy-MM-dd format) */
export const formatEventDateTooltip = (dateTimeIso: string): string =>
    formatInTimeZone(new Date(dateTimeIso), CON_TIME_ZONE, "EEEE (yyyy-MM-dd)");

/** Splits convention-day key (yyyy-MM-dd) into display parts */
export const getScheduleDayParts = (dayKey: string) =>
    getDateParts(fromZonedTime(`${dayKey}T12:00:00`, CON_TIME_ZONE));

/** Checks if provided string is in convention-day key format (yyyy-MM-dd) */
export const isDateDayKey = (dayKey: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(dayKey);

/** Formats convention-day key the same way as an event date */
export const formatScheduleDay = (dayKey: string): string =>
    formatDateParts(getScheduleDayParts(dayKey));

/** Tooltip form of convention-day key (date in brackets in yyyy-MM-dd format) */
export const formatScheduleDayTooltip = (dayKey: string): string =>
    `${getScheduleDayParts(dayKey).weekday} (${dayKey})`;

/** Gets total event time in minutes (from datetime string) */
export const getEventLocalMinutes = (dateTimeIso: string): number =>
    getLocalDateTime(dateTimeIso).minutes;

/** Uses UTC noon to shift date keys without timezone or DST rollover */
const localDateAsUtcNoon = (dateKey: string): Date => new Date(`${dateKey}T12:00:00Z`);

/** Formats UTC Date as local date key (yyyy-MM-dd) */
const formatUtcDateKey = (date: Date): string => date.toISOString().slice(0, 10);

/** Gets start or end time of provided date in convention's local timezone */
export const getConventionDateBoundary = (date: string, endOfDay = false): Date =>
    fromZonedTime(`${date}T${endOfDay ? "23:59:59.999" : "00:00:00"}`, CON_TIME_ZONE);

/** Returns Countdown before start, Archive after end, and Live otherwise; missing bounds are open */
export const getFeedState = (
    now: Date,
    startDate: string | null,
    endDate: string | null
): FeedState => {
    const start = startDate ? getConventionDateBoundary(startDate) : null;
    const end = endDate ? getConventionDateBoundary(endDate, true) : null;

    if (start && now < start) {
        return FeedState.Countdown;
    } else if (end && now > end) {
        return FeedState.Archive;
    }
    return FeedState.Live;
};

/** Formats remaining time as T-{days}d HH:mm:ss, clamped to zero */
export const formatCountdown = (target: Date, now: Date): string => {
    const totalSeconds = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));
    const days = Math.floor(totalSeconds / 86_400);
    const hours = Math.floor((totalSeconds % 86_400) / 3_600);
    const minutes = Math.floor((totalSeconds % 3_600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (value: number) => String(value).padStart(2, "0");

    return `T-${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

/** Gets convention-day key for provided datetime (times before newDayEventStartTime belong to the previous day) */
export const getScheduleDayKey = (
    dateTimeIso: string,
    newDayEventStartTime: string = CON_NEW_DAY_EVENT_START_TIME
): string => {
    const { dateKey: localDateKey, minutes } = getLocalDateTime(dateTimeIso);

    if (minutes >= parseClockTime(newDayEventStartTime)) {
        return localDateKey;
    }

    const previousDate = localDateAsUtcNoon(localDateKey);
    previousDate.setUTCDate(previousDate.getUTCDate() - 1);

    return formatUtcDateKey(previousDate);
};

/** Returns minutes from the configured start of given convention day */
export const getScheduleMinuteOffset = (
    dateTimeIso: string,
    scheduleDayKey: string,
    newDayEventStartTime: string = CON_NEW_DAY_EVENT_START_TIME
): number => {
    const { dateKey: localDateKey, minutes } = getLocalDateTime(dateTimeIso);
    const dayDifference =
        (localDateAsUtcNoon(localDateKey).getTime() -
            localDateAsUtcNoon(scheduleDayKey).getTime()) /
        60_000;

    return dayDifference + minutes - parseClockTime(newDayEventStartTime);
};

/** Formats minutes as hours plus remaining minutes when needed */
export const formatEventDuration = (durationMinutes: number): string => {
    if (durationMinutes < 60) {
        return `${durationMinutes}m`;
    }

    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
};

/** Returns true when now is within the complete event interval (including both endpoints) */
export const isEventLive = (
    startIso: string | null,
    endIso: string | null,
    now: Date = new Date()
): boolean => {
    if (!startIso || !endIso) {
        return false;
    }
    return isWithinInterval(now, { start: new Date(startIso), end: new Date(endIso) });
};

/** Classifies event as Upcoming, Live, Finished or Unknown based on its timestamps */
export const getEventState = (start: string | null, end: string | null): EventState => {
    if (isEventLive(start, end)) {
        return EventState.Live;
    } else if (start && new Date(start).getTime() > Date.now()) {
        return EventState.Upcoming;
    } else if (end && new Date(end).getTime() < Date.now()) {
        return EventState.Finished;
    }
    return EventState.Unknown;
};
