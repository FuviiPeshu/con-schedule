import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

import type { EventSlot } from "../../api";
import type { GridSettingsActions } from "../../components/GridSettingsMenu";
import { GridViewComponent } from "../../components/GridView";
import { ListViewComponent } from "../../components/ListView";
import { ScheduleFiltersPanel } from "../../components/ScheduleFiltersPanel";
import { inputDebounceMs, scheduleQueryKeys } from "../../configuration";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { usePersistedState } from "../../hooks/usePersistedState";
import { useSchedule } from "../../hooks/useSchedule";
import { useScheduleScroll } from "../../hooks/useScheduleScroll";
import {
    GridOrientation,
    ListDisplayMode,
    ScheduleFilters,
    ScheduleView,
} from "../../schedule.types";
import { mediaQuery } from "../../styles/media";
import { isScheduleReset, isScheduleScrollReset } from "../../utils/navigation.utils";
import { getGridDays } from "../../utils/scheduleEvents.utils";
import {
    emptyFilters,
    eventMatchesFilters,
    getFilterOptions,
} from "../../utils/scheduleFilters.utils";
import { readStoredScheduleView, resolveScheduleView } from "../../utils/scheduleView.utils";
import { booleanOr, oneOf, storageKeys, writeStoredValue } from "../../utils/storage.utils";
import {
    ErrorBanner,
    ScheduleBody,
    ScheduleContent,
    SchedulePageShell,
    StatusText,
} from "./SchedulePage.styled";

const parseListDisplayMode = oneOf(Object.values(ListDisplayMode), ListDisplayMode.Full);
const parseGridOrientation = oneOf(Object.values(GridOrientation), GridOrientation.Rooms);

const noEvents: EventSlot[] = []; // stable reference so memos keyed on the events do not rerun while the schedule is loading

