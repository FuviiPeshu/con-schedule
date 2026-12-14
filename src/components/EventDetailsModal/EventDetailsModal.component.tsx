import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { TfiBackLeft } from "react-icons/tfi";

import { MODAL_ANIMATION_MS } from "../../configuration";
import { usePresence } from "../../hooks/usePresence";
import { useSchedule } from "../../hooks/useSchedule";
import { EventState } from "../../schedule.types";
import {
    formatEventDate,
    formatEventDateTooltip,
    formatEventDuration,
    formatEventTime,
    getEventState,
} from "../../utils/dateTime.utils";
import { isPlainClick, prefersReducedMotion } from "../../utils/dom.utils";
import {
    getScheduleBehindEvent,
    getScheduleFilterLinkProps,
    getScheduleLinkProps,
    isOpenedFromSchedule,
} from "../../utils/navigation.utils";
import { readStoredScheduleView, resolveScheduleView } from "../../utils/scheduleView.utils";
import { renderEventHtml } from "../../utils/text.utils";
import { BackToScheduleLinkComponent } from "../BackToScheduleLink";
import { ModalComponent } from "../Modal";
import { MorphFrameComponent } from "../MorphFrame";
import {
    DetailsBodySection,
    DetailsHeader,
    DetailsHeaderBar,
    DetailsHeaderContent,
    DetailsHeaderTab,
    DetailsHeaderTabIcon,
    DetailsHeaderTopPanel,
    DetailsImageArea,
    DetailsLayout,
    DetailsRail,
    DetailsTitle,
    DetailsWrapper,
    EventAbstract,
    EventImage,
    EventImageFrame,
    FilterLink,
    HeaderBarItem,
    HeaderBarItemLabel,
    HeaderBarItemValue,
    HeaderBarStatus,
    ImageCorner,
    InfoBlock,
    InfoBlockGrid,
    InfoLabel,
    InfoValue,
    MetaItem,
    MetaList,
    MetaPanel,
    ModalStatus,
    Panel,
    StatusValue,
    TrackLink,
} from "./EventDetailsModal.styled";
import { EVENT_IMAGE_DIALOG_ID, EventImageViewer } from "./EventImageViewer.component";

interface ImageOrientationState {
    image: string;
    portrait: boolean;
}

interface EventDetailsModalProps {
    eventId: string;
    closing?: boolean;
}

const MAX_FRAME_WIDTH = 1400;
const IMAGE_CORNERS = ["tr", "bl"] as const;

