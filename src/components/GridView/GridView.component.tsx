import { useMemo } from "react";
import type { FC } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { TfiClose, TfiExchangeVertical } from "react-icons/tfi";

import type { EventSlot } from "../../api";
import { useGridInteractions } from "../../hooks/useGridInteractions";
import { useGridRoomPreferences } from "../../hooks/useGridRoomPreferences";
import { useGridSchedule } from "../../hooks/useGridSchedule";
import { GridOrientation } from "../../schedule.types";
import { formatEventDuration, formatEventTime } from "../../utils/dateTime.utils";
import {
    getGridEventLayout,
    getGridHourMarks,
    getGridLayout,
    getGridRoomsWithPlaceholders,
    getGridTimelineLayout,
    gridHalfCellHeight,
    gridHalfHourWidth,
    gridRoomLabelWidth,
    timeColumnWidth,
} from "../../utils/gridLayout.utils";
import type { GridEventLayout } from "../../utils/gridLayout.utils";
import { getEventLinkProps } from "../../utils/navigation.utils";
import { getGridEvents, getGridRooms, getGridTimeLabel } from "../../utils/scheduleEvents.utils";
import { GridDayPickerComponent } from "../GridDayPicker";
import { GridHiddenRoomsComponent } from "./GridHiddenRooms.component";
import {
    GridCanvas,
    GridEmpty,
    GridEvent,
    GridEventMeta,
    GridEventTime,
    GridEventTitle,
    GridHorizontalScroll,
    GridHorizontalScrollContent,
    GridHourLabel,
    GridHourLine,
    GridHours,
    GridLane,
    GridOrientationArrowIcon,
    GridOrientationButton,
    GridRoomDivider,
    GridRoomHeader,
    GridRoomHeaderViewport,
    GridRoomHide,
    GridRoomLabel,
    GridRoomResizeHandle,
    GridScrollViewport,
    GridTimeHeaderLabel,
    GridTimeHeaderTimeline,
    GridTimeLine,
    GridTimelineRoomLabel,
    GridTimelineRoomLabels,
    GridViewport,
    GridViewWrapper,
} from "./GridView.styled";

interface GridEventLinkProps {
    event: EventSlot;
    layout: GridEventLayout;
    search: string;
}

const GridEventLink = ({ event, layout, search }: GridEventLinkProps) => (
    <GridEvent
        {...getEventLinkProps(event.id, search)}
        aria-label={`${event.start ? formatEventTime(event.start) : "TBD"} ${event.title} ${event.room.name} / ${formatEventDuration(event.duration)}`}
        $trackColor={event.track.color}
        $top={layout.top}
        $height={layout.height}
        $left={layout.left}
        $width={layout.width}
    >
        <GridEventTime>{event.start ? formatEventTime(event.start) : "TBD"}</GridEventTime>
        <GridEventTitle>{event.title}</GridEventTitle>
        <GridEventMeta>
            {event.room.name} / {formatEventDuration(event.duration)}
        </GridEventMeta>
    </GridEvent>
);

interface GridViewProps {
    events: EventSlot[];
    filteredEvents: EventSlot[];
    scheduleContentRef: React.RefObject<HTMLDivElement | null>;
    updateSearchParams: (update: (params: URLSearchParams) => void) => void;
    orientation: GridOrientation;
    onOrientationChange: (orientation: GridOrientation) => void;
}

