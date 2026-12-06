import conConfig from "../config/schedule-config.json";
import type {
    FilterAppliedConfig,
    FilterUIConfig,
    PageSize,
    SelectFilterUIConfig,
} from "./schedule.types";

// JS fields for "config/schedule-config.json" values
export const conName = conConfig.name;
export const conId = conConfig.identifier;
export const conTheme = conConfig.theme;
export const conStart = conConfig.start ?? null;
export const conEnd = conConfig.end ?? null;
export const conNewDayEventStartTime = conConfig.newDayEventStartTime ?? "06:00";
export const conTimeZone = conConfig.timeZone;
export const useMocks = conConfig.useMocks;

// For dev environment go through the vite proxy declared in `vite.config.ts` so the browser doesn't hit cross-origin request
export const apiBase = import.meta.env.DEV ? "/schedule-api" : conConfig.apiUrl;

// App behaviour configuration
export const syncIntervalMs = 5 * 60 * 1000; // how often the schedule is re-fetched from the API
export const storagePrefix = `con-schedule:${conId}`; // namespace for every storage key (utils/storage.utils.ts)
export const inputDebounceMs = 128;
export const filterChipCollapseDelayMs = 500; // how long expanded applied-filter chip stays open after unfocus
export const horizontalScrollSaveDelayMs = 500; // how long for grid scroll to be saved once scrolling has paused
export const scrollActionThresholdPx = 500;
export const floatingActionProximityRatio = 0.5; // percentage (decimal) of cursor distance from semi-transparent corner buttons
export const floatingControlOpacity = {
    // opacity values for corner buttons dependning on the cursor distance
    resting: 0.1,
    nearby: 0.69,
} as const;
export const fullDayPageSize = "full-day" as const;
export const pageSizeOptions = [5, 10, 20, 50, 100, fullDayPageSize] as const;
export const defaultPageSize: PageSize = 10;
export const scheduleQueryKeys = {
    room: "room",
    date: "date",
    tag: "tag",
    speaker: "speaker",
    search: "search",
    page: "page",
    overlap: "overlap",
} as const;
export const filterInputConfig: FilterUIConfig = {
    label: "Search",
    filterKey: scheduleQueryKeys.search,
    emptyLabel: "Search events",
} as const;
export const filterSelectConfigs: SelectFilterUIConfig[] = [
    { label: "Date", filterKey: scheduleQueryKeys.date, emptyLabel: "All dates" },
    { label: "Room", filterKey: scheduleQueryKeys.room, emptyLabel: "All rooms" },
    { label: "Tag", filterKey: scheduleQueryKeys.tag, emptyLabel: "All tags" },
    { label: "Speaker", filterKey: scheduleQueryKeys.speaker, emptyLabel: "All speakers" },
] as const;
export const appliedFilterConfigs: FilterAppliedConfig[] = [
    { label: "QUERY", filterKey: scheduleQueryKeys.search },
    { label: "DATE", filterKey: scheduleQueryKeys.date },
    { label: "ROOM", filterKey: scheduleQueryKeys.room },
    { label: "TAG", filterKey: scheduleQueryKeys.tag },
    { label: "SPEAKER", filterKey: scheduleQueryKeys.speaker },
] as const;
