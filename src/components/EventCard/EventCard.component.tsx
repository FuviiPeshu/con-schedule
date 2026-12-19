import { useLocation } from "react-router-dom";
import { TfiMore } from "react-icons/tfi";

import type { EventSlot } from "../../api";
import { formatEventDuration, formatEventStart, formatEventTime } from "../../utils/dateTime.utils";
import { getEventLinkProps } from "../../utils/navigation.utils";
import { getEventMetaItems } from "../../utils/scheduleEvents.utils";
import { OverflowItemsComponent } from "../OverflowItems";
import {
    CardArrow,
    CardArrowIcon,
    CardArrowLabel,
    CardContent,
    CardMeta,
    Description,
    Duration,
    EventCardLink,
    Location,
    TimeBlock,
    TimeEnd,
    TimeStart,
    Title,
    TitleRow,
} from "./EventCard.styled";

interface EventCardProps {
    event: EventSlot;
}

export const EventCardComponent = ({ event }: EventCardProps) => {
    const location = useLocation();
    const metaItems = [
        ...getEventMetaItems(event),
        ...(event.submission_type
            ? [{ key: "type", label: event.submission_type, group: "type" }]
            : []),
    ];

    return (
        <EventCardLink
            {...getEventLinkProps(event.id, location.search)}
            $trackColor={event.track.color}
        >
            <TimeBlock>
                <TimeStart>{formatEventStart(event.start)}</TimeStart>
                <TimeEnd>{event.end ? `to ${formatEventTime(event.end)}` : "Open window"}</TimeEnd>
                {event.duration > 0 && <Duration>({formatEventDuration(event.duration)})</Duration>}
            </TimeBlock>
            <CardContent>
                <TitleRow>
                    <Title>{event.title}</Title>
                    <Location title={event.room.name}>{event.room.name}</Location>
                </TitleRow>
                <Description>
                    {event.raw_abstract || event.raw_description || "No description available."}
                </Description>
            </CardContent>
            <CardMeta>
                <OverflowItemsComponent items={metaItems} />
            </CardMeta>
            <CardArrow aria-hidden="true">
                <CardArrowLabel>Inspect</CardArrowLabel>
                <CardArrowIcon>
                    <TfiMore aria-hidden="true" focusable="false" />
                </CardArrowIcon>
            </CardArrow>
        </EventCardLink>
    );
};
