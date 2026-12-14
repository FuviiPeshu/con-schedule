import { describe, expect, it } from "vitest";

import {
    EXAMPLE_EVENT_MOCK_DATA,
    OTHER_EXAMPLE_EVENT_MOCK_DATA,
} from "../__mocks__/schedule.mocks";
import type { ScheduleFilters } from "../schedule.types";
import {
    EMPTY_FILTERS,
    eventMatchesFilters,
    formatDayKey,
    getDayKeyTitle,
    getEventSearchText,
    getFilterOptions,
    uniqueOptions,
    uniqueValues,
} from "./scheduleFilters.utils";

const openingEvent = EXAMPLE_EVENT_MOCK_DATA;
const loungeEvent = OTHER_EXAMPLE_EVENT_MOCK_DATA;
const searchableEvent = {
    ...openingEvent,
    raw_abstract: "mock-abstract-search-term",
    raw_description: "mock-description-search-term",
};

const withFilters = (filters: Partial<ScheduleFilters>): ScheduleFilters => ({
    ...EMPTY_FILTERS,
    ...filters,
});

describe("Utils / Schedule Filters", () => {
    it("should return only unique, sorted values and options", () => {
        expect(uniqueValues(["Mock Room 2", "", "Mock Room 1", "Mock Room 2"])).toEqual([
            "Mock Room 1",
            "Mock Room 2",
        ]);
        expect(
            uniqueOptions([
                { value: "mockValue2", label: "Mock Label 3" },
                { value: "", label: "Mock Label 0" },
                { value: "mockValue1", label: "Mock Label 1" },
                { value: "mockValue2", label: "Mock Label 2" },
            ])
        ).toEqual([
            { value: "mockValue1", label: "Mock Label 1" },
            { value: "mockValue2", label: "Mock Label 2" },
        ]);
    });

    it("should build filter options from event fields and handles missing dates", () => {
        const eventWithoutDate = { ...loungeEvent, start: null, dayKey: "Unscheduled" };
        const options = getFilterOptions([openingEvent, loungeEvent, eventWithoutDate]);

        expect(options.room).toEqual([
            { value: "Auditorium", label: "Auditorium" },
            { value: "Fursuit Lounge", label: "Fursuit Lounge" },
        ]);
        expect(options.date).toEqual([
            {
                value: "2026-08-20",
                label: "Thursday (20th\u00A0August)",
                title: "Thursday (2026-08-20)",
            },
            {
                value: "2026-08-21",
                label: "Friday (21st\u00A0August)",
                title: "Friday (2026-08-21)",
            },
            { value: "Unscheduled", label: "Unscheduled" },
        ]);
        expect(options.tag).toEqual([
            { value: "EF-Services", label: "EF-Services" },
            { value: "Information", label: "Information" },
        ]);
        expect(options.speaker).toEqual([
            { value: "SPEAK1", label: "Conops" },
            { value: "SPEAK2", label: "John Eurofurence" },
        ]);
        expect(options.track).toEqual([
            { value: "1", label: "EF-Services", color: "#ffe4c4" },
            { value: "6", label: "Performance", color: "#42d4f4" },
        ]);
    });

    it("should omit null search values instead of indexing the word null", () => {
        const eventWithMissingSearchValues = {
            ...openingEvent,
            title: null,
            speakers: [{ ...openingEvent.speakers[0], name: null }],
            tags: [{ ...openingEvent.tags[0], tag: null }],
        } as unknown as typeof openingEvent;

        expect(getEventSearchText(eventWithMissingSearchValues)).not.toContain("null");
    });

    it("should match all events when no filters are selected", () => {
        expect(eventMatchesFilters(openingEvent, EMPTY_FILTERS)).toBe(true);
        expect(eventMatchesFilters(loungeEvent, EMPTY_FILTERS)).toBe(true);
    });

    it("should filter by room", () => {
        expect(eventMatchesFilters(openingEvent, withFilters({ room: ["Auditorium"] }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ room: ["Auditorium"] }))).toBe(false);
    });

    it("should match any selected room", () => {
        const selectedRooms = ["Auditorium", "Fursuit Lounge"];

        expect(eventMatchesFilters(openingEvent, withFilters({ room: selectedRooms }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ room: selectedRooms }))).toBe(true);
    });

    it("should filter by date", () => {
        expect(eventMatchesFilters(openingEvent, withFilters({ date: "2026-08-20" }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ date: "2026-08-20" }))).toBe(false);
    });

    it("should filter unscheduled events by the unscheduled date option", () => {
        const eventWithoutDate = { ...loungeEvent, start: null, dayKey: "Unscheduled" };

        expect(eventMatchesFilters(eventWithoutDate, withFilters({ date: "Unscheduled" }))).toBe(
            true
        );
        expect(eventMatchesFilters(loungeEvent, withFilters({ date: "Unscheduled" }))).toBe(false);
    });

    it("should filter by tag", () => {
        expect(eventMatchesFilters(openingEvent, withFilters({ tag: ["Information"] }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ tag: ["Information"] }))).toBe(false);
    });

    it("should filter by speaker", () => {
        expect(eventMatchesFilters(openingEvent, withFilters({ speaker: ["SPEAK2"] }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ speaker: ["SPEAK2"] }))).toBe(false);
    });

    it("should filter by track id", () => {
        expect(eventMatchesFilters(openingEvent, withFilters({ track: ["6"] }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ track: ["6"] }))).toBe(false);
    });

    it("should match any selected tags", () => {
        const selectedTags = ["Information", "EF-Services"];

        expect(eventMatchesFilters(openingEvent, withFilters({ tag: selectedTags }))).toBe(true);
        expect(eventMatchesFilters(loungeEvent, withFilters({ tag: selectedTags }))).toBe(true);
    });

    it("should match any selected speakers", () => {
        const secondSpeakerEvent = {
            ...openingEvent,
            speakers: [openingEvent.speakers[1]],
        };
        const selectedSpeakers = ["SPEAK1", "SPEAK2"];

        expect(eventMatchesFilters(openingEvent, withFilters({ speaker: selectedSpeakers }))).toBe(
            true
        );
        expect(eventMatchesFilters(secondSpeakerEvent, withFilters({ speaker: ["SPEAK2"] }))).toBe(
            true
        );
        expect(eventMatchesFilters(loungeEvent, withFilters({ speaker: selectedSpeakers }))).toBe(
            false
        );
    });

    it.each([
        ["id", "621"],
        ["code", "6932DD"],
        ["raw abstract", "mock-abstract-search-term"],
        ["raw description", "mock-description-search-term"],
        ["room name", "Auditorium"],
        ["speaker name", "Conops"],
        ["tag name", "Information"],
        ["title", "Opening Ceremony"],
    ])("should match the event %s", (_field, search) => {
        expect(eventMatchesFilters(searchableEvent, withFilters({ search }))).toBe(true);
    });

    it("should not search HTML fields or identifier codes", () => {
        const event = {
            ...openingEvent,
            abstract: "html-only-abstract",
            description: "html-only-description",
            raw_abstract: "mock-abstract-search-term",
            raw_description: "mock-description-search-term",
        };

        expect(eventMatchesFilters(event, withFilters({ search: "html-only" }))).toBe(false);
        expect(eventMatchesFilters(event, withFilters({ search: "SPEAK1" }))).toBe(false);
    });

    it("should combine room and date filters", () => {
        expect(
            eventMatchesFilters(
                openingEvent,
                withFilters({ room: ["Auditorium"], date: "2026-08-20" })
            )
        ).toBe(true);
        expect(
            eventMatchesFilters(
                openingEvent,
                withFilters({ room: ["Auditorium"], date: "2026-08-21" })
            )
        ).toBe(false);
    });

    it("should combine tag and search filters", () => {
        expect(
            eventMatchesFilters(
                openingEvent,
                withFilters({ tag: ["Information"], search: "Opening Ceremony" })
            )
        ).toBe(true);
        expect(
            eventMatchesFilters(
                openingEvent,
                withFilters({ tag: ["Information"], search: "Fursuit Lounge" })
            )
        ).toBe(false);
    });

    it("should format schedule days and the unscheduled values", () => {
        expect(formatDayKey("2026-08-20")).toBe("Thursday (20th\u00A0August)");
        expect(formatDayKey("Unscheduled")).toBe("Unscheduled");
        expect(getDayKeyTitle("2026-08-20")).toBe("Thursday (2026-08-20)");
        expect(getDayKeyTitle("Unscheduled")).toBeUndefined();
    });

    it("should show named day by its name without date tooltip", () => {
        expect(formatDayKey("Day one")).toBe("Day one");
        expect(getDayKeyTitle("Day one")).toBeUndefined();
    });

    it("should filter by named day even when the event has start time", () => {
        const named = { ...openingEvent, dayKey: "Day one" };

        expect(eventMatchesFilters(named, withFilters({ date: "Day one" }))).toBe(true);
        expect(eventMatchesFilters(openingEvent, withFilters({ date: "Day one" }))).toBe(false);
        expect(
            getFilterOptions([named, openingEvent]).date.map((option) => option.label)
        ).toContain("Day one");
    });

    it("should treat regular expression characters in the search as plain text", () => {
        expect(eventMatchesFilters(openingEvent, withFilters({ search: ".*" }))).toBe(false);
        expect(eventMatchesFilters(openingEvent, withFilters({ search: "(opening" }))).toBe(false);
    });
});
