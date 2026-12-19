import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { CompactEventComponent } from "./CompactEvent.component";

describe("Components / CompactEvent", () => {
    const renderEvent = (event = EXAMPLE_EVENT_MOCK_DATA, initialEntry = "/") =>
        render(
            <MemoryRouter initialEntries={[initialEntry]}>
                <CompactEventComponent event={event} />
            </MemoryRouter>
        );

    it("should show times, title and room", () => {
        renderEvent();

        expect(screen.getByText("16:50 - 17:20 (30m)")).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title)).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.room.name)).toBeInTheDocument();
    });

    it("should put time range above the title", () => {
        renderEvent();

        expect(
            screen
                .getByText("16:50 - 17:20 (30m)")
                .compareDocumentPosition(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title))
        ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("should show track, speakers and tags in metadata", () => {
        renderEvent();

        const labels = ["Performance", "Conops", "John Eurofurence", "Information"];
        const elements = labels.map((label) => screen.getByText(label));

        elements.slice(1).forEach((element, index) => {
            expect(elements[index].compareDocumentPosition(element)).toBe(
                Node.DOCUMENT_POSITION_FOLLOWING
            );
        });
        expect(screen.queryByText(EXAMPLE_EVENT_MOCK_DATA.submission_type)).not.toBeInTheDocument();
    });

    it("should show track group with slash styled in track color", () => {
        renderEvent();

        const track = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.track.name);

        expect(track).toHaveAttribute("data-start");
        expect(track).toHaveAttribute("data-end");
    });

    it("should still show track for events without speakers and tags", () => {
        renderEvent({ ...EXAMPLE_EVENT_MOCK_DATA, speakers: [], tags: [] });

        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.track.name)).toBeInTheDocument();
        expect(screen.queryByText("Conops")).not.toBeInTheDocument();
    });

    it("should link to the event while keeping schedule query", () => {
        renderEvent(EXAMPLE_EVENT_MOCK_DATA, "/?room=Auditorium&date=2026-08-20&page=1");

        expect(screen.getByRole("link")).toHaveAttribute(
            "href",
            "/event/621?room=Auditorium&date=2026-08-20&page=1"
        );
    });
});
