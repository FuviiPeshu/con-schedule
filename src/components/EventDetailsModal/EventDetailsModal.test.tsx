import { MemoryRouter, useLocation } from "react-router-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { buildScheduleData } from "../../api";
import { MODAL_ANIMATION_MS } from "../../configuration";
import { useSchedule } from "../../hooks/useSchedule";
import { STORAGE_KEYS } from "../../utils/storage.utils";
import { EventDetailsModal } from "./EventDetailsModal.component";

vi.mock("../../hooks/useSchedule", () => ({
    useSchedule: vi.fn(),
}));

type HistoryEntry = string | { pathname: string; search?: string; state?: unknown };

interface RenderEventParams {
    eventPatch?: Partial<typeof EXAMPLE_EVENT_MOCK_DATA>;
    path?: string;
    history?: HistoryEntry[];
    closing?: boolean;
}

const LocationDisplay = () => {
    const { pathname, search } = useLocation();

    return <output aria-label="Location">{`${pathname}${search}`}</output>;
};

const ModalHost = ({ eventId, closing }: { eventId: string; closing: boolean }) => {
    const { pathname } = useLocation();

    return (
        <>
            <LocationDisplay />
            {pathname.startsWith("/event/") && (
                <EventDetailsModal eventId={eventId} closing={closing} />
            )}
        </>
    );
};

const stubReducedMotion = () =>
    vi.stubGlobal(
        "matchMedia",
        vi.fn((query: string) => ({
            matches: query === "(prefers-reduced-motion: reduce)",
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }))
    );

