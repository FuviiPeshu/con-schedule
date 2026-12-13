import { describe, expect, it } from "vitest";

import { ScheduleView } from "../schedule.types";
import {
    getEventLinkProps,
    getScheduleFilterLinkProps,
    getScheduleLinkProps,
    isOpenedFromSchedule,
    isScheduleReset,
    isScheduleScrollReset,
} from "./navigation.utils";

describe("Utils / Navigation", () => {
    it("should recognise supported navigation state flags", () => {
        expect(isOpenedFromSchedule({ fromSchedule: true })).toBe(true);
        expect(isOpenedFromSchedule({ fromSchedule: "true" })).toBe(false);
        expect(isOpenedFromSchedule(null)).toBe(false);
        expect(isOpenedFromSchedule(undefined)).toBe(false);
        expect(isOpenedFromSchedule("fromSchedule")).toBe(false);

        expect(isScheduleReset({ resetSchedule: true })).toBe(true);
        expect(isScheduleReset({ fromSchedule: true })).toBe(false);
        expect(isScheduleReset(undefined)).toBe(false);

        expect(isScheduleScrollReset({ resetSchedule: true })).toBe(true);
        expect(isScheduleScrollReset({ resetScheduleScroll: true })).toBe(true);
        expect(isScheduleScrollReset({ fromSchedule: true })).toBe(false);
    });

    it("should build event links that carry the schedule query and origin", () => {
        expect(getEventLinkProps(621, "?room=Auditorium&page=2")).toEqual({
            to: { pathname: "/event/621", search: "?room=Auditorium&page=2" },
            state: { fromSchedule: true },
            "data-morph-origin": true,
        });
    });

    it("should return to the exact schedule position when opened from the schedule", () => {
        expect(getScheduleLinkProps({ fromSchedule: true }, "?date=2026-08-20", "?page=1")).toEqual(
            {
                to: { pathname: "/", search: "?date=2026-08-20" },
                state: { fromSchedule: true },
            }
        );
    });

    it("should reset schedule and use the fallback query when opened directly", () => {
        expect(getScheduleLinkProps(null, "?ignored=1", "?page=1")).toEqual({
            to: { pathname: "/", search: "?page=1" },
            state: { resetSchedule: true },
        });
    });

    it("should open list at its first page with only the chosen filter", () => {
        expect(
            getScheduleFilterLinkProps({
                view: ScheduleView.List,
                filter: "tag",
                value: "Fur Suit & Art",
                dayKey: "2026-08-20",
            })
        ).toEqual({
            to: { pathname: "/", search: "?tag=Fur+Suit+%26+Art&page=1" },
            state: { resetScheduleScroll: true },
        });
    });

    it("should open grid on the event day with only the chosen filter", () => {
        expect(
            getScheduleFilterLinkProps({
                view: ScheduleView.Grid,
                filter: "room",
                value: "Hall H",
                dayKey: "2026-08-20",
            })
        ).toEqual({
            to: { pathname: "/", search: "?room=Hall+H&date=2026-08-20" },
            state: { resetScheduleScroll: true },
        });
    });
});
