import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import type { EventSlot } from "../../api";
import { GridOrientation } from "../../schedule.types";
import type { GridEventLayout } from "../../utils/gridLayout.utils";
import { scheduleLayoutJob } from "../../utils/layoutBatch.utils";
import { getEventLinkProps } from "../../utils/navigation.utils";
import { getGridEventTimeRange } from "../../utils/scheduleEvents.utils";
import {
    GridEventCardAbstract,
    GridEventCardContent,
    GridEventCardLink,
    GridEventCardTime,
    GridEventCardTitle,
} from "./GridEventCard.styled";
import type { GridEventCardDensity } from "./GridEventCard.styled";

interface GridEventCardProps {
    event: EventSlot;
    layout: GridEventLayout;
    orientation: GridOrientation;
    followScroll: boolean;
    overlapping: boolean;
    active: boolean;
    onHoverChange?: (active: boolean) => void;
    onFocusChange?: (active: boolean) => void;
}

const STICKY_CONTENT_MIN_HEIGHT = 160;
const STICKY_CONTENT_MIN_WIDTH = 240;
const LINE_HEIGHT_ROUNDING_TOLERANCE_PX = 0.2; // tolerance for minor differences between computed line-height and measured row height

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

export const GridEventCardComponent = ({
    event,
    layout,
    orientation,
    followScroll,
    overlapping,
    active,
    onHoverChange,
    onFocusChange,
}: GridEventCardProps) => {
    const location = useLocation();
    const contentRef = useRef<HTMLDivElement>(null);

    const density = getDensity(layout);
    const timeRange = getGridEventTimeRange(event);
    const followHorizontal = followScroll && orientation === GridOrientation.Times;
    const abstract = event.raw_abstract || event.raw_description;
    const showAbstract = density !== "micro" && Boolean(abstract);

    /**
     * Measures the card and shares results to the styles:
     * - how many whole abstract lines fit under the always complete time and title
     * - whether the content fits, is cut (spaced out evenly) or overflows (scrolls)
     * - where the card sits and how much free room it has so its text can follow the scroll if enabled
     * Cards are measured together (use layoutBatch via scheduleLayoutJob).
     */
    useLayoutEffect(() => {
        const content = contentRef.current;
        const card = content?.parentElement;

        if (!content || !card) {
            return;
        }

        const rows = Array.from(content.children, (row) => row as HTMLElement);
        const abstractRow = showAbstract ? rows[2] : undefined;
        const slideVertically = followScroll && layout.height >= STICKY_CONTENT_MIN_HEIGHT;
        const followRows = followHorizontal && layout.width >= STICKY_CONTENT_MIN_WIDTH;

        // Layout with whole abstract which shrinks to the available space under the title
        const prepare = () => {
            delete content.dataset.fit;

            if (abstractRow) {
                content.style.setProperty("--abstract-lines", `${Number.MAX_SAFE_INTEGER}`);
                abstractRow.hidden = false;
            }
        };

        // Reads every size or null when the card has no layout (e.g. hidden)
        const measure = () => {
            const { clientHeight, clientLeft, clientTop, clientWidth } = card;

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

            return {
                clientLeft,
                clientTop,
                clientWidth,
                fit,
                abstractLines,
                slackY: slideVertically && fit === "full" ? freeHeight : 0,
                paddingX: followRows
                    ? Number.parseFloat(getComputedStyle(content).paddingLeft) || 0
                    : 0,
                rowWidths: followRows ? rows.map((row) => row.offsetWidth) : [],
            };
        };

        // Shares measurements to styles
        const publish = (measured: ReturnType<typeof measure>) => {
            if (!measured) {
                content.style.removeProperty("--abstract-lines");
                return;
            }

            content.style.setProperty("--card-top", `${layout.top + measured.clientTop}px`);
            content.style.setProperty("--card-left", `${layout.left + measured.clientLeft}px`);
            content.style.setProperty("--content-slack", `${measured.slackY}px`);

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
            rows.forEach((row, index) => {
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
        timeRange,
        layout.height,
        layout.left,
        layout.top,
        layout.width,
    ]);

    return (
        <GridEventCardLink
            {...getEventLinkProps(event.id, location.search)}
            aria-label={`${timeRange} ${event.title}`}
            title={event.title}
            style={layout}
            data-active={active || undefined}
            onMouseEnter={() => onHoverChange?.(true)}
            onMouseLeave={() => onHoverChange?.(false)}
            onFocus={(focusEvent) =>
                onFocusChange?.(focusEvent.currentTarget.matches(":focus-visible"))
            }
            onBlur={() => onFocusChange?.(false)}
            $trackColor={event.track.color}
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
        </GridEventCardLink>
    );
};
