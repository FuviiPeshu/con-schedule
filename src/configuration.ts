import CON_CONFIG from "../config/schedule-config.json";
import type {
    FilterAppliedConfig,
    FilterUIConfig,
    PageSize,
    SelectFilterUIConfig,
} from "./schedule.types";

// JS fields for "config/schedule-config.json" values
export const CON_NAME = CON_CONFIG.name;
export const CON_ID = CON_CONFIG.identifier;
export const CON_THEME = CON_CONFIG.theme;
export const CON_START = CON_CONFIG.start ?? null;
export const CON_END = CON_CONFIG.end ?? null;
export const CON_NEW_DAY_EVENT_START_TIME = CON_CONFIG.newDayEventStartTime ?? "06:00";
export const CON_TIME_ZONE = CON_CONFIG.timeZone;
export const USE_MOCKS = CON_CONFIG.useMocks;

// For dev environment go through the vite proxy declared in `vite.config.ts` so the browser doesn't hit cross-origin request
export const API_BASE = import.meta.env.DEV ? "/schedule-api" : CON_CONFIG.apiUrl;

// App behaviour configuration
export const SYNC_INTERVAL_MS = 5 * 60 * 1000; // how often the schedule is re-fetched from the API
export const STORAGE_PREFIX = `con-schedule:${CON_ID}`; // namespace for every storage key (utils/storage.utils.ts)
export const INPUT_DEBOUNCE_MS = 128;
export const FILTER_CHIP_COLLAPSE_DELAY_MS = 500; // how long expanded applied-filter chip stays open after unfocus
export const HORIZONTAL_SCROLL_SAVE_DELAY_MS = 500; // how long for grid scroll to be saved once scrolling has paused
export const SCROLL_ACTION_THRESHOLD_PX = 500;
export const MODAL_ANIMATION_MS = 621; // how long modal takes to open or close
export const FLOATING_ACTION_PROXIMITY_RATIO = 0.5; // percentage (decimal) of cursor distance from semi-transparent corner buttons
export const FLOATING_CONTROL_OPACITY = {
    // opacity values for corner buttons dependning on the cursor distance
    resting: 0.1,
    nearby: 0.69,
} as const;
export const FULL_DAY_PAGE_SIZE = "full-day" as const;
export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100, FULL_DAY_PAGE_SIZE] as const;
export const DEFAULT_PAGE_SIZE: PageSize = 10;
export const SCHEDULE_QUERY_KEYS = {
    room: "room",
    date: "date",
    speaker: "speaker",
    track: "track",
    tag: "tag",
    search: "search",
    page: "page",
    overlap: "overlap",
} as const;
export const FILTER_INPUT_CONFIG: FilterUIConfig = {
    label: "Search",
    filterKey: SCHEDULE_QUERY_KEYS.search,
    emptyLabel: "Search events",
} as const;
export const FILTER_SELECT_CONFIGS: SelectFilterUIConfig[] = [
    { label: "Date", filterKey: SCHEDULE_QUERY_KEYS.date, emptyLabel: "All dates" },
    { label: "Room", filterKey: SCHEDULE_QUERY_KEYS.room, emptyLabel: "All rooms" },
    { label: "Speaker", filterKey: SCHEDULE_QUERY_KEYS.speaker, emptyLabel: "All speakers" },
    { label: "Track", filterKey: SCHEDULE_QUERY_KEYS.track, emptyLabel: "All tracks" },
    { label: "Tag", filterKey: SCHEDULE_QUERY_KEYS.tag, emptyLabel: "All tags" },
] as const;
export const APPLIED_FILTER_CONFIGS: FilterAppliedConfig[] = [
    { label: "QUERY", filterKey: SCHEDULE_QUERY_KEYS.search },
    { label: "DATE", filterKey: SCHEDULE_QUERY_KEYS.date },
    { label: "ROOM", filterKey: SCHEDULE_QUERY_KEYS.room },
    { label: "SPEAKER", filterKey: SCHEDULE_QUERY_KEYS.speaker },
    { label: "TRACK", filterKey: SCHEDULE_QUERY_KEYS.track },
    { label: "TAG", filterKey: SCHEDULE_QUERY_KEYS.tag },
] as const;