export const SchedulePage = () => {
    const [verticalScrollbarWidth, setVerticalScrollbarWidth] = useState(0);
    const [roomsDialogOpen, setRoomsDialogOpen] = useState(false);
    const [scheduleView, setScheduleView] = useState<ScheduleView>(readStoredScheduleView);
    const [filtersOpen, setFiltersOpen] = usePersistedState(
        storageKeys.filtersOpen,
        booleanOr(true)
    );
    const [listDisplayMode, setListDisplayMode] = usePersistedState(
        storageKeys.listDisplayMode,
        parseListDisplayMode
    );
    const [gridOrientation, setGridOrientation] = usePersistedState(
        storageKeys.gridOrientation,
        parseGridOrientation
    );
    const [gridFollowScroll, setGridFollowScroll] = usePersistedState(
        storageKeys.gridFollowScroll,
        booleanOr(true)
    );

    const location = useLocation();
    const { data, isLoading, isError } = useSchedule();
    const [searchParams, setSearchParams] = useSearchParams();
    const scheduleContentRef = useRef<HTMLDivElement>(null);
    const events = data?.events ?? noEvents;

    const filters = useMemo<ScheduleFilters>(
        () => ({
            room: searchParams.get(scheduleQueryKeys.room)?.split(",").filter(Boolean) ?? [],
            date: searchParams.get(scheduleQueryKeys.date) ?? "",
            tag: searchParams.get(scheduleQueryKeys.tag)?.split(",").filter(Boolean) ?? [],
            speaker: searchParams.get(scheduleQueryKeys.speaker)?.split(",").filter(Boolean) ?? [],
            search: searchParams.get(scheduleQueryKeys.search) ?? "",
        }),
        [searchParams]
    );
    const filterOptions = useMemo(() => getFilterOptions(events), [events]);
    const debouncedSearch = useDebouncedValue(filters.search, inputDebounceMs);
    const searchForFiltering = filters.search ? debouncedSearch : "";
    const resetSchedule = isScheduleReset(location.state);
    const resetScheduleScroll = isScheduleScrollReset(location.state);
    const activeScheduleView = resolveScheduleView({
        searchParams,
        reset: resetSchedule,
        storedView: scheduleView,
    });
    const scrollStorageKey =
        activeScheduleView === ScheduleView.Grid
            ? storageKeys.gridScrollY
            : storageKeys.listScrollY;
    const isGridView = activeScheduleView === ScheduleView.Grid;
    const hasActiveFilters = Object.entries(filters).some(
        ([filter, value]) =>
            !(isGridView && filter === "date") && // grid always has a day selected
            (Array.isArray(value) ? value.length > 0 : Boolean(value))
    );
    const gridSettings: GridSettingsActions = {
        onSwapOrientation: () =>
            setGridOrientation((orientation) =>
                orientation === GridOrientation.Rooms
                    ? GridOrientation.Times
                    : GridOrientation.Rooms
            ),
        followScroll: gridFollowScroll,
        onFollowScrollChange: setGridFollowScroll,
        onManageRooms: () => setRoomsDialogOpen(true),
    };

    const appliedFilters = useMemo<ScheduleFilters>(
        () => ({
            room: filters.room,
            date: "",
            tag: filters.tag,
            speaker: filters.speaker,
            search: searchForFiltering,
        }),
        [filters.room, filters.tag, filters.speaker, searchForFiltering]
    );
    const filteredEvents = useMemo(
        () => events.filter((event) => eventMatchesFilters(event, appliedFilters)),
        [events, appliedFilters]
    );

    useEffect(() => {
        const scheduleContent = scheduleContentRef.current;

        if (!scheduleContent) {
            return;
        }

        const updateScrollbarWidth = () => {
            setVerticalScrollbarWidth(
                Math.max(0, scheduleContent.offsetWidth - scheduleContent.clientWidth)
            );
        };

        updateScrollbarWidth();

        if (typeof ResizeObserver === "undefined") {
            return;
        }

        const observer = new ResizeObserver(updateScrollbarWidth);
        observer.observe(scheduleContent);

        return () => observer.disconnect();
    }, [activeScheduleView, appliedFilters, events.length, filteredEvents.length]);

    useEffect(() => {
        writeStoredValue(storageKeys.view, activeScheduleView);
    }, [activeScheduleView]);

    useEffect(() => {
        if (typeof window.matchMedia !== "function") {
            return;
        }

        const mobileQuery = window.matchMedia(mediaQuery.mobile);
        const handleViewportChange = () => {
            if (mobileQuery.matches) {
                setFiltersOpen(true);
            }
        };

        handleViewportChange();
        mobileQuery.addEventListener("change", handleViewportChange);

        return () => mobileQuery.removeEventListener("change", handleViewportChange);
    }, []);

    const handleScheduleScroll = useScheduleScroll({
        contentRef: scheduleContentRef,
        storageKey: scrollStorageKey,
        reset: resetScheduleScroll,
        restoreKey: events.length,
    });

    const updateSearchParams = useCallback(
        (update: (params: URLSearchParams) => void) => {
            setSearchParams(
                (currentParams) => {
                    const nextParams = new URLSearchParams(currentParams);
                    update(nextParams);
                    return nextParams;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    const resetPagePosition = (params: URLSearchParams) => {
        if (activeScheduleView === ScheduleView.List) {
            params.set(scheduleQueryKeys.page, "1");
        } else {
            params.delete(scheduleQueryKeys.page);
        }
    };

    const setFilterValue = (
        filter: keyof ScheduleFilters,
        value: ScheduleFilters[keyof ScheduleFilters]
    ) => {
        updateSearchParams((nextParams) => {
            if (Array.isArray(value)) {
                const selectedValues = value.filter(Boolean);

                if (selectedValues.length > 0) {
                    nextParams.set(filter, selectedValues.join(","));
                } else {
                    nextParams.delete(filter);
                }
            } else if (value) {
                nextParams.set(filter, value);
            } else {
                nextParams.delete(filter);
            }

            resetPagePosition(nextParams);
        });
    };

    const clearFilters = () => {
        updateSearchParams((nextParams) => {
            (Object.keys(emptyFilters) as Array<keyof ScheduleFilters>).forEach((filter) => {
                if (!(isGridView && filter === "date")) {
                    nextParams.delete(filter);
                }
            });

            resetPagePosition(nextParams);
        });
    };

    const changeScheduleView = (view: ScheduleView) => {
        const firstMatchingDay =
            view === ScheduleView.Grid ? getGridDays(filteredEvents)[0]?.value : undefined;

        setScheduleView(view);

        updateSearchParams((nextParams) => {
            nextParams.delete(scheduleQueryKeys.overlap);

            if (view === ScheduleView.List) {
                nextParams.set(scheduleQueryKeys.page, "1");
                nextParams.delete(scheduleQueryKeys.date);
                return;
            }

            nextParams.delete(scheduleQueryKeys.page);

            if (firstMatchingDay) {
                nextParams.set(scheduleQueryKeys.date, firstMatchingDay);
            }
        });

        if (scheduleContentRef.current) {
            scheduleContentRef.current.scrollTop = 0;
        }
    };

    return isLoading ? (
        <StatusText>Loading schedule...</StatusText>
    ) : !data ? (
        <StatusText>No schedule data available.</StatusText>
    ) : (
        <SchedulePageShell $filtersOpen={filtersOpen}>
            <ScheduleFiltersPanel
                filters={filters}
                filterOptions={filterOptions}
                filtersOpen={filtersOpen}
                hasActiveFilters={hasActiveFilters}
                view={activeScheduleView}
                onViewChange={changeScheduleView}
                listDisplayMode={listDisplayMode}
                onListDisplayModeChange={setListDisplayMode}
                gridSettings={gridSettings}
                onToggle={() => setFiltersOpen((isOpen) => !isOpen)}
                onFilterChange={setFilterValue}
                onClear={clearFilters}
            />
            <ScheduleContent
                ref={scheduleContentRef}
                data-testid="schedule-content"
                onScroll={handleScheduleScroll}
                $gridMode={activeScheduleView === ScheduleView.Grid}
                $verticalScrollbarWidth={verticalScrollbarWidth}
            >
                <ScheduleBody $gridMode={activeScheduleView === ScheduleView.Grid}>
                    {isError && <ErrorBanner>Error occured, showing mock data.</ErrorBanner>}
                    {activeScheduleView === ScheduleView.Grid ? (
                        <GridViewComponent
                            events={events}
                            filteredEvents={filteredEvents}
                            scheduleContentRef={scheduleContentRef}
                            updateSearchParams={updateSearchParams}
                            orientation={gridOrientation}
                            followScroll={gridFollowScroll}
                            gridSettings={gridSettings}
                            roomsDialogOpen={roomsDialogOpen}
                            onRoomsDialogClose={() => setRoomsDialogOpen(false)}
                        />
                    ) : (
                        <ListViewComponent
                            events={events}
                            filteredEvents={filteredEvents}
                            scheduleContentRef={scheduleContentRef}
                            updateSearchParams={updateSearchParams}
                            displayMode={listDisplayMode}
                        />
                    )}
                </ScheduleBody>
            </ScheduleContent>
        </SchedulePageShell>
    );
};
