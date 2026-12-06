import { useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { TfiBackLeft } from "react-icons/tfi";

import { BackToScheduleLinkComponent } from "../../components/BackToScheduleLink";
import { ModalComponent } from "../../components/Modal";
import { useScrollPanel } from "../../components/ScrollToTopCorner";
import { useSchedule } from "../../hooks/useSchedule";
import { EventState } from "../../schedule.types";
import {
    formatEventDate,
    formatEventDateTooltip,
    formatEventDuration,
    formatEventTime,
    getEventState,
} from "../../utils/dateTime.utils";
import { getScheduleFilterLinkProps, getScheduleLinkProps } from "../../utils/navigation.utils";
import { readStoredScheduleView, resolveScheduleView } from "../../utils/scheduleView.utils";
import { renderEventHtml } from "../../utils/text.utils";
import {
    DetailsBodySection,
    DetailsHeader,
    DetailsHeaderBar,
    DetailsHeaderContent,
    DetailsHeaderTab,
    DetailsHeaderTabIcon,
    DetailsHeaderTopPanel,
    DetailsLayout,
    DetailsRail,
    DetailsTitle,
    DetailsWrapper,
    EventAbstract,
    EventFullscreenImage,
    EventImage,
    EventImageFrame,
    EventRecordLabel,
    FilterLink,
    InfoBlock,
    InfoBlockGrid,
    InfoLabel,
    InfoValue,
    MetaList,
    MetaPanel,
    Panel,
    SpeakerList,
    StatusPill,
    Tag,
    TagLink,
    TrackMark,
} from "./EventDetailsPage.styled";

interface ImageOrientationState {
    image: string;
    portrait: boolean;
}

export const EventDetailsPage = () => {
    const [imageOpen, setImageOpen] = useState(false);
    const [imageOrientation, setImageOrientation] = useState<ImageOrientationState | null>(null);

    const { eventId } = useParams<{ eventId: string }>();
    const location = useLocation();
    const scheduleLinkProps = getScheduleLinkProps(location.state, location.search, "?page=1");
    const scheduleView = useMemo(
        () =>
            resolveScheduleView({
                searchParams: new URLSearchParams(location.search),
                reset: false,
                storedView: readStoredScheduleView(),
            }),
        [location.search]
    );
    const { data, isLoading } = useSchedule();
    const registerScrollPanel = useScrollPanel();

    const event = data?.events.find((candidate) => String(candidate.id) === eventId);
    const imageUrl = event?.image ?? "";
    const portraitImage =
        imageUrl !== "" && imageOrientation?.image === imageUrl && imageOrientation.portrait;
    const eventState = event ? getEventState(event.start, event.end) : EventState.Unknown;

    const getFilterLinkProps = (filter: "room" | "tag" | "speaker", value: string) =>
        getScheduleFilterLinkProps({
            view: scheduleView,
            filter,
            value,
            dayKey: event?.dayKey ?? "",
        });

    const handleImageLoad = (loadEvent: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const { naturalWidth, naturalHeight } = loadEvent.currentTarget;

        if (naturalWidth > 0 && naturalHeight > 0) {
            setImageOrientation({
                image: imageUrl,
                portrait: naturalWidth <= naturalHeight,
            });
        }
    };

    return isLoading ? (
        <Panel $loading>Loading event data...</Panel>
    ) : (
        <Panel ref={registerScrollPanel}>
            {event ? (
                <DetailsWrapper>
                    <DetailsHeader>
                        {imageUrl && (
                            <EventImageFrame
                                type="button"
                                aria-label={`Open full-screen image for ${event.title}`}
                                aria-haspopup="dialog"
                                aria-controls="event-image-dialog"
                                onClick={() => setImageOpen(true)}
                                $portrait={portraitImage}
                            >
                                <EventImage
                                    src={imageUrl}
                                    alt=""
                                    onLoad={handleImageLoad}
                                    $portrait={portraitImage}
                                />
                            </EventImageFrame>
                        )}
                        <DetailsHeaderTopPanel>
                            <DetailsHeaderTab {...scheduleLinkProps} variant="primary" size="l">
                                <DetailsHeaderTabIcon aria-hidden="true">
                                    <TfiBackLeft aria-hidden="true" focusable="false" />
                                </DetailsHeaderTabIcon>
                                Back to schedule
                            </DetailsHeaderTab>
                            <DetailsHeaderBar>
                                <EventRecordLabel>{event.code}</EventRecordLabel>
                                <StatusPill $state={eventState}>
                                    {eventState === EventState.Live ? "Live now" : eventState}
                                </StatusPill>
                            </DetailsHeaderBar>
                        </DetailsHeaderTopPanel>
                        <DetailsHeaderContent
                            $trackColor={event.track.color}
                            $hasImage={Boolean(imageUrl)}
                        >
                            <DetailsTitle>{event.title}</DetailsTitle>
                            <EventAbstract>
                                {renderEventHtml(event.abstract || "No event abstract available.")}
                            </EventAbstract>
                        </DetailsHeaderContent>
                    </DetailsHeader>
                    {imageUrl && (
                        <ModalComponent
                            open={imageOpen}
                            onClose={() => setImageOpen(false)}
                            id="event-image-dialog"
                            label={`${event.title} image viewer`}
                            closeLabel="Close image"
                        >
                            <EventFullscreenImage
                                src={imageUrl}
                                alt={`${event.title} event image`}
                            />
                        </ModalComponent>
                    )}

                    <InfoBlockGrid>
                        <InfoBlock>
                            <InfoLabel>Start</InfoLabel>
                            {event.start ? (
                                <>
                                    <InfoValue title={formatEventDateTooltip(event.start)}>
                                        {formatEventDate(event.start)}
                                    </InfoValue>
                                    <InfoValue>{formatEventTime(event.start)}</InfoValue>
                                </>
                            ) : (
                                <InfoValue>Unscheduled</InfoValue>
                            )}
                        </InfoBlock>
                        <InfoBlock>
                            <InfoLabel>End</InfoLabel>
                            {event.end ? (
                                <>
                                    <InfoValue title={formatEventDateTooltip(event.end)}>
                                        {formatEventDate(event.end)}
                                    </InfoValue>
                                    <InfoValue>{formatEventTime(event.end)}</InfoValue>
                                </>
                            ) : (
                                <InfoValue>Open window</InfoValue>
                            )}
                        </InfoBlock>
                        <InfoBlock>
                            <InfoLabel>Duration</InfoLabel>
                            <InfoValue>
                                {event.duration ? formatEventDuration(event.duration) : "Unknown"}
                            </InfoValue>
                        </InfoBlock>
                        <InfoBlock>
                            <InfoLabel>Location</InfoLabel>
                            <InfoValue>
                                <FilterLink {...getFilterLinkProps("room", event.room.name)}>
                                    {event.room.name}
                                </FilterLink>
                            </InfoValue>
                        </InfoBlock>
                    </InfoBlockGrid>

                    <DetailsLayout>
                        <DetailsBodySection>
                            <InfoLabel>Description</InfoLabel>
                            {renderEventHtml(
                                event.description || event.abstract || "No description available."
                            )}
                        </DetailsBodySection>
                        <DetailsRail>
                            {event.speakers.length > 0 && (
                                <MetaPanel>
                                    <InfoLabel>Speakers</InfoLabel>
                                    <SpeakerList>
                                        {event.speakers.map((speaker) => (
                                            <li key={speaker.code}>
                                                <FilterLink
                                                    {...getFilterLinkProps("speaker", speaker.code)}
                                                >
                                                    {speaker.name}
                                                </FilterLink>
                                            </li>
                                        ))}
                                    </SpeakerList>
                                </MetaPanel>
                            )}
                            <MetaPanel>
                                <InfoLabel>Track</InfoLabel>
                                <InfoValue>
                                    <TrackMark aria-hidden="true" $trackColor={event.track.color} />
                                    {event.track.name}
                                </InfoValue>
                            </MetaPanel>
                            <MetaPanel>
                                <InfoLabel>Tags</InfoLabel>
                                {event.tags.length > 0 ? (
                                    <MetaList>
                                        {event.tags.map((tag) => (
                                            <Tag key={tag.id}>
                                                <TagLink {...getFilterLinkProps("tag", tag.tag)}>
                                                    {tag.tag}
                                                </TagLink>
                                            </Tag>
                                        ))}
                                    </MetaList>
                                ) : (
                                    <InfoValue>No tags assigned</InfoValue>
                                )}
                            </MetaPanel>
                            <MetaPanel>
                                <InfoLabel>Type</InfoLabel>
                                <InfoValue>{event.submission_type}</InfoValue>
                            </MetaPanel>
                        </DetailsRail>
                    </DetailsLayout>
                </DetailsWrapper>
            ) : (
                <>
                    <DetailsBodySection>
                        <InfoLabel>Record unavailable</InfoLabel>
                        <p>Event not found...</p>
                    </DetailsBodySection>
                    <BackToScheduleLinkComponent fallbackSearch="?page=1" variant="simple" />
                </>
            )}
        </Panel>
    );
};