describe("Components / EventDetailsModal", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("should render event dossier with schedule metadata", () => {
        vi.mocked(useSchedule).mockReturnValue({
            data: buildScheduleData({
                event: { name: "Eurofurence 30", slug: "eurofurence-30" },
                schedule_version: "0.1",
                tags: EXAMPLE_EVENT_MOCK_DATA.tags.map((tag) => ({ ...tag, color: "#42d4f4" })),
                tracks: [EXAMPLE_EVENT_MOCK_DATA.track],
                rooms: [{ id: 1, name: "Auditorium", position: 0 }],
                speakers: EXAMPLE_EVENT_MOCK_DATA.speakers.map((speaker) => ({
                    ...speaker,
                    biography: null,
                })),
                days: [{ date: "2026-08-20", label: "Thursday", slots: [EXAMPLE_EVENT_MOCK_DATA] }],
                imprint_url: "https://example.com/imprint",
                privacy_url: "https://example.com/privacy",
            }),
            isLoading: false,
            isError: false,
        } as ReturnType<typeof useSchedule>);

        render(
            <MemoryRouter initialEntries={["/event/621?room=Auditorium&page=2"]}>
                <EventDetailsModal eventId="621" />
            </MemoryRouter>
        );
        const eventRecord = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.code);
        const backLink = screen.getByRole("link", { name: "Back to schedule" });

        expect(
            screen.getByRole("dialog", { name: `${EXAMPLE_EVENT_MOCK_DATA.title} details` })
        ).toHaveAttribute("open");
        expect(
            screen.getByRole("heading", { name: EXAMPLE_EVENT_MOCK_DATA.title })
        ).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.room.name)).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.track.name)).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.tags[0].tag)).toBeInTheDocument();
        expect(backLink.parentElement).toContainElement(eventRecord);
        expect(within(eventRecord.parentElement!).getByText("Event record")).toBeInTheDocument();
        expect(screen.getByRole("article")).not.toContainElement(backLink); // it stays while the content scrolls
        expect(backLink).toHaveAttribute("data-morph-tab"); // the frame steps down beside it
        expect(backLink).toHaveAttribute("href", "/?page=1");
        expect(
            screen.queryByRole("button", { name: "Close event details" })
        ).not.toBeInTheDocument();
        expect(getComputedStyle(screen.getByRole("article")).overflow).toBe("auto");
    });

    describe("rendering edge cases", () => {
        const renderEvent = ({
            eventPatch = {},
            path = "/event/621",
            history,
            closing = false,
        }: RenderEventParams = {}) => {
            vi.mocked(useSchedule).mockReturnValue({
                data: buildScheduleData({
                    event: { name: "Eurofurence 30", slug: "eurofurence-30" },
                    schedule_version: "0.1",
                    tags: [],
                    tracks: [EXAMPLE_EVENT_MOCK_DATA.track],
                    rooms: [{ id: 1, name: "Auditorium", position: 0 }],
                    speakers: [],
                    days: [
                        {
                            date: "2026-08-20",
                            label: "Thursday",
                            slots: [{ ...EXAMPLE_EVENT_MOCK_DATA, ...eventPatch }],
                        },
                    ],
                    imprint_url: "https://example.com/imprint",
                    privacy_url: "https://example.com/privacy",
                }),
                isLoading: false,
                isError: false,
            } as ReturnType<typeof useSchedule>);

            const entries = history ?? [path];
            const eventId = path.match(/\/event\/(\d+)/)?.[1] ?? "621";

            return render(
                <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
                    <ModalHost eventId={eventId} closing={closing} />
                </MemoryRouter>
            );
        };

        it("should keep title interactive over event image", () => {
            renderEvent({ eventPatch: { image: "https://example.test/event.webp" } });

            expect(
                getComputedStyle(screen.getByRole("heading", { name: "Opening Ceremony" }))
                    .pointerEvents
            ).toBe("auto");
        });

        it("should border whole frame in the primary color", () => {
            renderEvent();

            const dialog = screen.getByRole("dialog", { name: "Opening Ceremony details" });
            const ring = dialog.querySelector('[data-morph="piece"] > span');

            expect(ring && getComputedStyle(ring).backgroundColor).toBe("rgb(0, 80, 74)");
        });

        it("should return to the schedule it was opened from when closed", () => {
            renderEvent({
                history: [
                    "/?room=Auditorium&page=2",
                    {
                        pathname: "/event/621",
                        search: "?room=Auditorium&page=2",
                        state: { fromSchedule: true },
                    },
                ],
            });

            fireEvent.keyDown(screen.getByRole("dialog", { name: "Opening Ceremony details" }), {
                key: "Escape",
            });

            expect(screen.getByLabelText("Location")).toHaveTextContent("/?room=Auditorium&page=2");
        });

        it("should open fresh schedule list when event was not opened from the schedule", () => {
            renderEvent({ path: "/event/621?room=Auditorium&page=2" });

            fireEvent.click(screen.getByRole("link", { name: "Back to schedule" }));

            expect(screen.getByLabelText("Location")).toHaveTextContent("/?page=1");
        });

        it("should go back to the schedule it was opened from with the back link", () => {
            renderEvent({
                history: [
                    "/?room=Auditorium&page=2",
                    {
                        pathname: "/event/621",
                        search: "?room=Auditorium&page=2",
                        state: { fromSchedule: true },
                    },
                ],
            });
            const backLink = screen.getByRole("link", { name: "Back to schedule" });

            expect(backLink).toHaveAttribute("href", "/?room=Auditorium&page=2");

            fireEvent.click(backLink); // history entry is not added

            expect(screen.getByLabelText("Location")).toHaveTextContent("/?room=Auditorium&page=2");
        });

        it("should leave modified clicks on the back link to the browser", () => {
            renderEvent({ path: "/event/621?page=2" });

            fireEvent.click(screen.getByRole("link", { name: "Back to schedule" }), {
                ctrlKey: true,
            });

            expect(screen.getByLabelText("Location")).toHaveTextContent("/event/621?page=2");
        });

        it("should ignore close requests while it is already closing", () => {
            renderEvent({
                closing: true,
                history: [
                    "/?page=2",
                    { pathname: "/event/621", search: "?page=2", state: { fromSchedule: true } },
                ],
            });

            fireEvent.click(screen.getByRole("link", { name: "Back to schedule" }));
            fireEvent.keyDown(screen.getByRole("dialog", { name: "Opening Ceremony details" }), {
                key: "Escape",
            });

            expect(screen.getByLabelText("Location")).toHaveTextContent("/event/621?page=2");
        });

        it("should open event image in full-screen dialog", async () => {
            stubReducedMotion();
            const user = userEvent.setup();
            const imageUrl = "https://example.test/event.webp";
            renderEvent({ eventPatch: { image: imageUrl } });

            const image = screen.getByRole("button", {
                name: "Open full-screen image for Opening Ceremony",
            });
            await user.click(image);

            const dialog = screen.getByRole("dialog", { name: "Opening Ceremony image viewer" });
            expect(dialog).toHaveAttribute("open");
            expect(
                screen.getByRole("img", { name: "Opening Ceremony event image" })
            ).toHaveAttribute("src", imageUrl);
            const closeButton = screen.getByRole("button", { name: "Close image" });
            expect(closeButton.querySelector("svg")).toBeInTheDocument();
            expect(closeButton).toHaveStyle({
                position: "absolute",
                top: "16px",
                right: "16px",
            });
            expect(dialog).toHaveStyle({ height: "100dvh", overflow: "hidden" });

            fireEvent.keyDown(dialog, { key: "Escape" });

            expect(dialog).not.toHaveAttribute("open");
            expect(image).toHaveFocus();
            expect(
                screen.getByRole("dialog", { name: "Opening Ceremony details" })
            ).toHaveAttribute("open");
            expect(screen.getByLabelText("Location")).toHaveTextContent("/event/621");
        });

        it("should activate image viewer with the keyboard", async () => {
            stubReducedMotion();
            const user = userEvent.setup();
            renderEvent({ eventPatch: { image: "https://example.test/event.webp" } });

            const imageButton = screen.getByRole("button", {
                name: "Open full-screen image for Opening Ceremony",
            });
            imageButton.focus();
            await user.keyboard("{Enter}");

            const dialog = screen.getByRole("dialog", { name: "Opening Ceremony image viewer" });
            expect(dialog).toHaveAttribute("open");

            fireEvent.keyDown(dialog, { key: "Escape" });

            expect(dialog).not.toHaveAttribute("open");
        });

        it("should keep image viewer on screen while it closes", () => {
            vi.useFakeTimers();
            renderEvent({ eventPatch: { image: "https://example.test/event.webp" } });

            fireEvent.click(
                screen.getByRole("button", { name: "Open full-screen image for Opening Ceremony" })
            );

            const dialog = screen.getByRole("dialog", { name: "Opening Ceremony image viewer" });

            fireEvent.keyDown(dialog, { key: "Escape" });

            expect(dialog).toHaveAttribute("open");

            act(() => {
                vi.advanceTimersByTime(MODAL_ANIMATION_MS);
            });

            expect(dialog).not.toHaveAttribute("open");
        });

        it("should keep image track corners clear of morph border", () => {
            vi.useFakeTimers();
            renderEvent({ eventPatch: { image: "https://example.test/event.webp" } });

            const header = screen
                .getByRole("heading", { name: "Opening Ceremony" })
                .closest("header");
            const imageButton = screen.getByRole("button", {
                name: "Open full-screen image for Opening Ceremony",
            });
            const corners = () => [...(header?.querySelectorAll("[data-corner]") ?? [])];

            expect(imageButton).toHaveAttribute("data-morph-origin");
            expect(corners()).toHaveLength(2);
            expect(corners()[0]).toHaveStyle({
                borderTopColor: EXAMPLE_EVENT_MOCK_DATA.track.color,
                top: "6px",
                right: "6px",
            });
            expect(corners()[1]).toHaveStyle({ bottom: "6px", left: "6px" });
            corners().forEach((corner) => expect(corner).not.toHaveAttribute("data-hidden"));

            fireEvent.click(imageButton);

            corners().forEach((corner) => expect(corner).toHaveAttribute("data-hidden"));

            fireEvent.keyDown(
                screen.getByRole("dialog", { name: "Opening Ceremony image viewer" }),
                {
                    key: "Escape",
                }
            );

            corners().forEach((corner) => expect(corner).toHaveAttribute("data-hidden")); // until it is gone

            act(() => {
                vi.advanceTimersByTime(MODAL_ANIMATION_MS);
            });

            corners().forEach((corner) => expect(corner).not.toHaveAttribute("data-hidden"));
        });

        it("should use side layout for square image", () => {
            renderEvent({ eventPatch: { image: "https://example.test/event.webp" } });

            const imageButton = screen.getByRole("button", {
                name: "Open full-screen image for Opening Ceremony",
            });
            const image = imageButton.querySelector("img");

            if (!image) {
                throw new Error("Expected the image button to contain an image");
            }

            Object.defineProperty(image, "naturalWidth", { configurable: true, value: 500 });
            Object.defineProperty(image, "naturalHeight", { configurable: true, value: 500 });
            fireEvent.load(image);

            expect(image).toHaveStyle({ width: "50%" });
        });

        it("should link tags, speakers and location to the list filtered by only that value", () => {
            renderEvent({ path: "/event/621?room=Fursuit+Lounge&tag=Music&page=3" });

            expect(screen.getByRole("link", { name: "Information" })).toHaveAttribute(
                "href",
                "/?tag=Information&page=1"
            );
            expect(screen.getByRole("link", { name: "Conops" })).toHaveAttribute(
                "href",
                "/?speaker=SPEAK1&page=1"
            );
            expect(screen.getByRole("link", { name: "Auditorium" })).toHaveAttribute(
                "href",
                "/?room=Auditorium&page=1"
            );
            expect(screen.getByRole("link", { name: "Performance" })).toHaveAttribute(
                "href",
                "/?track=6&page=1"
            );
        });

        it("should link values to the grid view if event was opened from it", () => {
            renderEvent({ path: "/event/621?tag=Music&date=2026-08-21" });

            expect(screen.getByRole("link", { name: "Information" })).toHaveAttribute(
                "href",
                "/?tag=Information&date=2026-08-20"
            );
            expect(screen.getByRole("link", { name: "Performance" })).toHaveAttribute(
                "href",
                "/?track=6&date=2026-08-20"
            );
        });

        it("should keep stored view when details URL names none", () => {
            window.localStorage.setItem(STORAGE_KEYS.view, JSON.stringify("grid"));
            renderEvent();

            expect(screen.getByRole("link", { name: "Auditorium" })).toHaveAttribute(
                "href",
                "/?room=Auditorium&date=2026-08-20"
            );

            window.localStorage.clear();
        });

        it("should not produce invalid DOM nesting from sanitized HTML content", () => {
            const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

            renderEvent();

            expect(consoleError).not.toHaveBeenCalled();
            consoleError.mockRestore();
        });

        it("should show placeholders for unscheduled events without tags or description", () => {
            renderEvent({
                eventPatch: {
                    start: null,
                    end: null,
                    duration: 0,
                    tags: [],
                    abstract: "",
                    description: "",
                },
            });

            expect(screen.getByText("Unscheduled")).toBeInTheDocument();
            expect(screen.getByText("Open window")).toBeInTheDocument();
            expect(
                within(screen.getByText("Status").parentElement!).getByText("Unknown")
            ).toBeInTheDocument();
            expect(screen.getByText("No tags assigned")).toBeInTheDocument();
            expect(screen.getByText("No event abstract available.")).toBeInTheDocument();
            expect(screen.getByText("No description available.")).toBeInTheDocument();
        });

        it("should explain when the event does not exist", () => {
            renderEvent({ path: "/event/999999" });

            expect(screen.getByText("Record unavailable")).toBeInTheDocument();
            expect(screen.getByText("Event not found...")).toBeInTheDocument();
            expect(screen.getByRole("link", { name: "Go to schedule" })).toBeInTheDocument();
        });
    });
});
