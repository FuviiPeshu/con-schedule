import type { ApiEventSlot, ScheduleResponse } from "../api";
import { theme } from "../styles/theme";
import EF30_MOCK from "./api.mock.EF30.json";

const overlapArenaDate = "6969-06-21";
const overlapArenaRoom = { id: 621, name: "Overlap Events Arena" };
const overlapArenaTracks = [
    theme.primaryAction,
    theme.primaryAccent,
    theme.statusWarning,
    theme.statusError,
    theme.statusGood,
].map((color, index) => ({ id: 2222 + index, name: `Overlap Preview ${index + 1}`, color }));

interface OverlapSlot {
    offset: number;
    duration: number;
}

const getStackGroupSlots = (size: number): OverlapSlot[] =>
    Array.from({ length: size }, (_, index) => ({ offset: index * 10, duration: 60 }));

const fiveGroupSlots: OverlapSlot[] = [
    { offset: 0, duration: 90 },
    { offset: 10, duration: 25 },
    { offset: 15, duration: 130 },
    { offset: 35, duration: 45 },
    { offset: 50, duration: 60 },
];
const tenGroupSlots: OverlapSlot[] = [
    { offset: 0, duration: 90 },
    { offset: 10, duration: 25 },
    { offset: 15, duration: 130 },
    { offset: 35, duration: 75 },
    { offset: 50, duration: 60 },
    { offset: 60, duration: 80 },
    { offset: 70, duration: 45 },
    { offset: 70, duration: 30 },
    { offset: 75, duration: 20 },
    { offset: 90, duration: 15 },
];
const overlapGroups = [
    getStackGroupSlots(2),
    getStackGroupSlots(3),
    getStackGroupSlots(4),
    fiveGroupSlots,
    tenGroupSlots,
    getStackGroupSlots(42),
];

const overlapGroupStarts = overlapGroups.reduce<number[]>((starts, _group, groupIndex) => {
    if (groupIndex === 0) {
        return [8 * 60];
    }

    const previousEnd =
        starts[groupIndex - 1] +
        Math.max(...overlapGroups[groupIndex - 1].map((slot) => slot.offset + slot.duration));

    return [...starts, (Math.floor(previousEnd / 60) + 1) * 60];
}, []);

const toEventIsoDatetime = (minutes: number) =>
    `${new Date(Date.parse(`${overlapArenaDate}T00:00:00Z`) + minutes * 60_000)
        .toISOString()
        .slice(0, 19)}+02:00`;

const overlapArenaEvents: ApiEventSlot[] = overlapGroups.flatMap((group, groupIndex) => {
    const groupSize = group.length;

    return group.map(({ offset, duration }, eventIndex) => {
        const eventNumber = eventIndex + 1;
        const startMinute = overlapGroupStarts[groupIndex] + offset;
        const desc = `Mock event ${eventNumber} of ${groupSize} overlapping events for layout preview.`;

        return {
            id: 2222 + groupIndex * 64 + eventNumber,
            guid: `overlap-arena-${groupSize}-${eventNumber}`,
            code: `OV${groupSize}${eventNumber}`,
            stable_id: `${overlapArenaDate}-overlap-${groupSize}-${eventNumber}`,
            title: `${groupSize}-event overlap / ${eventNumber} of ${groupSize}`,
            abstract: `<p>${desc}</p>`,
            description: `<p>${desc}</p>`,
            raw_abstract: desc,
            raw_description: desc,
            start: toEventIsoDatetime(startMinute),
            end: toEventIsoDatetime(startMinute + duration),
            duration,
            image: null,
            submission_type: "Overlap Preview",
            room: overlapArenaRoom,
            track: overlapArenaTracks[Math.floor(Math.random() * overlapArenaTracks.length)],
            speakers: [],
            tags: [],
            is_blocker: false,
            slot_index: eventNumber - 1,
        };
    });
});

export const API_RESPONSE_EF30_MOCK: ScheduleResponse = {
    ...EF30_MOCK,
    rooms: [
        ...EF30_MOCK.rooms,
        {
            ...overlapArenaRoom,
            position: Math.max(...EF30_MOCK.rooms.map((room) => room.position)) + 1,
        },
    ],
    tracks: [...EF30_MOCK.tracks, ...overlapArenaTracks],
    days: [
        ...EF30_MOCK.days,
        { date: "Overlap test", label: "Overlap Test", slots: overlapArenaEvents },
    ],
};
