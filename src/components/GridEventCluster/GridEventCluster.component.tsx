import { useMemo } from "react";

import { GridOrientation } from "../../schedule.types";
import type { Crossfade } from "../../styles/mixins";
import { getGridClusterRects } from "../../utils/gridLayout.utils";
import type {
    GridEventCluster,
    GridEventLayout,
    GridItemGhost,
} from "../../utils/gridLayout.utils";
import { getGridEventGroupTimeRange } from "../../utils/scheduleEvents.utils";
import {
    GridEventClusterButton,
    GridEventClusterContent,
    GridEventClusterCount,
    GridEventClusterFrame,
    GridEventClusterLabel,
    GridEventClusterMap,
    GridEventClusterPeak,
    GridEventClusterTime,
} from "./GridEventCluster.styled";

interface GridEventClusterProps {
    cluster: GridEventCluster;
    layout: GridEventLayout;
    collapsedBox?: GridEventLayout;
    orientation?: GridOrientation;
    /** Previous look kept for transition */
    ghost?: GridItemGhost;
    active: boolean;
    expanded: boolean;
    controlsId: string;
    onOpen: (cluster: GridEventCluster) => void;
    onHoverChange: (highlighted: boolean) => void;
    onFocusChange: (highlighted: boolean) => void;
}

interface GridEventClusterBodyProps {
    cluster: GridEventCluster;
    layout: GridEventLayout;
    orientation: GridOrientation;
    crossfade?: Crossfade;
}

const GridEventClusterBody = ({
    cluster,
    layout,
    orientation,
    crossfade,
}: GridEventClusterBodyProps) => {
    const timeRange = getGridEventGroupTimeRange(cluster.events);
    const bars = useMemo(() => getGridClusterRects(cluster, orientation), [cluster, orientation]);
    const peak = cluster.events[0].laneCount; // most events running at once
    const compact = layout.width < 140 || layout.height < 76;

    return (
        <GridEventClusterContent
            aria-hidden={crossfade === "out" || undefined}
            $crossfade={crossfade}
        >
            <GridEventClusterMap
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
            >
                {bars.map(({ id, color, x, y, width, height }) => (
                    <rect key={id} x={x} y={y} width={width} height={height} fill={color} />
                ))}
            </GridEventClusterMap>
            <GridEventClusterCount>{cluster.events.length}</GridEventClusterCount>
            <GridEventClusterLabel>events overlap</GridEventClusterLabel>
            {!compact && <GridEventClusterTime>{timeRange}</GridEventClusterTime>}
            {!compact && <GridEventClusterPeak>up to {peak} at once</GridEventClusterPeak>}
        </GridEventClusterContent>
    );
};

export const GridEventClusterComponent = ({
    cluster,
    layout,
    collapsedBox,
    orientation = GridOrientation.Rooms,
    ghost,
    active,
    expanded,
    controlsId,
    onOpen,
    onHoverChange,
    onFocusChange,
}: GridEventClusterProps) => {
    const timeRange = getGridEventGroupTimeRange(cluster.events);

    return (
        <GridEventClusterFrame
            style={collapsedBox ?? layout}
            data-active={active || undefined}
            data-collapsing={collapsedBox ? true : undefined}
            inert={collapsedBox !== undefined}
        >
            <GridEventClusterButton
                type="button"
                aria-label={`${cluster.events.length} overlapping events, ${timeRange}`}
                aria-expanded={expanded}
                aria-controls={controlsId}
                onMouseEnter={() => onHoverChange(true)}
                onMouseLeave={() => onHoverChange(false)}
                onFocus={(focusEvent) =>
                    onFocusChange(focusEvent.currentTarget.matches(":focus-visible"))
                }
                onBlur={() => onFocusChange(false)}
                onClick={() => onOpen(cluster)}
                data-morph-origin
            >
                {ghost && (
                    <GridEventClusterBody
                        key={ghost.orientation}
                        cluster={cluster}
                        layout={ghost.layout}
                        orientation={ghost.orientation}
                        crossfade="out"
                    />
                )}
                <GridEventClusterBody
                    key={orientation}
                    cluster={cluster}
                    layout={layout}
                    orientation={orientation}
                    crossfade={ghost ? "in" : undefined}
                />
            </GridEventClusterButton>
        </GridEventClusterFrame>
    );
};