export const EventDetailsModal = ({ eventId, closing = false }: EventDetailsModalProps) => {
    const [imageOpen, setImageOpen] = useState(false);
    const [imageOrientation, setImageOrientation] = useState<ImageOrientationState | null>(null);

    const location = useLocation();
    const navigate = useNavigate();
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

    const event = data?.events.find((candidate) => String(candidate.id) === eventId);
    const imageUrl = event?.image ?? "";
    const portraitImage =
        imageUrl !== "" && imageOrientation?.image === imageUrl && imageOrientation.portrait;
    const eventState = event ? getEventState(event.start, event.end) : EventState.Unknown;
    const { value: viewerImage, exiting: viewerClosing } = usePresence(
        imageOpen && imageUrl ? imageUrl : null,
        prefersReducedMotion() ? 0 : MODAL_ANIMATION_MS
    );

    const closeToSchedule = () => {
        if (closing) {
            return; // already on its way out
        }

        if (isOpenedFromSchedule(location.state)) {
            navigate(-1); // schedule is the previous entry
            return;
        }

        const { pathname, search, state } = getScheduleBehindEvent(location);
        navigate({ pathname, search }, { state, replace: true });
    };

    const handleBackClick = (clickEvent: MouseEvent<HTMLAnchorElement>) => {
        if (isPlainClick(clickEvent)) {
            clickEvent.preventDefault(); // don't add history entry
            closeToSchedule();
        }
    };

    const getFilterLinkProps = (filter: "room" | "tag" | "speaker" | "track", value: string) =>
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

    return (
        <ModalComponent
            onClose={closeToSchedule}
            fadeMs={MODAL_ANIMATION_MS}
            closing={closing}
            label={event ? `${event.title} details` : "Event details"}
            showCloseButton={false}
            open
        >
            <MorphFrameComponent maxWidth={MAX_FRAME_WIDTH} ready={!isLoading} closing={closing}>
                {isLoading ? (
                    <Panel>
                        <ModalStatus>Loading event data...</ModalStatus>
                    </Panel>
                ) : (
                    <>
                        {event && (
                            <DetailsHeaderTopPanel>
                                <DetailsHeaderTab
                                    {...scheduleLinkProps}
                                    variant="primary"
                                    size="l"
                                    onClick={handleBackClick}
                                    data-morph-tab
                                >
                                    <DetailsHeaderTabIcon aria-hidden="true">
                                        <TfiBackLeft aria-hidden="true" focusable="false" />
                                    </DetailsHeaderTabIcon>
                                    Back to schedule
                                </DetailsHeaderTab>
                                <DetailsHeaderBar>
                                    <HeaderBarItem>
                                        <HeaderBarItemLabel>Event record</HeaderBarItemLabel>
                                        <HeaderBarItemValue>{event.code}</HeaderBarItemValue>
                                    </HeaderBarItem>
                                    <HeaderBarStatus>
                                        <HeaderBarItemLabel>Status</HeaderBarItemLabel>
                                        <StatusValue $state={eventState}>{eventState}</StatusValue>
                                    </HeaderBarStatus>
                                </DetailsHeaderBar>
                            </DetailsHeaderTopPanel>
                        )}
                        <Panel>
                            {event ? (
                                <DetailsWrapper>
                                    <DetailsHeader>
                                        <DetailsImageArea>
                                            {imageUrl && (
                                                <EventImageFrame
                                                    type="button"
                                                    aria-label={`Open full-screen image for ${event.title}`}
                                                    aria-haspopup="dialog"
                                                    aria-controls={EVENT_IMAGE_DIALOG_ID}
                                                    onClick={() => setImageOpen(true)}
                                                    data-morph-origin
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
                                            {IMAGE_CORNERS.map((corner) => (
                                                <ImageCorner
                                                    key={corner}
                                                    data-corner={corner}
                                                    data-hidden={viewerImage !== null || undefined}
                                                    $trackColor={event.track.color}
                                                />
                                            ))}
                                            <DetailsHeaderContent $hasImage={Boolean(imageUrl)}>
                                                <DetailsTitle>{event.title}</DetailsTitle>
                                                <EventAbstract>
                                                    {renderEventHtml(
                                                        event.abstract ||
                                                            "No event abstract available."
                                                    )}
                                                </EventAbstract>
                                            </DetailsHeaderContent>
                                        </DetailsImageArea>
                                    </DetailsHeader>
                                    {imageUrl && (
                                        <EventImageViewer
                                            imageUrl={viewerImage}
                                            closing={viewerClosing}
                                            onClose={() => setImageOpen(false)}
                                            title={event.title}
                                            trackColor={event.track.color}
                                        />
                                    )}

                                    <InfoBlockGrid>
                                        <InfoBlock>
                                            <InfoLabel>Start</InfoLabel>
                                            {event.start ? (
                                                <>
                                                    <InfoValue
                                                        title={formatEventDateTooltip(event.start)}
                                                    >
                                                        {formatEventDate(event.start)}
                                                    </InfoValue>
                                                    <InfoValue>
                                                        {formatEventTime(event.start)}
                                                    </InfoValue>
                                                </>
                                            ) : (
                                                <InfoValue>Unscheduled</InfoValue>
                                            )}
                                        </InfoBlock>
                                        <InfoBlock>
                                            <InfoLabel>End</InfoLabel>
                                            {event.end ? (
                                                <>
                                                    <InfoValue
                                                        title={formatEventDateTooltip(event.end)}
                                                    >
                                                        {formatEventDate(event.end)}
                                                    </InfoValue>
                                                    <InfoValue>
                                                        {formatEventTime(event.end)}
                                                    </InfoValue>
                                                </>
                                            ) : (
                                                <InfoValue>Open window</InfoValue>
                                            )}
                                        </InfoBlock>
                                        <InfoBlock>
                                            <InfoLabel>Duration</InfoLabel>
                                            <InfoValue>
                                                {event.duration
                                                    ? formatEventDuration(event.duration)
                                                    : "Unknown"}
                                            </InfoValue>
                                        </InfoBlock>
                                        <InfoBlock>
                                            <InfoLabel>Location</InfoLabel>
                                            <InfoValue>
                                                <FilterLink
                                                    {...getFilterLinkProps("room", event.room.name)}
                                                >
                                                    {event.room.name}
                                                </FilterLink>
                                            </InfoValue>
                                        </InfoBlock>
                                    </InfoBlockGrid>

                                    <DetailsLayout>
                                        <DetailsBodySection>
                                            <InfoLabel>Description</InfoLabel>
                                            {renderEventHtml(
                                                event.description ||
                                                    event.abstract ||
                                                    "No description available."
                                            )}
                                        </DetailsBodySection>
                                        <DetailsRail>
                                            {event.speakers.length > 0 && (
                                                <MetaPanel>
                                                    <InfoLabel>Speakers</InfoLabel>
                                                    <MetaList>
                                                        {event.speakers.map((speaker) => (
                                                            <MetaItem key={speaker.code}>
                                                                <FilterLink
                                                                    {...getFilterLinkProps(
                                                                        "speaker",
                                                                        speaker.code
                                                                    )}
                                                                >
                                                                    {speaker.name}
                                                                </FilterLink>
                                                            </MetaItem>
                                                        ))}
                                                    </MetaList>
                                                </MetaPanel>
                                            )}
                                            <MetaPanel>
                                                <InfoLabel>Track</InfoLabel>
                                                <InfoValue>
                                                    <TrackLink
                                                        {...getFilterLinkProps(
                                                            "track",
                                                            String(event.track.id)
                                                        )}
                                                        $trackColor={event.track.color}
                                                    >
                                                        {event.track.name}
                                                    </TrackLink>
                                                </InfoValue>
                                            </MetaPanel>
                                            <MetaPanel>
                                                <InfoLabel>Tags</InfoLabel>
                                                {event.tags.length > 0 ? (
                                                    <MetaList>
                                                        {event.tags.map((tag) => (
                                                            <MetaItem key={tag.id}>
                                                                <FilterLink
                                                                    {...getFilterLinkProps(
                                                                        "tag",
                                                                        tag.tag
                                                                    )}
                                                                >
                                                                    {tag.tag}
                                                                </FilterLink>
                                                            </MetaItem>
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
                                    <BackToScheduleLinkComponent
                                        fallbackSearch="?page=1"
                                        variant="simple"
                                    />
                                </>
                            )}
                        </Panel>
                    </>
                )}
            </MorphFrameComponent>
        </ModalComponent>
    );
};
