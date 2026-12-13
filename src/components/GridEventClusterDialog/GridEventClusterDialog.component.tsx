import { MODAL_ANIMATION_MS } from "../../configuration";
import { usePresence } from "../../hooks/usePresence";
import { THEME } from "../../styles/theme";
import { prefersReducedMotion } from "../../utils/dom.utils";
import type { GridEventCluster } from "../../utils/gridLayout.utils";
import { getGridEventGroupTimeRange } from "../../utils/scheduleEvents.utils";
import { EventCardComponent } from "../EventCard";
import { ModalComponent } from "../Modal";
import { ModalPanelDivider, ModalPanelHeader, ModalPanelMeta } from "../ModalPanel";
import { MorphFrameComponent } from "../MorphFrame";
import {
    GridEventClusterDialogList,
    GridEventClusterDialogListWrapper,
} from "./GridEventClusterDialog.styled";

export const GRID_EVENT_CLUSTER_DIALOG_ID = "grid-event-cluster-dialog";
const MAX_FRAME_WIDTH = 880;

interface GridEventClusterDialogProps {
    cluster: GridEventCluster | null;
    onClose: () => void;
}

export const GridEventClusterDialogComponent = ({
    cluster,
    onClose,
}: GridEventClusterDialogProps) => {
    const { value: shownCluster, exiting } = usePresence(
        cluster,
        prefersReducedMotion() ? 0 : MODAL_ANIMATION_MS
    );

    const countLabel = shownCluster ? `${shownCluster.events.length} overlapping events` : "";

    return (
        <ModalComponent
            id={GRID_EVENT_CLUSTER_DIALOG_ID}
            open={shownCluster !== null}
            label={countLabel}
            closeLabel="Close overlapping events"
            onClose={() => !exiting && onClose()}
            fadeMs={MODAL_ANIMATION_MS}
            closing={exiting}
        >
            {shownCluster && (
                <MorphFrameComponent
                    key={shownCluster.id}
                    maxWidth={MAX_FRAME_WIDTH}
                    frameBackgroundColor={THEME.primary}
                    closing={exiting}
                >
                    <ModalPanelHeader>
                        <h2>{countLabel}</h2>
                        <ModalPanelMeta>
                            <span>{getGridEventGroupTimeRange(shownCluster.events)}</span>
                            <span>{shownCluster.events[0].event.room.name}</span>
                        </ModalPanelMeta>
                    </ModalPanelHeader>
                    <ModalPanelDivider />
                    <GridEventClusterDialogListWrapper>
                        <GridEventClusterDialogList>
                            {shownCluster.events.map(({ event }) => (
                                <EventCardComponent key={event.id} event={event} />
                            ))}
                        </GridEventClusterDialogList>
                    </GridEventClusterDialogListWrapper>
                </MorphFrameComponent>
            )}
        </ModalComponent>
    );
};
