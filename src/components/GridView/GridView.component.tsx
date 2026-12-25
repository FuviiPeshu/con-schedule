import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FC } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { TfiArrowLeft, TfiBackLeft, TfiClose } from "react-icons/tfi";

import type { EventSlot } from "../../api";
import { SCHEDULE_QUERY_KEYS } from "../../configuration";
import { useGridActiveItem } from "../../hooks/useGridActiveItem";
import { useGridInteractions } from "../../hooks/useGridInteractions";
import { useGridOverlapCluster } from "../../hooks/useGridOverlapCluster";
import { useGridReflow } from "../../hooks/useGridReflow";
import { NO_ROOMS, useGridRoomCollapse } from "../../hooks/useGridRoomCollapse";
import { useGridRoomPreferences } from "../../hooks/useGridRoomPreferences";
import { useGridSchedule } from "../../hooks/useGridSchedule";
import { GridOrientation } from "../../schedule.types";
import { DURATION } from "../../styles/stylePrimitives";
import { prefersReducedMotion } from "../../utils/dom.utils";
import {
    getGridDisplayItems,
    getGridEventLayout,
    getGridHourMarks,
    getGridLayout,
    getGridRoomsWithPlaceholders,
    getGridTimelineLayout,
    GRID_HALF_CELL_HEIGHT,
    GRID_HALF_HOUR_WIDTH,
    TIME_COLUMN_WIDTH,
} from "../../utils/gridLayout.utils";
import {
    getAllGridRooms,
    getGridEvents,
    getGridRooms,
    getGridTimeLabel,
} from "../../utils/scheduleEvents.utils";
import { FloatingActionButton, scrollTimeline } from "../FloatingActionCorner";
import { GridDayPickerComponent } from "../GridDayPicker";
import { GridEventCardComponent } from "../GridEventCard";
import { GridEventClusterComponent } from "../GridEventCluster";
import {
    GridEventClusterDialogComponent,
    gridEventClusterDialogId,
} from "../GridEventClusterDialog";
import { GridRoomsDialogComponent } from "../GridRoomsDialog";
import { useFloatingControlsRow } from "../ScrollToTopCorner";
import type { GridSettingsActions } from "../SettingsMenu";
import {
    GridCanvas,
    GridEmpty,
    GridHeaderCorner,
    GridHorizontalScroll,
    GridHorizontalScrollContent,
    GridHourLabel,
    GridHourLine,
    GridHours,
    GridItems,
    GridLane,
    GridResetViewButton,
    GridRoomDivider,
    GridRoomHeader,
    GridRoomHeaderViewport,
    GridRoomHide,
    GridRoomLabel,
    GridRoomLabelContent,
    GridRoomResizeHandle,
    GridScrollToLeftSlot,
    GridScrollViewport,
    GridTimeHeaderLabel,
    GridTimeHeaderTimeline,
    GridTimeLine,
    GridTimelineRoomLabel,
    GridTimelineRoomLabels,
    GridViewport,
    GridViewWrapper,
} from "./GridView.styled";

interface GridItemBounds {
    id: string;
    roomIndex: number;
    startMinute: number;
    endMinute: number;
}

interface GridViewProps {
    events: EventSlot[];
    filteredEvents: EventSlot[];
    scheduleContentRef: React.RefObject<HTMLDivElement | null>;
    updateSearchParams: (update: (params: URLSearchParams) => void) => void;
    orientation: GridOrientation;
    followScroll: boolean;
    defaultFollowScroll: boolean;
    resetVersion: number;
    gridSettings: GridSettingsActions;
    roomsDialogOpen: boolean;
    onRoomsDialogClose: () => void;
}

