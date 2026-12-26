import { memo, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import type { EventSlot } from "../../api";
import {
    prepareOverflowRow,
    readOverflowRow,
    writeOverflowRow,
} from "../../hooks/useOverflowItems";
import { GridOrientation } from "../../schedule.types";
import type { Crossfade } from "../../styles/mixins";
import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { GRID_FOLLOW_PROPS } from "../../utils/gridFollow.utils";
import type { GridEventLayout, GridItemGhost } from "../../utils/gridLayout.utils";
import { scheduleLayoutJob } from "../../utils/layoutBatch.utils";
import { getEventLinkProps } from "../../utils/navigation.utils";
import {
    getRowsNeeded,
    getSplitRowsNeeded,
    getVisibleItemCount,
} from "../../utils/overflowItems.utils";
import { getEventMetaItems, getGridEventTimeRange } from "../../utils/scheduleEvents.utils";
import { OverflowItemsComponent } from "../OverflowItems";
import {
    GridEventCardAbstract,
    GridEventCardContent,
    GridEventCardFooter,
    GridEventCardLayer,
    GridEventCardLink,
    GridEventCardMeta,
    GridEventCardSheet,
    GridEventCardTime,
    GridEventCardTitle,
} from "./GridEventCard.styled";
import type { GridEventCardDensity } from "./GridEventCard.styled";

interface GridEventCardProps {
    event: EventSlot;
    layout: GridEventLayout;
    collapsedBox?: GridEventLayout;
    orientation: GridOrientation;
    /** Previous look kept for transition */
    ghost?: GridItemGhost;
    followScroll: boolean;
    overlapping: boolean;
    active: boolean;
    onHoverChange?: (active: boolean) => void;
    onFocusChange?: (active: boolean) => void;
}

interface GridEventCardBodyProps {
    event: EventSlot;
    layout: GridEventLayout;
    orientation: GridOrientation;
    followScroll: boolean;
    overlapping: boolean;
    crossfade?: Crossfade;
}

const isSameBox = (previous?: GridEventLayout, next?: GridEventLayout) =>
    previous?.top === next?.top &&
    previous?.left === next?.left &&
    previous?.width === next?.width &&
    previous?.height === next?.height;

const hasSameValues = (previous: object, next: object) =>
    Object.entries(previous).every(([name, value]) =>
        Object.is(value, next[name as keyof typeof next])
    );

const BORDER_PX = Number.parseInt(BORDER_WIDTH.base, 10);
const STICKY_CONTENT_MIN_HEIGHT = 160;
const STICKY_CONTENT_MIN_WIDTH = 240;
const LINE_HEIGHT_ROUNDING_TOLERANCE_PX = 0.2; // tolerance for minor differences between computed line-height and measured row height
const META_MAX_ROWS = 3;

/** full: everything fits, cut: abstract clamped or hidden, overflow: even the title does not fit */
type ContentFit = "full" | "cut" | "overflow";

const getLineHeight = (element: HTMLElement) =>
    Number.parseFloat(getComputedStyle(element).lineHeight);

const getDensity = ({ width, height }: GridEventLayout): GridEventCardDensity => {
    if (width < 88 || height < 56) {
        return "micro";
    }
    return height < 104 ? "compact" : "full";
};

const GridEventCardBodyView = ({
    event,
    layout,
    orientation,
    followScroll,
    overlapping,
    crossfade,
}: GridEventCardBodyProps) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const footerRef = useRef<HTMLDivElement>(null);

    const density = getDensity(layout);
    const timeRange = getGridEventTimeRange(event);
    const followHorizontal = followScroll && orientation === GridOrientation.Times;
    const abstract = event.raw_abstract || event.raw_description;
    const showAbstract = density !== "micro" && Boolean(abstract);
    const metaItems = getEventMetaItems(event);
    const showMeta = density !== "micro";

    /**
     * Measures the card and shares results to the styles:
     * - how many whole abstract lines fit under the always complete time and title
     * - whether the content fits, is cut (spaced out evenly) or overflows (scrolls)
     * - where the card sits and how much free room it has so its text can follow the scroll if enabled
     * Cards are measured together (use layoutBatch via scheduleLayoutJob).
     */
    useLayoutEffect(() => {
        const content = contentRef.current;
        const sheet = content?.parentElement;
        const card = sheet?.parentElement?.parentElement; // text starts at its border

        if (!content || !sheet || !card) {
            return;
        }

        const rows = Array.from(content.children, (row) => row as HTMLElement);
        const abstractRow = showAbstract ? rows[2] : undefined;
        const footer = showMeta ? footerRef.current : null;
        const overflowRow = footer?.firstElementChild?.firstElementChild as HTMLElement | undefined;
        const slidingRows = footer?.firstElementChild
            ? [...rows, footer.firstElementChild as HTMLElement]
            : rows;
        const slideVertically = followScroll && layout.height >= STICKY_CONTENT_MIN_HEIGHT;
        const followRows = followHorizontal && layout.width >= STICKY_CONTENT_MIN_WIDTH;

        // Layout with whole abstract which shrinks to the available space under the title
        const prepare = () => {
            delete content.dataset.fit;

            if (abstractRow) {
                content.style.setProperty("--abstract-lines", `${Number.MAX_SAFE_INTEGER}`);
                abstractRow.hidden = false;
            }

            if (footer) {
                footer.hidden = false;
                footer.toggleAttribute("data-measuring", true);

                if (overflowRow) {
                    prepareOverflowRow(overflowRow);
                }
            }
        };

        // Reads every size or null when the card has no layout (e.g. hidden)
        const measure = () => {
            const { clientHeight, clientWidth } = sheet;
            const { clientLeft, clientTop } = card;

            if (clientHeight === 0 && clientWidth === 0) {
                return null;
            }

            const freeHeight = Math.max(0, clientHeight - content.offsetHeight);
            let abstractLines = 0;
            // Micro cards don't render the abstract, tall ones keep sliding instead of spreading
            let abstractCut = !abstractRow && Boolean(abstract) && !slideVertically;
            let hiddenAbstractHeight = 0;

            if (abstractRow) {
                const lineHeight = getLineHeight(abstractRow);
                const abstractHeight = abstractRow.getBoundingClientRect().height;
                abstractLines = Math.floor(
                    (abstractHeight + LINE_HEIGHT_ROUNDING_TOLERANCE_PX) / lineHeight
                );
                abstractCut = abstractLines < Math.round(abstractRow.scrollHeight / lineHeight);

                if (abstractLines < 1) {
                    const marginTop = Number.parseFloat(getComputedStyle(abstractRow).marginTop);
                    hiddenAbstractHeight = abstractHeight + (marginTop || 0);
                }
            }

            // Abstract shrinks first so title can only overflow once none of it fits
            const titleOverflows =
                abstractLines < 1 &&
                content.scrollHeight - hiddenAbstractHeight > content.clientHeight;
            const fit: ContentFit = titleOverflows ? "overflow" : abstractCut ? "cut" : "full";

            // Speakers and tags - render only when everything fits
            let metaRows = 0;
            let metaCount = 0;
            let metaSplit = false;
            let footerHeight = 0;

            if (footer && overflowRow && fit === "full") {
                const metrics = readOverflowRow(overflowRow);
                const rowHeight = overflowRow.offsetHeight; // measured in one line
                const chrome = footer.offsetHeight - rowHeight;
                const widths = { ...metrics, available: metrics.available - 1 };
                const rowsFit = rowHeight > 0 ? Math.floor((freeHeight - chrome) / rowHeight) : 0;
                const maxRows = Math.min(rowsFit, META_MAX_ROWS);
                const splitRows = getSplitRowsNeeded(widths);

                metaSplit = metrics.groups.length > 1 && splitRows <= maxRows;
                metaRows = metaSplit ? splitRows : Math.min(getRowsNeeded(widths), maxRows);
                metaCount = metaSplit
                    ? metrics.widths.length
                    : getVisibleItemCount({ ...widths, maxRows: Math.max(metaRows, 1) });
                footerHeight = chrome + metaRows * rowHeight;
            }

            const metaFits = metaRows >= 1;

            return {
                clientHeight,
                clientLeft,
                clientTop,
                clientWidth,
                fit,
                abstractLines,
                metaFits,
                metaRows,
                metaCount,
                metaSplit,
                slackY:
                    slideVertically && fit === "full"
                        ? freeHeight - (metaFits ? footerHeight : 0)
                        : 0,
                paddingX: followRows
                    ? Number.parseFloat(getComputedStyle(content).paddingLeft) || 0
                    : 0,
                rowWidths: followRows ? slidingRows.map((row) => row.offsetWidth) : [],
            };
        };

        // Shares measurements to styles
        const publish = (measured: ReturnType<typeof measure>) => {
            if (footer) {
                footer.toggleAttribute("data-measuring", false);
                footer.hidden = measured ? !measured.metaFits : false;

                if (overflowRow) {
                    writeOverflowRow(
                        overflowRow,
                        measured?.metaFits ? measured.metaCount : metaItems.length,
                        {
                            rows: measured?.metaFits ? measured.metaRows : 1,
                            split: measured?.metaSplit,
                        }
                    );
                }
            }

            if (!measured) {
                content.style.removeProperty("--abstract-lines");
                return;
            }

            const cardTop = layout.top + measured.clientTop;

            content.style.setProperty("--card-top", `${cardTop}px`);
            content.style.setProperty("--card-left", `${layout.left + measured.clientLeft}px`);
            content.style.setProperty("--content-slack", `${measured.slackY}px`);

            footer?.style.setProperty("--card-top", `${cardTop}px`);
            footer?.style.setProperty("--card-bottom", `${cardTop + measured.clientHeight}px`);
            footer?.style.setProperty("--card-left", `${layout.left + measured.clientLeft}px`);
            footer?.style.setProperty("--content-slack", `${measured.slackY}px`);

            if (measured.fit !== "full") {
                content.dataset.fit = measured.fit;
            }

            if (abstractRow) {
                abstractRow.hidden = measured.abstractLines < 1;
                content.style.setProperty(
                    "--abstract-lines",
                    `${Math.max(1, measured.abstractLines)}`
                );
            }

            // Timeline mode (each row slides sideways)
            slidingRows.forEach((row, index) => {
                if (!followRows) {
                    row.style.removeProperty("--content-width");
                    row.style.removeProperty("--content-slack-x");
                    return;
                }

                const footprint = measured.rowWidths[index] + measured.paddingX * 2;
                row.style.setProperty("--content-width", `${footprint}px`);
                row.style.setProperty(
                    "--content-slack-x",
                    `${Math.max(0, measured.clientWidth - footprint)}px`
                );
            });
        };

        return scheduleLayoutJob({ prepare, read: measure, write: publish });
    }, [
        event.title,
        abstract,
        density,
        followHorizontal,
        followScroll,
        overlapping,
        showAbstract,
        showMeta,
        timeRange,
        layout.height,
        layout.left,
        layout.top,
        layout.width,
    ]);

    return (
        <GridEventCardLayer aria-hidden={crossfade === "out" || undefined} $crossfade={crossfade}>
            <GridEventCardSheet
                style={{
                    width: layout.width - 2 * BORDER_PX,
                    height: layout.height - 2 * BORDER_PX,
                }}
            >
                <GridEventCardContent
                    ref={contentRef}
                    $density={density}
                    $followHorizontal={followHorizontal}
                >
                    <GridEventCardTime $overlapping={overlapping} $withAbstract={showAbstract}>
                        {timeRange}
                    </GridEventCardTime>
                    <GridEventCardTitle $density={density}>{event.title}</GridEventCardTitle>
                    {showAbstract && <GridEventCardAbstract>{abstract}</GridEventCardAbstract>}
                </GridEventCardContent>
                {showMeta && (
                    <GridEventCardFooter
                        ref={footerRef}
                        $density={density}
                        $followHorizontal={followHorizontal}
                    >
                        <GridEventCardMeta>
                            <OverflowItemsComponent items={metaItems} managed />
                        </GridEventCardMeta>
                    </GridEventCardFooter>
                )}
            </GridEventCardSheet>
        </GridEventCardLayer>
    );
};

