import { TfiClose } from "react-icons/tfi";

import { GridOrientation } from "../../schedule.types";
import type { GridRoom } from "../../schedule.types";
import {
    GridHiddenRoom,
    GridRoomControls,
    GridRoomControlsLabel,
    GridRoomHide,
} from "./GridView.styled";

interface GridHiddenRoomsProps {
    rooms: GridRoom[];
    orientation: GridOrientation;
    onShowRoom: (roomName: string) => void;
}

export const GridHiddenRoomsComponent = ({
    rooms,
    orientation,
    onShowRoom,
}: GridHiddenRoomsProps) =>
    rooms.length > 0 ? (
        <GridRoomControls
            aria-label={
                orientation === GridOrientation.Rooms ? "Hidden room columns" : "Hidden room rows"
            }
        >
            <GridRoomControlsLabel>Hidden rooms</GridRoomControlsLabel>
            {rooms.map((room) => (
                <GridHiddenRoom key={room.value} title={room.label}>
                    <span>{room.label}</span>
                    <GridRoomHide
                        variant="secondary"
                        size="s"
                        aria-label={`Show ${room.label}`}
                        title={`Show ${room.label}`}
                        onClick={() => onShowRoom(room.value)}
                    >
                        <TfiClose aria-hidden="true" focusable="false" />
                    </GridRoomHide>
                </GridHiddenRoom>
            ))}
        </GridRoomControls>
    ) : null;