export const GridViewComponent: FC<GridViewProps> = ({
    events,
    filteredEvents,
    scheduleContentRef,
    updateSearchParams,
    orientation,
    followScroll,
    defaultFollowScroll,
    resetVersion,
    gridSettings,
    roomsDialogOpen,
    onRoomsDialogClose,
}) => {
    const [isResettingWidths, setResettingWidths] = useState(false);

    const [searchParams] = useSearchParams();
    const floatingControlsRow = useFloatingControlsRow();
    const { gridDays, disabledGridDays, activeDay, setSelectedDay } = useGridSchedule({
        events,
        filteredEvents,
        selectedDay: searchParams.get(SCHEDULE_QUERY_KEYS.date) ?? "",
        updateSearchParams,
    });
    const {
        hiddenRoomSet,
        roomWidthOverrides,
        toggleRoom,
        setVisibleRooms,
        resetRoomPreferences,
        startRoomResize,
        moveRoomResize,
        finishRoomResize,
        resizeRoomWithKeyboard,
    } = useGridRoomPreferences();
    const { changingRooms, collapsedRooms } = useGridRoomCollapse(hiddenRoomSet);
    const appliedResetRef = useRef(resetVersion);
    const gridItemsRef = useRef<HTMLDivElement>(null);

    const allRooms = useMemo(
        () => getGridRooms(filteredEvents, activeDay),
        [activeDay, filteredEvents]
    );
    const rooms = useMemo(
        () =>
            allRooms.filter(
                (room) => !hiddenRoomSet.has(room.value) || changingRooms.has(room.value)
            ),
        [allRooms, changingRooms, hiddenRoomSet]
    );
    const hasCustomizations =
        orientation !== GridOrientation.Rooms ||
        followScroll !== defaultFollowScroll ||
        hiddenRoomSet.size > 0 ||
        Object.keys(roomWidthOverrides).length > 0;
    const scheduleRooms = useMemo(() => getAllGridRooms(events), [events]);
    const dayRoomValues = useMemo(() => allRooms.map((room) => room.value), [allRooms]);
    const visibleScheduleRoomValues = useMemo(
        () =>
            scheduleRooms
                .filter((room) => !hiddenRoomSet.has(room.value))
                .map((room) => room.value),
        [hiddenRoomSet, scheduleRooms]
    );
    const positionedEvents = useMemo(
        () => getGridEvents(filteredEvents, activeDay, rooms),
        [activeDay, filteredEvents, rooms]
    );
    const showHourMarks = positionedEvents.some(({ event }) => event.start);
    const isEmpty = positionedEvents.length === 0;
    const hasWidthOverrides = Object.keys(roomWidthOverrides).length > 0;

    const {
        availableWidth,
        availableHeight,
        isPanning,
        hasHorizontalOverflow,
        viewportRef,
        horizontalScrollRef,
        gridCanvasRef,
        gridLaneRef,
        roomHeaderViewportRef,
        startGridPan,
        moveGridPan,
        finishGridPan,
        suppressDraggedLinkClick,
        syncHorizontalScroll,
    } = useGridInteractions({
        scheduleContentRef,
        activeDay,
        orientation,
        eventCount: positionedEvents.length,
        followText: followScroll,
    });

    const gridRooms = useMemo(() => {
        // placeholders for both ends of transition (spare ones get no width)
        const stableRooms = rooms.filter((room) => !changingRooms.has(room.value));
        const filled = getGridRoomsWithPlaceholders(stableRooms, availableWidth);

        return [...rooms, ...filled.slice(stableRooms.length)];
    }, [availableWidth, changingRooms, rooms]);
    const { timelineStartMinute, timelineHalfHours } = useMemo(() => {
        const openEvents = positionedEvents.filter(
            ({ roomIndex }) => !collapsedRooms.has(rooms[roomIndex].value)
        );

        return getGridTimelineLayout(openEvents.length > 0 ? openEvents : positionedEvents);
    }, [collapsedRooms, positionedEvents, rooms]);
    const gridDisplayItems = useMemo(
        () => getGridDisplayItems(positionedEvents),
        [positionedEvents]
    );
    const hourMarks = useMemo(
        () => (showHourMarks ? getGridHourMarks(timelineStartMinute, timelineHalfHours) : []),
        [showHourMarks, timelineHalfHours, timelineStartMinute]
    );

    const overlap = useGridOverlapCluster({
        eventId: searchParams.get(SCHEDULE_QUERY_KEYS.overlap),
        events,
        activeDay,
        displayItems: gridDisplayItems,
        updateSearchParams,
    });
    const { activeId, getItemProps } = useGridActiveItem(`${activeDay}:${orientation}`);

    const getGridFrame = useCallback(
        (frameOrientation: GridOrientation, collapsed: ReadonlySet<string> = collapsedRooms) => {
            const layout = getGridLayout({
                orientation: frameOrientation,
                gridRooms,
                rooms,
                positionedEvents,
                availableWidth,
                availableHeight: isEmpty ? 0 : availableHeight,
                roomWidthOverrides,
                timelineHalfHours,
                collapsedRooms: collapsed,
            });
            const items = gridDisplayItems.map((item) => {
                const positionedEvent =
                    item.kind === "event"
                        ? item.value
                        : {
                              ...item.value.events[0],
                              startMinute: item.value.startMinute,
                              endMinute: item.value.endMinute,
                              laneIndex: 0,
                              laneCount: 1,
                          };
                const bounds: GridItemBounds = {
                    id:
                        item.kind === "event"
                            ? `event-${item.value.event.id}`
                            : `cluster-${item.value.id}`,
                    roomIndex: positionedEvent.roomIndex,
                    startMinute: positionedEvent.startMinute,
                    endMinute: positionedEvent.endMinute,
                };

                return {
                    item,
                    layout: getGridEventLayout(
                        positionedEvent,
                        frameOrientation,
                        timelineStartMinute,
                        layout
                    ),
                    bounds,
                };
            });

            return { layout, laneLeft: layout.gridLaneOffsetWidth, items };
        },
        [
            availableHeight,
            availableWidth,
            collapsedRooms,
            gridDisplayItems,
            gridRooms,
            isEmpty,
            positionedEvents,
            roomWidthOverrides,
            rooms,
            timelineHalfHours,
            timelineStartMinute,
        ]
    );

    const ghostOrientation = useGridReflow({
        containerRef: gridItemsRef,
        orientation,
        getFrame: getGridFrame,
    });
    const gridFrame = useMemo(() => getGridFrame(orientation), [getGridFrame, orientation]);
    const ghostFrame = useMemo(
        () =>
            ghostOrientation === null
                ? null
                : { orientation: ghostOrientation, items: getGridFrame(ghostOrientation).items },
        [getGridFrame, ghostOrientation]
    );
    // content keeps its full size while its box shrinks or grows around it
    const openFrame = useMemo(
        () => (changingRooms.size > 0 ? getGridFrame(orientation, NO_ROOMS) : null),
        [changingRooms, getGridFrame, orientation]
    );
    const isMorphing = ghostOrientation !== null;
    const positionedItemLayouts = gridFrame.items;
    const activeBounds =
        positionedItemLayouts.find(({ bounds }) => bounds.id === activeId)?.bounds ?? null;
    const {
        roomColumnWidths,
        roomColumnOffsets,
        timelineWidth,
        horizontalGridWidth,
        gridRows,
        gridRowHeights,
        gridRowOffsets,
        gridBodyWidth,
        gridBodyHeight,
        gridLaneOffsetWidth,
        gridLaneWidth,
    } = gridFrame.layout;
    const laneStyle =
        followScroll && orientation === GridOrientation.Times
            ? ({
                  "--grid-visible-width": `${Math.max(0, availableWidth - gridLaneOffsetWidth)}px`,
              } as CSSProperties)
            : undefined;

    const isRoomActive = (roomIndex: number) => roomIndex === activeBounds?.roomIndex;

    const isTimeLabelActive = (minute: number) =>
        activeBounds !== null &&
        minute >= Math.floor(activeBounds.startMinute / 60) * 60 &&
        minute <= Math.ceil(activeBounds.endMinute / 60) * 60;

    const scrollGridToLeft = () => viewportRef.current?.scrollTo({ left: 0, behavior: "smooth" });

    useEffect(() => {
        if (resetVersion === appliedResetRef.current || isMorphing) {
            return;
        }

        appliedResetRef.current = resetVersion;
        setResettingWidths(hasWidthOverrides && !prefersReducedMotion());
        resetRoomPreferences();
        syncHorizontalScroll(0);
    }, [hasWidthOverrides, isMorphing, resetVersion, resetRoomPreferences, syncHorizontalScroll]);

    useEffect(() => {
        if (!isResettingWidths) {
            return;
        }

        const timer = window.setTimeout(() => setResettingWidths(false), DURATION.slow);

        return () => window.clearTimeout(timer);
    }, [isResettingWidths]);

    useLayoutEffect(() => {
        const scrollbar = horizontalScrollRef.current;
        if (!scrollbar) {
            return;
        }

        const root = document.documentElement;
        root.style.setProperty("--grid-scrollbar-height", `${scrollbar.offsetHeight}px`);

        return () => {
            root.style.removeProperty("--grid-scrollbar-height");
        };
    }, [hasHorizontalOverflow, horizontalScrollRef]);

    return (
        <GridViewWrapper data-collapsing={changingRooms.size > 0 || isResettingWidths || undefined}>
            <GridDayPickerComponent
                days={gridDays}
                activeDay={activeDay}
                disabledDays={disabledGridDays}
                onSelectDay={setSelectedDay}
            />
            <GridViewport>
                <GridRoomHeaderViewport ref={roomHeaderViewportRef}>
                    <GridRoomHeader>
                        <GridHeaderCorner style={{ width: gridLaneOffsetWidth }}>
                            <GridResetViewButton
                                variant="secondary"
                                size="s"
                                aria-label="Reset grid view"
                                title="Reset grid view"
                                disabled={!hasCustomizations}
                                onClick={gridSettings.onResetView}
                            >
                                Reset
                                <TfiBackLeft aria-hidden="true" focusable="false" />
                            </GridResetViewButton>
                        </GridHeaderCorner>
                        {orientation === GridOrientation.Rooms ? (
                            gridRooms.map((room, roomIndex) => (
                                <GridRoomLabel
                                    key={room.value}
                                    title={room.label}
                                    style={
                                        {
                                            width: roomColumnWidths[roomIndex],
                                            "--open-width":
                                                openFrame &&
                                                `${openFrame.layout.roomColumnWidths[roomIndex]}px`,
                                        } as CSSProperties
                                    }
                                    data-highlighted={isRoomActive(roomIndex) || undefined}
                                    data-changing={changingRooms.has(room.value) || undefined}
                                    data-collapsing={roomColumnWidths[roomIndex] === 0 || undefined}
                                    inert={roomColumnWidths[roomIndex] === 0}
                                >
                                    <GridRoomLabelContent>
                                        {!room.placeholder && <span>{room.label}</span>}
                                        {!room.placeholder && (
                                            <GridRoomHide
                                                variant="secondary"
                                                aria-label={`Hide ${room.label}`}
                                                title={`Hide ${room.label}`}
                                                onClick={() => toggleRoom(room.value)}
                                            >
                                                <TfiClose aria-hidden="true" focusable="false" />
                                            </GridRoomHide>
                                        )}
                                    </GridRoomLabelContent>
                                    {!room.placeholder && (
                                        <GridRoomResizeHandle
                                            type="button"
                                            aria-label={`Resize ${room.label} column`}
                                            title={`Resize ${room.label} column`}
                                            onPointerDown={(event) =>
                                                startRoomResize(
                                                    event,
                                                    room.value,
                                                    roomColumnWidths[roomIndex]
                                                )
                                            }
                                            onPointerMove={moveRoomResize}
                                            onPointerUp={finishRoomResize}
                                            onPointerCancel={finishRoomResize}
                                            onKeyDown={(event) =>
                                                resizeRoomWithKeyboard(
                                                    event,
                                                    room.value,
                                                    roomColumnWidths[roomIndex]
                                                )
                                            }
                                        />
                                    )}
                                </GridRoomLabel>
                            ))
                        ) : (
                            <GridTimeHeaderTimeline style={{ width: timelineWidth }}>
                                {hourMarks.map((mark) => (
                                    <GridTimeHeaderLabel
                                        key={mark.offsetMinutes}
                                        data-highlighted={
                                            isTimeLabelActive(mark.offsetMinutes) || undefined
                                        }
                                        $left={mark.halfHour * GRID_HALF_HOUR_WIDTH}
                                    >
                                        {getGridTimeLabel(mark.offsetMinutes)}
                                    </GridTimeHeaderLabel>
                                ))}
                            </GridTimeHeaderTimeline>
                        )}
                    </GridRoomHeader>
                </GridRoomHeaderViewport>
                <GridScrollViewport
                    ref={viewportRef}
                    data-testid="grid-grid-viewport"
                    onPointerDown={startGridPan}
                    onPointerMove={moveGridPan}
                    onPointerUp={finishGridPan}
                    onPointerCancel={finishGridPan}
                    onLostPointerCapture={finishGridPan}
                    onClickCapture={suppressDraggedLinkClick}
                    onScroll={() => syncHorizontalScroll(viewportRef.current?.scrollLeft ?? 0)}
                    $panning={isPanning}
                    $empty={isEmpty}
                >
                    <GridCanvas
                        ref={gridCanvasRef}
                        data-empty={isEmpty || undefined}
                        style={{
                            width: gridBodyWidth,
                            height: isEmpty ? undefined : gridBodyHeight,
                        }}
                    >
                        {orientation === GridOrientation.Rooms ? (
                            <GridHours $width={TIME_COLUMN_WIDTH} $height={gridBodyHeight}>
                                {hourMarks.map((mark) => (
                                    <GridHourLabel
                                        key={mark.offsetMinutes}
                                        data-highlighted={
                                            isTimeLabelActive(mark.offsetMinutes) || undefined
                                        }
                                        style={{ top: mark.halfHour * GRID_HALF_CELL_HEIGHT }}
                                    >
                                        {getGridTimeLabel(mark.offsetMinutes)}
                                    </GridHourLabel>
                                ))}
                            </GridHours>
                        ) : (
                            <GridTimelineRoomLabels $height={gridBodyHeight}>
                                {gridRows.map((room, roomIndex) => (
                                    <GridTimelineRoomLabel
                                        key={room.value}
                                        data-highlighted={isRoomActive(roomIndex) || undefined}
                                        data-collapsing={
                                            collapsedRooms.has(room.value) || undefined
                                        }
                                        inert={collapsedRooms.has(room.value)}
                                        $height={gridRowHeights[roomIndex]}
                                    >
                                        <span>{room.label}</span>
                                        {!room.placeholder && (
                                            <GridRoomHide
                                                variant="secondary"
                                                aria-label={`Hide ${room.label}`}
                                                title={`Hide ${room.label}`}
                                                onClick={() => toggleRoom(room.value)}
                                            >
                                                <TfiClose aria-hidden="true" focusable="false" />
                                            </GridRoomHide>
                                        )}
                                    </GridTimelineRoomLabel>
                                ))}
                            </GridTimelineRoomLabels>
                        )}
                        <GridLane
                            ref={gridLaneRef}
                            style={laneStyle}
                            $left={gridLaneOffsetWidth}
                            $width={gridLaneWidth}
                            $height={gridBodyHeight}
                        >
                            {orientation === GridOrientation.Rooms ? (
                                <>
                                    {gridRooms.slice(1).map((room, roomIndex) => (
                                        <GridRoomDivider
                                            key={room.value}
                                            style={{
                                                left: `${roomColumnOffsets[roomIndex + 1]}px`,
                                            }}
                                        />
                                    ))}
                                    {hourMarks.map((mark) => (
                                        <GridHourLine
                                            key={mark.offsetMinutes}
                                            style={{ top: mark.halfHour * GRID_HALF_CELL_HEIGHT }}
                                        />
                                    ))}
                                </>
                            ) : (
                                <>
                                    {hourMarks.map((mark) => (
                                        <GridTimeLine
                                            key={mark.offsetMinutes}
                                            $left={mark.halfHour * GRID_HALF_HOUR_WIDTH}
                                        />
                                    ))}
                                    {gridRows.map((room, roomIndex) => (
                                        <GridHourLine
                                            key={room.value}
                                            style={{ top: gridRowOffsets[roomIndex] }}
                                        />
                                    ))}
                                </>
                            )}
                            <GridItems
                                ref={gridItemsRef}
                                data-has-active={activeBounds !== null || undefined}
                            >
                                {positionedItemLayouts.map(({ item, layout, bounds }, index) => {
                                    const ghost = ghostFrame
                                        ? {
                                              layout: ghostFrame.items[index].layout,
                                              orientation: ghostFrame.orientation,
                                          }
                                        : undefined;
                                    const collapsed =
                                        openFrame !== null &&
                                        collapsedRooms.has(rooms[bounds.roomIndex].value);
                                    const contentLayout = collapsed
                                        ? openFrame.items[index].layout
                                        : layout;
                                    const collapsedBox = collapsed ? layout : undefined;

                                    return item.kind === "event" ? (
                                        <GridEventCardComponent
                                            key={item.value.event.id}
                                            event={item.value.event}
                                            layout={contentLayout}
                                            collapsedBox={collapsedBox}
                                            orientation={orientation}
                                            ghost={ghost}
                                            followScroll={followScroll}
                                            overlapping={item.value.laneCount > 1}
                                            {...getItemProps(bounds.id)}
                                        />
                                    ) : (
                                        <GridEventClusterComponent
                                            key={item.value.id}
                                            cluster={item.value}
                                            layout={contentLayout}
                                            collapsedBox={collapsedBox}
                                            orientation={orientation}
                                            ghost={ghost}
                                            expanded={overlap.isOpen(item.value)}
                                            controlsId={gridEventClusterDialogId}
                                            onOpen={overlap.open}
                                            {...getItemProps(bounds.id)}
                                        />
                                    );
                                })}
                            </GridItems>
                        </GridLane>
                        {isEmpty && (
                            <GridEmpty>
                                {allRooms.length > 0 && rooms.length === 0
                                    ? "All rooms are hidden. Open Grid settings to show some of them."
                                    : "No events match current filters."}
                            </GridEmpty>
                        )}
                    </GridCanvas>
                </GridScrollViewport>
                {hasHorizontalOverflow && (
                    <GridHorizontalScroll
                        ref={horizontalScrollRef}
                        aria-label={`Scroll grid ${orientation === GridOrientation.Rooms ? "rooms" : "times"} horizontally`}
                        onScroll={() =>
                            syncHorizontalScroll(horizontalScrollRef.current?.scrollLeft ?? 0)
                        }
                    >
                        <GridHorizontalScrollContent style={{ width: horizontalGridWidth }} />
                    </GridHorizontalScroll>
                )}
            </GridViewport>
            {hasHorizontalOverflow &&
                floatingControlsRow &&
                createPortal(
                    <GridScrollToLeftSlot $timeline={scrollTimeline.grid}>
                        <FloatingActionButton
                            variant="icon"
                            aria-label="Scroll grid to left"
                            title="Scroll grid to left"
                            onClick={scrollGridToLeft}
                            $axis="width"
                            $timeline={scrollTimeline.grid}
                        >
                            <TfiArrowLeft aria-hidden="true" focusable="false" />
                        </FloatingActionButton>
                    </GridScrollToLeftSlot>,
                    floatingControlsRow
                )}
            <GridEventClusterDialogComponent cluster={overlap.cluster} onClose={overlap.close} />
            <GridRoomsDialogComponent
                open={roomsDialogOpen}
                onClose={onRoomsDialogClose}
                rooms={scheduleRooms}
                visibleRooms={visibleScheduleRoomValues}
                dayRooms={dayRoomValues}
                onVisibleRoomsChange={(visible) =>
                    setVisibleRooms(
                        scheduleRooms.map((room) => room.value),
                        visible
                    )
                }
            />
        </GridViewWrapper>
    );
};
