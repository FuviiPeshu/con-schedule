import type { GridRoom } from "../../schedule.types";
import { ModalComponent } from "../Modal";
import { ModalPanel, ModalPanelDivider, ModalPanelHeader, ModalPanelMeta } from "../ModalPanel";
import { MultiSelectPanelComponent } from "../MultiSelect";
import { GridRoomsDialogBody } from "./GridRoomsDialog.styled";

export const GRID_ROOMS_DIALOG_ID = "grid-rooms-dialog";

interface GridRoomsDialogProps {
    open: boolean;
    onClose: () => void;
    rooms: readonly GridRoom[];
    visibleRooms: readonly string[];
    /** All visibleRooms that have events on the shown day */
    dayRooms: readonly string[];
    onVisibleRoomsChange: (visibleRooms: string[]) => void;
}

export const GridRoomsDialogComponent = ({
    open,
    onClose,
    rooms,
    visibleRooms,
    dayRooms,
    onVisibleRoomsChange,
}: GridRoomsDialogProps) => (
    <ModalComponent
        id={GRID_ROOMS_DIALOG_ID}
        open={open}
        label="Visible rooms"
        closeLabel="Close visible rooms"
        onClose={onClose}
    >
        <ModalPanel $maxWidth={560} $fillOnMobile>
            <ModalPanelHeader>
                <h2>Visible rooms</h2>
                <ModalPanelMeta>
                    <span>
                        {dayRooms.filter((room) => visibleRooms.includes(room)).length} of{" "}
                        {dayRooms.length} matching current filters
                    </span>
                    <span>{rooms.length} rooms overall</span>
                </ModalPanelMeta>
            </ModalPanelHeader>
            <ModalPanelDivider />
            <GridRoomsDialogBody>
                <MultiSelectPanelComponent
                    aria-label="Visible rooms"
                    options={rooms}
                    value={visibleRooms}
                    highlightedValues={dayRooms}
                    onChange={onVisibleRoomsChange}
                    searchable
                    showSelectAll
                    fill
                />
            </GridRoomsDialogBody>
        </ModalPanel>
    </ModalComponent>
);