export const GridViewComponent: FC<GridViewProps> = ({
    events,
    filteredEvents,
    scheduleContentRef,
    updateSearchParams,
    orientation,
    onOrientationChange,
}) => {
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const { gridDays, disabledGridDays, activeDay, setSelectedDay } = useGridSchedule({
        events,
        filteredEvents,
        selectedDay: searchParams.get("date") ?? "",
        updateSearchParams,
    });

    const {
        hiddenRoomSet,
        roomWidthOverrides,
        toggleRoom,
        startRoomResize,
        moveRoomResize,
        finishRoomResize,
        resizeRoomWithKeyboard,
    } = useGridRoomPreferences();

    const allRooms = useMemo(
        () => getGridRooms(filteredEvents, activeDay),
        [activeDay, filteredEvents]
    );
    const rooms = useMemo(
        () => allRooms.filter((room) => !hiddenRoomSet.has(room.value)),
        [allRooms, hiddenRoomSet]
    );
    const hiddenRoomDetails = useMemo(
        () => allRooms.filter((room) => hiddenRoomSet.has(room.value)),
        [allRooms, hiddenRoomSet]
    );
    const positionedEvents = useMemo(
        () => getGridEvents(filteredEvents, activeDay, rooms),
        [activeDay, filteredEvents, rooms]
    );

    const {
        availableWidth,
        availableHeight,
        isPanning,
        hasHorizontalOverflow,
        viewportRef,
        horizontalScrollRef,
        gridCanvasRef,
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
    });

    const gridRooms = useMemo(
        () => getGridRoomsWithPlaceholders(rooms, availableWidth),
        [availableWidth, rooms]
    );
    const { timelineStartMinute, timelineHalfHours } = useMemo(
        () => getGridTimelineLayout(positionedEvents),
        [positionedEvents]
    );
    const gridLayout = useMemo(
        () =>
            getGridLayout({
                orientation,
                gridRooms,
                rooms,
                availableWidth,
                availableHeight,
                roomWidthOverrides,
                timelineHalfHours,
            }),
        [
            availableHeight,
            availableWidth,
            gridRooms,
            orientation,
            roomWidthOverrides,
            rooms,
            timelineHalfHours,
        ]
    );
    const {
        roomColumnWidths,
        roomColumnOffsets,
        resolvedRoomColumns,
        timelineWidth,
        horizontalGridWidth,
        gridRows,
        gridRowHeights,
        gridRowOffsets,
        gridBodyWidth,
        gridBodyHeight,
        gridLaneOffsetWidth,
        gridLaneWidth,
    } = gridLayout;
    const positionedEventLayouts = useMemo(
        () =>
            positionedEvents.map((positionedEvent) => ({
                positionedEvent,
                layout: getGridEventLayout(
                    positionedEvent,
                    orientation,
                    timelineStartMinute,
                    gridLayout
                ),
            })),
        [gridLayout, orientation, positionedEvents, timelineStartMinute]
    );
    const hourMarks = useMemo(
        () => getGridHourMarks(timelineStartMinute, timelineHalfHours),
        [timelineHalfHours, timelineStartMinute]
    );

    const toggleOrientation = () => {
        onOrientationChange(
            orientation === GridOrientation.Rooms ? GridOrientation.Times : GridOrientation.Rooms
        );
    };

    return (
        <GridViewWrapper>
            <GridDayPickerComponent
                days={gridDays}
                activeDay={activeDay}
                disabledDays={disabledGridDays}
                onSelectDay={setSelectedDay}
            />
            <GridHiddenRoomsComponent
                rooms={hiddenRoomDetails}
                orientation={orientation}
                onShowRoom={toggleRoom}
            />
            {positionedEvents.length === 0 ? (
                <GridEmpty>
                    {allRooms.length > 0 && rooms.length === 0
                        ? "All room columns are hidden. Remove at least one room from the hidden list above."
                        : "No events match current filters."}
                </GridEmpty>
            ) : (
                <GridViewport>
                    <GridRoomHeaderViewport ref={roomHeaderViewportRef}>
                        <GridRoomHeader
                            style={{
                                gridTemplateColumns:
                                    orientation === GridOrientation.Rooms
                                        ? resolvedRoomColumns
                                        : `${gridRoomLabelWidth}px ${timelineWidth}px`,
                            }}
                        >
                            <GridOrientationButton
                                variant="icon"
                                type="button"
                                aria-label="Swap columns and rows"
                                title="Swap columns and rows"
                                onClick={toggleOrientation}
                            >
                                <GridOrientationArrowIcon aria-hidden="true">
                                    <TfiExchangeVertical aria-hidden="true" focusable="false" />
                                </GridOrientationArrowIcon>
                            </GridOrientationButton>
                            {orientation === GridOrientation.Rooms ? (
                                gridRooms.map((room, roomIndex) => (
                                    <GridRoomLabel
                                        key={room.value}
                                        title={room.label}
                                        $hidden={
                                            Boolean(room.placeholder) ||
                                            hiddenRoomSet.has(room.value)
                                        }
                                        $placeholder={Boolean(room.placeholder)}
                                    >
                                        {!room.placeholder && <span>{room.label}</span>}
                                        {!room.placeholder && (
                                            <GridRoomHide
                                                variant="secondary"
                                                aria-label={`${hiddenRoomSet.has(room.value) ? "Show" : "Hide"} ${room.label}`}
                                                title={`${hiddenRoomSet.has(room.value) ? "Show" : "Hide"} ${room.label}`}
                                                onClick={() => toggleRoom(room.value)}
                                            >
                                                <TfiClose aria-hidden="true" focusable="false" />
                                            </GridRoomHide>
                                        )}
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
                                            key={mark.halfHour}
                                            $left={mark.halfHour * gridHalfHourWidth}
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
                    >
                        <GridCanvas
                            ref={gridCanvasRef}
                            style={{
                                width: gridBodyWidth,
                                height: gridBodyHeight,
                            }}
                        >
                            {orientation === GridOrientation.Rooms ? (
                                <GridHours $width={timeColumnWidth} $height={gridBodyHeight}>
                                    {hourMarks.map((mark) => (
                                        <GridHourLabel
                                            key={mark.halfHour}
                                            style={{ top: mark.halfHour * gridHalfCellHeight }}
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
                                                    x
                                                </GridRoomHide>
                                            )}
                                        </GridTimelineRoomLabel>
                                    ))}
                                </GridTimelineRoomLabels>
                            )}
                            <GridLane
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
                                                key={mark.halfHour}
                                                style={{ top: mark.halfHour * gridHalfCellHeight }}
                                            />
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        {hourMarks.map((mark) => (
                                            <GridTimeLine
                                                key={mark.halfHour}
                                                $left={mark.halfHour * gridHalfHourWidth}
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
                                {positionedEventLayouts.map(({ positionedEvent, layout }) => (
                                    <GridEventLink
                                        event={positionedEvent.event}
                                        layout={layout}
                                        key={positionedEvent.event.id}
                                        search={location.search}
                                    />
                                ))}
                            </GridLane>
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
            )}
        </GridViewWrapper>
    );
};