/** Memo card so it only re-renders when something actually changes */
const GridEventCardBody = memo(
    GridEventCardBodyView,
    ({ layout, ...rest }, next) => isSameBox(layout, next.layout) && hasSameValues(rest, next)
);

/** Util for grid card memo, re-render only when something actually changes */
const areSameCardProps = (previous: GridEventCardProps, next: GridEventCardProps) => {
    const { layout, collapsedBox, ghost, ...rest } = previous;

    return (
        isSameBox(layout, next.layout) &&
        isSameBox(collapsedBox, next.collapsedBox) &&
        isSameBox(ghost?.layout, next.ghost?.layout) &&
        ghost?.orientation === next.ghost?.orientation &&
        hasSameValues(rest, next)
    );
};

const GridEventCard = ({
    event,
    layout,
    collapsedBox,
    orientation,
    ghost,
    followScroll,
    overlapping,
    active,
    onHoverChange,
    onFocusChange,
}: GridEventCardProps) => {
    const location = useLocation();
    const timeRange = getGridEventTimeRange(event);
    const body = { event, followScroll, overlapping };

    return (
        <GridEventCardLink
            {...getEventLinkProps(event.id, location.search)}
            aria-label={`${timeRange} ${event.title}`}
            title={event.title}
            style={collapsedBox ?? layout}
            data-active={active || undefined}
            data-collapsing={collapsedBox ? true : undefined}
            {...GRID_FOLLOW_PROPS}
            inert={collapsedBox !== undefined}
            onMouseEnter={() => onHoverChange?.(true)}
            onMouseLeave={() => onHoverChange?.(false)}
            onFocus={(focusEvent) =>
                onFocusChange?.(focusEvent.currentTarget.matches(":focus-visible"))
            }
            onBlur={() => onFocusChange?.(false)}
            $trackColor={event.track.color}
        >
            {ghost && (
                <GridEventCardBody
                    key={ghost.orientation}
                    {...body}
                    layout={ghost.layout}
                    orientation={ghost.orientation}
                    crossfade="out"
                />
            )}
            <GridEventCardBody
                key={orientation}
                {...body}
                layout={layout}
                orientation={orientation}
                crossfade={ghost ? "in" : undefined}
            />
        </GridEventCardLink>
    );
};

export const GridEventCardComponent = memo(GridEventCard, areSameCardProps);
