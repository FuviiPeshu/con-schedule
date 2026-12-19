import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import { EventCardComponent } from "./EventCard.component";

describe("Components / EventCard", () => {
    const renderCard = (initialEntry = "/") =>
        render(
            <MemoryRouter initialEntries={[initialEntry]}>
                <EventCardComponent event={EXAMPLE_EVENT_MOCK_DATA} />
            </MemoryRouter>
        );

    it("should show event title and description", () => {
        renderCard();

        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title)).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_description)).toBeInTheDocument();
        expect(screen.getByText("(30m)")).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.room.name)).toBeInTheDocument();
        expect(
            screen.queryByText(`Specimen / ${EXAMPLE_EVENT_MOCK_DATA.code}`)
        ).not.toBeInTheDocument();
    });

    it("should show track, speakers, tags and type in metadata", () => {
        renderCard();

        const labels = ["Performance", "Conops", "John Eurofurence", "Information", "Talk"];
        const elements = labels.map((label) => screen.getByText(label));

        elements.slice(1).forEach((element, index) => {
            expect(elements[index].compareDocumentPosition(element)).toBe(
                Node.DOCUMENT_POSITION_FOLLOWING
            );
        });
    });

    it("should group track, speakers, tags and type with each group starting with slash prefix", () => {
        renderCard();

        const [track, firstSpeaker, secondSpeaker, tag, type] = [
            "Performance",
            "Conops",
            "John Eurofurence",
            "Information",
            "Talk",
        ].map((label) => screen.getByText(label));

        expect(screen.queryByText("Conops, John Eurofurence")).not.toBeInTheDocument();
        expect(track).toHaveAttribute("data-start");
        expect(firstSpeaker).toHaveAttribute("data-start");
        expect(secondSpeaker).not.toHaveAttribute("data-start");
        expect(tag).toHaveAttribute("data-start");
        expect(type).toHaveAttribute("data-start");
    });

    it("should let metadata row shrink to the card", () => {
        renderCard();

        const metaRow = screen.getByText("Conops").parentElement!.parentElement!;

        expect(metaRow).toHaveStyle({ minWidth: "0px" });
    });

    it("should preserve schedule query state when opening an event", () => {
        renderCard("/?room=Auditorium&page=2");

        expect(screen.getByRole("link")).toHaveAttribute(
            "href",
            "/event/621?room=Auditorium&page=2"
        );
    });

    it("should not render a 'stray' zero for events without a duration", () => {
        render(
            <MemoryRouter>
                <EventCardComponent event={{ ...EXAMPLE_EVENT_MOCK_DATA, duration: 0 }} />
            </MemoryRouter>
        );

        expect(screen.queryByText("0")).not.toBeInTheDocument();
        expect(screen.queryByText(/^\(/)).not.toBeInTheDocument();
    });

    it("should fall back to placeholders for unscheduled events", () => {
        render(
            <MemoryRouter>
                <EventCardComponent
                    event={{ ...EXAMPLE_EVENT_MOCK_DATA, start: null, end: null, raw_abstract: "" }}
                />
            </MemoryRouter>
        );

        expect(screen.getByText("TBD")).toBeInTheDocument();
        expect(screen.getByText("Open window")).toBeInTheDocument();
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_description)).toBeInTheDocument();
    });
});
