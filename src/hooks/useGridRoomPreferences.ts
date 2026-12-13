import { useCallback, useMemo, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import { STORAGE_KEYS } from "../utils/storage.utils";
import { usePersistedState } from "./usePersistedState";

export const ROOM_WIDTH_MIN = 160;
export const ROOM_WIDTH_MAX = 560;
export const ROOM_WIDTH_STEP = 10;

const clampRoomWidth = (width: number) => Math.min(ROOM_WIDTH_MAX, Math.max(ROOM_WIDTH_MIN, width));

/** Maps a resize-handle key press to the new column width, or null for unrelated keys */
const getKeyboardResizeWidth = (key: string, width: number): number | null => {
    switch (key) {
        case "ArrowLeft":
            return width - ROOM_WIDTH_STEP;
        case "ArrowRight":
            return width + ROOM_WIDTH_STEP;
        case "Home":
            return ROOM_WIDTH_MIN;
        case "End":
            return ROOM_WIDTH_MAX;
        default:
            return null;
    }
};

const parseHiddenRooms = (stored: unknown): string[] =>
    Array.isArray(stored) ? stored.filter((room): room is string => typeof room === "string") : [];

const parseRoomWidths = (stored: unknown): Record<string, number> => {
    if (typeof stored !== "object" || stored === null || Array.isArray(stored)) {
        return {};
    }

    return Object.fromEntries(
        Object.entries(stored).flatMap(([roomName, width]) =>
            typeof width === "number" && Number.isFinite(width)
                ? [[roomName, clampRoomWidth(width)]]
                : []
        )
    );
};

type RoomResizeGesture = {
    roomName: string;
    pointerId: number;
    startX: number;
    startWidth: number;
};

/** Persisted per-room grid preferences: which rooms are hidden and how wide each column is */
export const useGridRoomPreferences = () => {
    const [hiddenRooms, setHiddenRooms] = usePersistedState(
        STORAGE_KEYS.gridHiddenRooms,
        parseHiddenRooms
    );
    const [roomWidthOverrides, setRoomWidthOverrides] = usePersistedState(
        STORAGE_KEYS.gridRoomWidths,
        parseRoomWidths
    );
    const hiddenRoomSet = useMemo(() => new Set(hiddenRooms), [hiddenRooms]);
    const resizeRef = useRef<RoomResizeGesture | null>(null);

    const toggleRoom = (roomName: string) => {
        setHiddenRooms((currentHiddenRooms) =>
            currentHiddenRooms.includes(roomName)
                ? currentHiddenRooms.filter((currentRoom) => currentRoom !== roomName)
                : [...currentHiddenRooms, roomName]
        );
    };

    const setVisibleRooms = (scopeRooms: readonly string[], visibleRooms: readonly string[]) => {
        setHiddenRooms((currentHiddenRooms) => [
            // Rooms outside the scope, such as those of other days, keep their state
            ...currentHiddenRooms.filter((room) => !scopeRooms.includes(room)),
            ...scopeRooms.filter((room) => !visibleRooms.includes(room)),
        ]);
    };

    const resetRoomPreferences = useCallback(() => {
        setHiddenRooms([]);
        setRoomWidthOverrides({});
    }, [setHiddenRooms, setRoomWidthOverrides]);

    const updateRoomWidth = (roomName: string, width: number) => {
        setRoomWidthOverrides((currentWidths) => ({
            ...currentWidths,
            [roomName]: clampRoomWidth(width),
        }));
    };

    const startRoomResize = (
        event: PointerEvent<HTMLButtonElement>,
        roomName: string,
        width: number
    ) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        resizeRef.current = {
            roomName,
            pointerId: event.pointerId,
            startX: event.clientX,
            startWidth: width,
        };
    };

    const moveRoomResize = (event: PointerEvent<HTMLButtonElement>) => {
        const resize = resizeRef.current;

        if (resize?.pointerId === event.pointerId) {
            updateRoomWidth(resize.roomName, resize.startWidth + event.clientX - resize.startX);
        }
    };

    const finishRoomResize = (event: PointerEvent<HTMLButtonElement>) => {
        if (resizeRef.current?.pointerId === event.pointerId) {
            resizeRef.current = null;
            event.currentTarget.releasePointerCapture?.(event.pointerId);
        }
    };

    const resizeRoomWithKeyboard = (
        event: KeyboardEvent<HTMLButtonElement>,
        roomName: string,
        width: number
    ) => {
        const nextWidth = getKeyboardResizeWidth(event.key, width);

        if (nextWidth !== null) {
            event.preventDefault();
            updateRoomWidth(roomName, nextWidth);
        }
    };

    return {
        hiddenRooms,
        hiddenRoomSet,
        roomWidthOverrides,
        toggleRoom,
        setVisibleRooms,
        resetRoomPreferences,
        startRoomResize,
        moveRoomResize,
        finishRoomResize,
        resizeRoomWithKeyboard,
    };
};
