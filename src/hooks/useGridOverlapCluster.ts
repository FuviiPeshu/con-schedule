import { useCallback, useMemo } from "react";

import type { EventSlot } from "../api";
import { SCHEDULE_QUERY_KEYS } from "../configuration";
import { findGridCluster, getGridDisplayItems } from "../utils/gridLayout.utils";
import type { GridDisplayItem, GridEventCluster } from "../utils/gridLayout.utils";
import { getGridEvents } from "../utils/scheduleEvents.utils";

interface UseGridOverlapClusterParams {
    /** Any event id inside the requested cluster (received from search params) */
    eventId: string | null;
    /** Unfiltered events so shared link still resolves when rooms or filters hide the cluster */
    events: EventSlot[];
    activeDay: string;
    displayItems: GridDisplayItem[];
    updateSearchParams: (update: (params: URLSearchParams) => void) => void;
}

/** Resolves URL-requested overlap cluster */
export const useGridOverlapCluster = ({
    eventId,
    events,
    activeDay,
    displayItems,
    updateSearchParams,
}: UseGridOverlapClusterParams) => {
    const visibleCluster = useMemo(
        () => findGridCluster(displayItems, eventId),
        [eventId, displayItems]
    );
    const cluster = useMemo(
        () =>
            visibleCluster ??
            (eventId
                ? findGridCluster(getGridDisplayItems(getGridEvents(events, activeDay)), eventId)
                : null),
        [activeDay, eventId, events, visibleCluster]
    );

    const open = useCallback(
        (target: GridEventCluster) =>
            updateSearchParams((params) =>
                params.set(SCHEDULE_QUERY_KEYS.overlap, String(target.id))
            ),
        [updateSearchParams]
    );
    const close = useCallback(
        () => updateSearchParams((params) => params.delete(SCHEDULE_QUERY_KEYS.overlap)),
        [updateSearchParams]
    );
    const isOpen = (target: GridEventCluster) => target.id === visibleCluster?.id;

    return { cluster, isOpen, open, close };
};
