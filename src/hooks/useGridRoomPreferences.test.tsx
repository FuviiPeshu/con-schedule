import type { KeyboardEvent, PointerEvent } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { STORAGE_KEYS } from "../utils/storage.utils";
import {
    ROOM_WIDTH_MAX,
    ROOM_WIDTH_MIN,
    ROOM_WIDTH_STEP,
    useGridRoomPreferences,
} from "./useGridRoomPreferences";

const hiddenRoomsKey = STORAGE_KEYS.gridHiddenRooms;
const roomWidthsKey = STORAGE_KEYS.gridRoomWidths;

const readStored = (key: string) => JSON.parse(window.localStorage.getItem(key) ?? "null");

const keyEvent = (key: string) =>
    ({ key, preventDefault: vi.fn() }) as unknown as KeyboardEvent<HTMLButtonElement> & {
        preventDefault: ReturnType<typeof vi.fn>;
    };

const pointerEvent = (pointerId: number, clientX: number) => {
    const currentTarget = {
        focus: vi.fn(),
        setPointerCapture: vi.fn(),
        releasePointerCapture: vi.fn(),
    };

    return {
        pointerId,
        clientX,
        currentTarget,
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
    } as unknown as PointerEvent<HTMLButtonElement> & { currentTarget: typeof currentTarget };
};

describe("Hooks / useGridRoomPreferences", () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should hide and show rooms and persist the choice", () => {
        const { result } = renderHook(() => useGridRoomPreferences());

        act(() => result.current.toggleRoom("Auditorium"));
        expect(result.current.hiddenRoomSet.has("Auditorium")).toBe(true);
        expect(readStored(hiddenRoomsKey)).toEqual(["Auditorium"]);

        act(() => result.current.toggleRoom("Auditorium"));
        expect(result.current.hiddenRoomSet.has("Auditorium")).toBe(false);
        expect(readStored(hiddenRoomsKey)).toEqual([]);
    });

    it("should hide the rooms that are not listed as visible and persist the choice", () => {
        const { result } = renderHook(() => useGridRoomPreferences());

        act(() =>
            result.current.setVisibleRooms(
                ["Mock Room 1", "Mock Room 2", "Mock Room 3"],
                ["Mock Room 2"]
            )
        );

        expect(result.current.hiddenRooms).toEqual(["Mock Room 1", "Mock Room 3"]);
        expect(readStored(hiddenRoomsKey)).toEqual(["Mock Room 1", "Mock Room 3"]);

        act(() =>
            result.current.setVisibleRooms(
                ["Mock Room 1", "Mock Room 2", "Mock Room 3"],
                ["Mock Room 1", "Mock Room 2", "Mock Room 3"]
            )
        );

        expect(result.current.hiddenRooms).toEqual([]);
    });

    it("should leave the state of rooms outside the given scope alone", () => {
        window.localStorage.setItem(hiddenRoomsKey, JSON.stringify(["Mock Room outside scope"]));
        const { result } = renderHook(() => useGridRoomPreferences());

        act(() => result.current.setVisibleRooms(["Mock Room 1", "Mock Room 2"], ["Mock Room 1"]));

        expect(result.current.hiddenRooms).toEqual(["Mock Room outside scope", "Mock Room 2"]);
    });

    it("should restore stored hidden rooms and drop non-string entries", () => {
        window.localStorage.setItem(hiddenRoomsKey, JSON.stringify(["Auditorium", 7, null]));

        const { result } = renderHook(() => useGridRoomPreferences());

        expect(result.current.hiddenRooms).toEqual(["Auditorium"]);
    });

    it("should ignore stored hidden rooms that are not a list", () => {
        window.localStorage.setItem(hiddenRoomsKey, '{"mockRoom1":1}');

        const { result } = renderHook(() => useGridRoomPreferences());

        expect(result.current.hiddenRooms).toEqual([]);
    });

    it("should clamp and sanitize stored room widths", () => {
        window.localStorage.setItem(
            roomWidthsKey,
            JSON.stringify({ Small: 10, Large: 9000, Fine: 300, Text: "wide", Nothing: null })
        );

        const { result } = renderHook(() => useGridRoomPreferences());

        expect(result.current.roomWidthOverrides).toEqual({
            Small: ROOM_WIDTH_MIN,
            Large: ROOM_WIDTH_MAX,
            Fine: 300,
        });
    });

    it("should resize with arrow keys in fixed steps and persist the width", () => {
        const { result } = renderHook(() => useGridRoomPreferences());
        const right = keyEvent("ArrowRight");

        act(() => result.current.resizeRoomWithKeyboard(right, "Auditorium", 256));

        expect(right.preventDefault).toHaveBeenCalled();
        expect(result.current.roomWidthOverrides.Auditorium).toBe(256 + ROOM_WIDTH_STEP);
        expect(readStored(roomWidthsKey)).toEqual({ Auditorium: 256 + ROOM_WIDTH_STEP });

        act(() => result.current.resizeRoomWithKeyboard(keyEvent("ArrowLeft"), "Auditorium", 256));
        expect(result.current.roomWidthOverrides.Auditorium).toBe(256 - ROOM_WIDTH_STEP);
    });

    it("should jump to the limits with Home and End and never exceed them", () => {
        const { result } = renderHook(() => useGridRoomPreferences());

        act(() => result.current.resizeRoomWithKeyboard(keyEvent("Home"), "Room", 300));
        expect(result.current.roomWidthOverrides.Room).toBe(ROOM_WIDTH_MIN);

        act(() => result.current.resizeRoomWithKeyboard(keyEvent("End"), "Room", 300));
        expect(result.current.roomWidthOverrides.Room).toBe(ROOM_WIDTH_MAX);

        act(() =>
            result.current.resizeRoomWithKeyboard(keyEvent("ArrowRight"), "Room", ROOM_WIDTH_MAX)
        );
        expect(result.current.roomWidthOverrides.Room).toBe(ROOM_WIDTH_MAX);

        act(() =>
            result.current.resizeRoomWithKeyboard(keyEvent("ArrowLeft"), "Room", ROOM_WIDTH_MIN)
        );
        expect(result.current.roomWidthOverrides.Room).toBe(ROOM_WIDTH_MIN);
    });

    it("should resize while dragging the handle and stop when released", () => {
        const { result } = renderHook(() => useGridRoomPreferences());
        const start = pointerEvent(1, 100);

        act(() => result.current.startRoomResize(start, "Room", 300));
        expect(start.currentTarget.setPointerCapture).toHaveBeenCalledWith(1);
        expect(start.preventDefault).toHaveBeenCalled();

        act(() => result.current.moveRoomResize(pointerEvent(1, 150)));
        expect(result.current.roomWidthOverrides.Room).toBe(350);

        act(() => result.current.moveRoomResize(pointerEvent(1, 5000)));
        expect(result.current.roomWidthOverrides.Room).toBe(ROOM_WIDTH_MAX);

        const end = pointerEvent(1, 150);
        act(() => result.current.finishRoomResize(end));
        expect(end.currentTarget.releasePointerCapture).toHaveBeenCalledWith(1);

        act(() => result.current.moveRoomResize(pointerEvent(1, 0)));
        expect(result.current.roomWidthOverrides.Room).toBe(ROOM_WIDTH_MAX);
    });
});
