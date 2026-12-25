import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useSearchParams } from "react-router-dom";

import type { EventSlot } from "../../api";
import { ButtonComponent } from "../../components/Button";
import { GridViewComponent } from "../../components/GridView";
import { ListViewComponent } from "../../components/ListView";
import { ModalComponent } from "../../components/Modal";
import { ModalPanel, ModalPanelDivider, ModalPanelHeader } from "../../components/ModalPanel";
import { ScheduleFiltersPanel } from "../../components/ScheduleFiltersPanel";
import {
    useFloatingControlsRow,
    usePlainFloatingActions,
    useScrollPanel,
} from "../../components/ScrollToTopCorner";
import { SettingsMenuComponent } from "../../components/SettingsMenu";
import type { GridSettingsActions, ListSettingsActions } from "../../components/SettingsMenu";
import { DEFAULT_PAGE_SIZE, INPUT_DEBOUNCE_MS, SCHEDULE_QUERY_KEYS } from "../../configuration";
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
import { MEDIA_QUERY } from "../../styles/media";
import { isScheduleReset, isScheduleScrollReset } from "../../utils/navigation.utils";
import { getGridDays } from "../../utils/scheduleEvents.utils";
import {
    EMPTY_FILTERS,
    eventMatchesFilters,
    getFilterOptions,
} from "../../utils/scheduleFilters.utils";
import { readStoredScheduleView, resolveScheduleView } from "../../utils/scheduleView.utils";
import { booleanOr, oneOf, STORAGE_KEYS, writeStoredValue } from "../../utils/storage.utils";
import {
    ErrorBanner,
    ResetViewDialogActions,
    ResetViewDialogDescription,
    ScheduleBody,
    ScheduleContent,
    SchedulePageShell,
    StatusText,
} from "./SchedulePage.styled";

const parseListDisplayMode = oneOf(Object.values(ListDisplayMode), ListDisplayMode.Full);
const parseGridOrientation = oneOf(Object.values(GridOrientation), GridOrientation.Rooms);

const NO_EVENTS: EventSlot[] = []; // stable reference so memos keyed on the events do not rerun while the schedule is loading

type ResetTarget = ScheduleView | "all";

const RESET_DIALOGS: Record<ResetTarget, { name: string; description: string }> = {
    [ScheduleView.List]: {
        name: "list view",
        description:
            "Restores default values for list - full event cards and the default pagination settings.",
    },
    [ScheduleView.Grid]: {
        name: "grid view",
        description:
            "Restores default values for grid - orientation, room visibility, column widths and event text scrolling.",
    },
    all: {
        name: "all views",
        description:
            "Restores default values for both list and grid - event cards, pagination, orientation, room visibility, column widths and event text scrolling.",
    },
};

