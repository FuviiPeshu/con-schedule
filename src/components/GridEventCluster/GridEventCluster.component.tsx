import { useMemo } from "react";

import { GridOrientation } from "../../schedule.types";
import { getGridClusterRects } from "../../utils/gridLayout.utils";
import type { GridEventCluster, GridEventLayout } from "../../utils/gridLayout.utils";
import { getGridEventGroupTimeRange } from "../../utils/scheduleEvents.utils";
import {
    GridEventClusterButton,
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
    orientation?: GridOrientation;
    active: boolean;
    expanded: boolean;
    controlsId: string;
    onOpen: (cluster: GridEventCluster) => void;
    onHoverChange: (highlighted: boolean) => void;
    onFocusChange: (highlighted: boolean) => void;
}

export const GridEventClusterComponent = ({
    cluster,
    layout,
    orientation = GridOrientation.Rooms,
    active,
    expanded,
    controlsId,
    onOpen,
    onHoverChange,
    onFocusChange,
}: GridEventClusterProps) => {
    const timeRange = getGridEventGroupTimeRange(cluster.events);
    const bars = useMemo(() => getGridClusterRects(cluster, orientation), [cluster, orientation]);
    const peak = cluster.events[0].laneCount; // most events running at once
    const compact = layout.width < 140 || layout.height < 76;

    return (
        <GridEventClusterFrame style={layout} data-active={active || undefined}>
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
            </GridEventClusterButton>
        </GridEventClusterFrame>
    );
};
