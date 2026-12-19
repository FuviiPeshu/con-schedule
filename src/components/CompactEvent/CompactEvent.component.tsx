import { useLocation } from "react-router-dom";

import type { EventSlot } from "../../api";
import { getEventLinkProps } from "../../utils/navigation.utils";
import { getEventMetaItems, getGridEventTimeRange } from "../../utils/scheduleEvents.utils";
import { GridEventCardTime } from "../GridEventCard/GridEventCard.styled";
import { OverflowItemsComponent } from "../OverflowItems";
import {
    CompactEventContent,
    CompactEventLink,
    CompactEventMeta,
    CompactEventRoom,
    CompactEventTitle,
} from "./CompactEvent.styled";

interface CompactEventProps {
    event: EventSlot;
}

export const CompactEventComponent = ({ event }: CompactEventProps) => {
    const location = useLocation();
    const metaItems = getEventMetaItems(event);

    return (
        <CompactEventLink
            {...getEventLinkProps(event.id, location.search)}
            $trackColor={event.track.color}
        >
            <CompactEventContent $density="full" $followHorizontal={false}>
                <GridEventCardTime $overlapping={false} $withAbstract={false}>
                    {getGridEventTimeRange(event)}
                </GridEventCardTime>
                <CompactEventTitle $density="full">{event.title}</CompactEventTitle>
                <CompactEventRoom>{event.room.name}</CompactEventRoom>
                <CompactEventMeta>
                    <OverflowItemsComponent items={metaItems} />
                </CompactEventMeta>
            </CompactEventContent>
        </CompactEventLink>
    );
};