export const SchedulePage = () => {
    const [verticalScrollbarWidth, setVerticalScrollbarWidth] = useState(0);
    const [roomsDialogOpen, setRoomsDialogOpen] = useState(false);
    const [resetTarget, setResetTarget] = useState<ResetTarget | null>(null); // awaits confirmation
    const [viewResetVersion, setViewResetVersion] = useState(0); // triggers re-render when it changes
    const [scheduleView, setScheduleView] = useState<ScheduleView>(readStoredScheduleView);

    const [filtersOpen, setFiltersOpen] = usePersistedState(
        STORAGE_KEYS.filtersOpen,
        booleanOr(true)
    );
    const [listDisplayMode, setListDisplayMode] = usePersistedState(
        STORAGE_KEYS.listDisplayMode,
        parseListDisplayMode
    );
    const [gridOrientation, setGridOrientation] = usePersistedState(
        STORAGE_KEYS.gridOrientation,
        parseGridOrientation
    );
    const defaultGridFollowScroll =
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function" ||
        !window.matchMedia(MEDIA_QUERY.touch).matches;
    const [gridFollowScroll, setGridFollowScroll] = usePersistedState(
        STORAGE_KEYS.gridFollowScroll,
        booleanOr(defaultGridFollowScroll)
    );

    const location = useLocation();
    const { data, isLoading, isError } = useSchedule();
    const [searchParams, setSearchParams] = useSearchParams();
    const scheduleContentRef = useRef<HTMLDivElement>(null);
    const registerScrollPanel = useScrollPanel();
    const floatingControlsRow = useFloatingControlsRow();
    const events = data?.events ?? NO_EVENTS;

    const filters = useMemo<ScheduleFilters>(
        () => ({
            room: searchParams.get(SCHEDULE_QUERY_KEYS.room)?.split(",").filter(Boolean) ?? [],
            date: searchParams.get(SCHEDULE_QUERY_KEYS.date) ?? "",
            tag: searchParams.get(SCHEDULE_QUERY_KEYS.tag)?.split(",").filter(Boolean) ?? [],
            speaker:
                searchParams.get(SCHEDULE_QUERY_KEYS.speaker)?.split(",").filter(Boolean) ?? [],
            track: searchParams.get(SCHEDULE_QUERY_KEYS.track)?.split(",").filter(Boolean) ?? [],
            search: searchParams.get(SCHEDULE_QUERY_KEYS.search) ?? "",
        }),
        [searchParams]
    );
    const filterOptions = useMemo(() => getFilterOptions(events), [events]);
    const debouncedSearch = useDebouncedValue(filters.search, INPUT_DEBOUNCE_MS);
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
            ? STORAGE_KEYS.gridScrollY
            : STORAGE_KEYS.listScrollY;
    const isGridView = activeScheduleView === ScheduleView.Grid;
    const hasActiveFilters = Object.entries(filters).some(
        ([filter, value]) =>
            !(isGridView && filter === "date") && // grid always has a day selected
            (Array.isArray(value) ? value.length > 0 : Boolean(value))
    );

    const appliedFilters = useMemo<ScheduleFilters>(
        () => ({
            room: filters.room,
            date: "",
            tag: filters.tag,
            speaker: filters.speaker,
            track: filters.track,
            search: searchForFiltering,
        }),
        [filters.room, filters.tag, filters.speaker, filters.track, searchForFiltering]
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
        writeStoredValue(STORAGE_KEYS.view, activeScheduleView);
    }, [activeScheduleView]);

    useEffect(() => {
        if (typeof window.matchMedia !== "function") {
            return;
        }

        const mobileQuery = window.matchMedia(MEDIA_QUERY.mobile);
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

    const handleScheduleContentRef = useCallback(
        (element: HTMLDivElement | null) => {
            scheduleContentRef.current = element;
            registerScrollPanel(element);
        },
        [registerScrollPanel]
    );

    const resetPagePosition = (params: URLSearchParams) => {
        if (activeScheduleView === ScheduleView.List) {
            params.set(SCHEDULE_QUERY_KEYS.page, "1");
        } else {
            params.delete(SCHEDULE_QUERY_KEYS.page);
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
            (Object.keys(EMPTY_FILTERS) as Array<keyof ScheduleFilters>).forEach((filter) => {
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
            nextParams.delete(SCHEDULE_QUERY_KEYS.overlap);

            if (view === ScheduleView.List) {
                nextParams.set(SCHEDULE_QUERY_KEYS.page, "1");
                nextParams.delete(SCHEDULE_QUERY_KEYS.date);
                return;
            }

            nextParams.delete(SCHEDULE_QUERY_KEYS.page);

            if (firstMatchingDay) {
                nextParams.set(SCHEDULE_QUERY_KEYS.date, firstMatchingDay);
            }
        });

        if (scheduleContentRef.current) {
            scheduleContentRef.current.scrollTop = 0;
        }
    };

    const showView = (view: ScheduleView) => {
        if (view !== activeScheduleView) {
            changeScheduleView(view);
        }
    };

    const confirmViewReset = () => {
        if (resetTarget !== ScheduleView.List) {
            setGridOrientation(GridOrientation.Rooms);
            setGridFollowScroll(defaultGridFollowScroll);
            writeStoredValue(STORAGE_KEYS.gridScrollX, 0);
            writeStoredValue(STORAGE_KEYS.gridScrollY, 0);

            if (!isGridView) {
                writeStoredValue(STORAGE_KEYS.gridHiddenRooms, []);
                writeStoredValue(STORAGE_KEYS.gridRoomWidths, {});
            }
        }

        if (resetTarget !== ScheduleView.Grid) {
            setListDisplayMode(ListDisplayMode.Full);
            writeStoredValue(STORAGE_KEYS.listScrollY, 0);

            if (isGridView) {
                writeStoredValue(STORAGE_KEYS.pageSize, DEFAULT_PAGE_SIZE);
            }
        }

        setViewResetVersion((version) => version + 1); // triggers re-render for current view
        setResetTarget(null);

        if (scheduleContentRef.current) {
            scheduleContentRef.current.scrollTop = 0;
        }
    };

    const resetAll = () => setResetTarget("all");

    const gridSettings: GridSettingsActions = {
        onSwapOrientation: () => {
            showView(ScheduleView.Grid);
            setGridOrientation((orientation) =>
                orientation === GridOrientation.Rooms
                    ? GridOrientation.Times
                    : GridOrientation.Rooms
            );
        },
        followScroll: gridFollowScroll,
        onFollowScrollChange: (followScroll) => {
            showView(ScheduleView.Grid);
            setGridFollowScroll(followScroll);
        },
        onManageRooms: () => {
            showView(ScheduleView.Grid);
            setRoomsDialogOpen(true);
        },
        onResetView: () => {
            showView(ScheduleView.Grid);
            setResetTarget(ScheduleView.Grid);
        },
    };
    const listSettings: ListSettingsActions = {
        displayMode: listDisplayMode,
        onDisplayModeChange: (mode) => {
            showView(ScheduleView.List);
            setListDisplayMode(mode);
        },
        onResetView: () => {
            showView(ScheduleView.List);
            setResetTarget(ScheduleView.List);
        },
    };
    const resetDialog = resetTarget && RESET_DIALOGS[resetTarget];

    usePlainFloatingActions(isGridView); // grid has its own controls for floating action buttons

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
                listSettings={listSettings}
                gridSettings={gridSettings}
                onResetAll={resetAll}
                onToggle={() => setFiltersOpen((isOpen) => !isOpen)}
                onFilterChange={setFilterValue}
                onClear={clearFilters}
            />
            <ScheduleContent
                ref={handleScheduleContentRef}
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
                            defaultFollowScroll={defaultGridFollowScroll}
                            resetVersion={viewResetVersion}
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
                            resetVersion={viewResetVersion}
                        />
                    )}
                </ScheduleBody>
            </ScheduleContent>
            {floatingControlsRow &&
                createPortal(
                    <SettingsMenuComponent
                        list={listSettings}
                        grid={gridSettings}
                        onResetAll={resetAll}
                        floating
                    />,
                    floatingControlsRow
                )}
            <ModalComponent
                open={resetTarget !== null}
                onClose={() => setResetTarget(null)}
                label={`Reset ${resetDialog?.name}`}
                closeLabel="Close reset view confirmation"
            >
                <ModalPanel $maxWidth={560}>
                    <ModalPanelHeader>
                        <h2>Reset {resetDialog?.name} settings?</h2>
                        <ResetViewDialogDescription>
                            {resetDialog?.description}
                        </ResetViewDialogDescription>
                    </ModalPanelHeader>
                    <ModalPanelDivider />
                    <ResetViewDialogActions>
                        <ButtonComponent variant="secondary" onClick={() => setResetTarget(null)}>
                            Cancel
                        </ButtonComponent>
                        <ButtonComponent variant="primary" onClick={confirmViewReset}>
                            Reset
                        </ButtonComponent>
                    </ResetViewDialogActions>
                </ModalPanel>
            </ModalComponent>
        </SchedulePageShell>
    );
};
