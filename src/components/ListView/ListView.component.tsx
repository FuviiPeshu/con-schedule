import { Fragment, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";

import type { EventSlot } from "../../api";
import { FULL_DAY_PAGE_SIZE, SCHEDULE_QUERY_KEYS } from "../../configuration";
import { usePaginatedSchedule } from "../../hooks/usePaginatedSchedule";
import { ListDisplayMode } from "../../schedule.types";
import type { CompactEventRowData, PageSize } from "../../schedule.types";
import { getCompactEventRows } from "../../utils/scheduleEvents.utils";
import { formatDayKey, getDayKeyTitle } from "../../utils/scheduleFilters.utils";
import { CompactEventComponent } from "../CompactEvent";
import { EventCardComponent } from "../EventCard";
import { PaginationComponent } from "../Pagination";
import {
    CompactEventItems,
    CompactEventRow,
    CompactEventRows,
    CompactEventTime,
    DayLabel,
    DayMarker,
    DayRule,
    EventList,
    ListStatus,
    ListViewPanel,
} from "./ListView.styled";

interface ListViewProps {
    events: EventSlot[];
    filteredEvents: EventSlot[];
    scheduleContentRef: React.RefObject<HTMLDivElement | null>;
    updateSearchParams: (update: (params: URLSearchParams) => void) => void;
    displayMode: ListDisplayMode;
    resetVersion: number;
}

type PaginationItem = EventSlot | CompactEventRowData;

const getPaginationGroupKey = (item: PaginationItem): string => item.dayKey;

export const ListViewComponent = ({
    events,
    filteredEvents,
    scheduleContentRef,
    updateSearchParams,
    displayMode,
    resetVersion,
}: ListViewProps) => {
    const [searchParams] = useSearchParams();
    const appliedResetRef = useRef(resetVersion);
    const fullDayFromDate = searchParams.has(SCHEDULE_QUERY_KEYS.date);

    const compactRows = useMemo(() => getCompactEventRows(filteredEvents), [filteredEvents]);
    const eventsPerDay = useMemo(() => {
        const counts = new Map<string, number>();

        events.forEach(({ dayKey }) => {
            counts.set(dayKey, (counts.get(dayKey) ?? 0) + 1);
        });

        return counts;
    }, [events]);
    const paginationItems: PaginationItem[] =
        displayMode === ListDisplayMode.Compact ? compactRows : filteredEvents;
    const paginationGroupKeys = useMemo(
        () => [...new Set(paginationItems.map(getPaginationGroupKey))],
        [paginationItems]
    );

    const updateFullDayPageParams = (
        params: URLSearchParams,
        page: number,
        pageSizeForParams: PageSize
    ) => {
        if (pageSizeForParams !== FULL_DAY_PAGE_SIZE) {
            return;
        }

        const dayKey = paginationGroupKeys[page - 1];

        if (dayKey) {
            params.set(SCHEDULE_QUERY_KEYS.date, dayKey);
        }
    };

    const {
        pageSize,
        pageSizeOptions,
        totalItems,
        totalPages,
        currentPage,
        itemsOnPage,
        pageStart,
        pageEnd,
        goToPage,
        setSelectedPageSize,
        resetPagination,
    } = usePaginatedSchedule<PaginationItem>({
        items: paginationItems,
        getGroupKey: getPaginationGroupKey,
        updatePageParams: updateFullDayPageParams,
        pageSizeOverride: fullDayFromDate ? FULL_DAY_PAGE_SIZE : undefined,
        selectedGroupKey: fullDayFromDate
            ? (searchParams.get(SCHEDULE_QUERY_KEYS.date) ?? undefined)
            : undefined,
        searchParams,
        updateSearchParams,
        scheduleContentRef,
    });

    useEffect(() => {
        if (resetVersion === appliedResetRef.current) {
            return;
        }

        appliedResetRef.current = resetVersion;
        resetPagination();
    }, [resetVersion]);

    const eventsOnPage = useMemo(
        () =>
            displayMode === ListDisplayMode.Full
                ? itemsOnPage.filter((item): item is EventSlot => "id" in item)
                : [],
        [displayMode, itemsOnPage]
    );
    const compactRowsOnPage = useMemo(
        () =>
            displayMode === ListDisplayMode.Compact
                ? itemsOnPage.filter((item): item is CompactEventRowData => "timeLabel" in item)
                : [],
        [displayMode, itemsOnPage]
    );
    const paginationItemLabel: string | undefined =
        displayMode === ListDisplayMode.Compact && pageSize !== FULL_DAY_PAGE_SIZE
            ? "rows"
            : undefined;
    const fullDayPageKey =
        pageSize === FULL_DAY_PAGE_SIZE ? paginationGroupKeys[currentPage - 1] : "";
    const dayLabels = useMemo(() => paginationGroupKeys.map(formatDayKey), [paginationGroupKeys]);
    const fullDayPageLabel = fullDayPageKey ? dayLabels[currentPage - 1] : "";
    const fullDayStatusMinWidth =
        pageSize === FULL_DAY_PAGE_SIZE
            ? Math.max(...dayLabels.map((label) => label.length), 0) + 2
            : undefined;
    const filteredEventsOnPage =
        displayMode === ListDisplayMode.Compact
            ? compactRowsOnPage.reduce((count, row) => count + row.events.length, 0)
            : eventsOnPage.length;
    const totalEventsOnPage = fullDayPageKey ? (eventsPerDay.get(fullDayPageKey) ?? 0) : 0;
    const paginationRangeText = fullDayPageLabel
        ? `Showing ${filteredEventsOnPage} / ${totalEventsOnPage} items`
        : undefined;
    const paginationStatusText = fullDayPageLabel || undefined;
    const paginationStatusTitle = fullDayPageKey ? getDayKeyTitle(fullDayPageKey) : undefined;
    const paginationPageLabels = pageSize === FULL_DAY_PAGE_SIZE ? dayLabels : undefined;
    const paginationPageTitles =
        pageSize === FULL_DAY_PAGE_SIZE ? paginationGroupKeys.map(getDayKeyTitle) : undefined;

    const displayEvents = useMemo(
        () =>
            eventsOnPage.map((event, index) => ({
                event,
                dayKey: event.dayKey,
                showDayLabel: index === 0 || event.dayKey !== eventsOnPage[index - 1].dayKey,
            })),
        [eventsOnPage]
    );

    return (
        <>
            <PaginationComponent
                currentPage={currentPage}
                totalPages={totalPages}
                pageStart={pageStart}
                pageEnd={pageEnd}
                totalItems={totalItems}
                itemLabel={paginationItemLabel}
                rangeText={paginationRangeText}
                statusText={paginationStatusText}
                statusTitle={paginationStatusTitle}
                statusMinWidth={fullDayStatusMinWidth}
                pageLabels={paginationPageLabels}
                pageTitles={paginationPageTitles}
                pageSize={pageSize}
                pageSizeOptions={pageSizeOptions}
                position="top"
                onPageChange={goToPage}
                onPageSizeChange={setSelectedPageSize}
            />
            <ListViewPanel>
                {events.length === 0 && <ListStatus>No events found.</ListStatus>}
                {events.length > 0 && totalItems === 0 && (
                    <ListStatus>No events match current filters.</ListStatus>
                )}
                {displayMode === ListDisplayMode.Compact ? (
                    <CompactEventRows role="group" aria-label="Compact event list">
                        {compactRowsOnPage.map((row, index) => {
                            const previousRow = compactRowsOnPage[index - 1];
                            const showDayLabel = index === 0 || previousRow?.dayKey !== row.dayKey;

                            return (
                                <Fragment key={`${row.dayKey}-${row.timeLabel}`}>
                                    {showDayLabel && (
                                        <DayMarker>
                                            <DayLabel title={getDayKeyTitle(row.dayKey)}>
                                                {formatDayKey(row.dayKey)}
                                            </DayLabel>
                                            <DayRule />
                                        </DayMarker>
                                    )}
                                    <CompactEventRow>
                                        <CompactEventTime>{row.timeLabel}</CompactEventTime>
                                        <CompactEventItems>
                                            {row.events.map((event) => (
                                                <CompactEventComponent
                                                    event={event}
                                                    key={event.id}
                                                />
                                            ))}
                                        </CompactEventItems>
                                    </CompactEventRow>
                                </Fragment>
                            );
                        })}
                    </CompactEventRows>
                ) : (
                    <EventList>
                        {displayEvents.map(({ event, dayKey, showDayLabel }) => (
                            <Fragment key={event.id}>
                                {showDayLabel && (
                                    <DayMarker>
                                        <DayLabel title={getDayKeyTitle(dayKey)}>
                                            {formatDayKey(dayKey)}
                                        </DayLabel>
                                        <DayRule />
                                    </DayMarker>
                                )}
                                <EventCardComponent event={event} />
                            </Fragment>
                        ))}
                    </EventList>
                )}
            </ListViewPanel>
            {totalItems > 0 && (
                <PaginationComponent
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageStart={pageStart}
                    pageEnd={pageEnd}
                    totalItems={totalItems}
                    itemLabel={paginationItemLabel}
                    rangeText={paginationRangeText}
                    statusText={paginationStatusText}
                    statusTitle={paginationStatusTitle}
                    statusMinWidth={fullDayStatusMinWidth}
                    pageLabels={paginationPageLabels}
                    pageTitles={paginationPageTitles}
                    pageSize={pageSize}
                    pageSizeOptions={pageSizeOptions}
                    position="bottom"
                    onPageChange={goToPage}
                    onPageSizeChange={setSelectedPageSize}
                />
            )}
        </>
    );
};
