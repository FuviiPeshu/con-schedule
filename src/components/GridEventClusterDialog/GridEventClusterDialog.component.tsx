import type { GridEventCluster } from "../../utils/gridLayout.utils";
import { getGridEventGroupTimeRange } from "../../utils/scheduleEvents.utils";
import { EventCardComponent } from "../EventCard";
import { ModalComponent } from "../Modal";
import { ModalPanel, ModalPanelDivider, ModalPanelHeader, ModalPanelMeta } from "../ModalPanel";
import {
    GridEventClusterDialogList,
    GridEventClusterDialogListWrapper,
} from "./GridEventClusterDialog.styled";

export const gridEventClusterDialogId = "grid-event-cluster-dialog";

interface GridEventClusterDialogProps {
    cluster: GridEventCluster | null;
    onClose: () => void;
}

export const GridEventClusterDialogComponent = ({
    cluster,
    onClose,
}: GridEventClusterDialogProps) => {
    const countLabel = cluster ? `${cluster.events.length} overlapping events` : "";

    return (
        <ModalComponent
            id={gridEventClusterDialogId}
            open={cluster !== null}
            label={countLabel}
            closeLabel="Close overlapping events"
            onClose={onClose}
        >
            {cluster && (
                <ModalPanel $fillOnMobile>
                    <ModalPanelHeader>
                        <h2>{countLabel}</h2>
                        <ModalPanelMeta>
                            <span>{getGridEventGroupTimeRange(cluster.events)}</span>
                            <span>{cluster.events[0].event.room.name}</span>
                        </ModalPanelMeta>
                    </ModalPanelHeader>
                    <ModalPanelDivider />
                    <GridEventClusterDialogListWrapper>
                        <GridEventClusterDialogList>
                            {cluster.events.map(({ event }) => (
                                <EventCardComponent key={event.id} event={event} />
                            ))}
                        </GridEventClusterDialogList>
                    </GridEventClusterDialogListWrapper>
                </ModalPanel>
            )}
        </ModalComponent>
    );
};
