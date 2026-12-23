import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EXAMPLE_EVENT_MOCK_DATA } from "../../__mocks__/schedule.mocks";
import type { EventSlot } from "../../api";
import { GridOrientation } from "../../schedule.types";
import { flushLayoutJobs } from "../../utils/layoutBatch.utils";
import { GridEventCardComponent } from "./GridEventCard.component";

const eventWithOneSpeaker: EventSlot = {
    ...EXAMPLE_EVENT_MOCK_DATA,
    speakers: EXAMPLE_EVENT_MOCK_DATA.speakers.slice(0, 1),
    tags: [],
};

const isSheet = (element: Element) => element.parentElement?.parentElement?.tagName === "A";

const renderCard = (
    width: number,
    height: number,
    overlapping = false,
    orientation: GridOrientation = GridOrientation.Rooms,
    followScroll = true,
    event: EventSlot = EXAMPLE_EVENT_MOCK_DATA
) => {
    const view = render(
        <MemoryRouter initialEntries={["/?date=2026-08-20&room=Auditorium"]}>
            <GridEventCardComponent
                event={event}
                layout={{ top: 4, left: 8, width, height }}
                orientation={orientation}
                followScroll={followScroll}
                overlapping={overlapping}
                active={false}
            />
        </MemoryRouter>
    );

    // Measuring is queued for the end of the task (synchronous test never reaches it)
    flushLayoutJobs();

    return view;
};

const mockLineMetrics = (lineHeight: string, rowHeight: number, scrollHeight = 0) => {
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
        lineHeight,
    } as CSSStyleDeclaration);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
        height: rowHeight,
    } as DOMRect);
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(scrollHeight);
};

describe("Components / GridEventCard", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe("cross-fade of previous look", () => {
        const renderWithGhost = (withGhost: boolean) => (
            <MemoryRouter>
                <GridEventCardComponent
                    event={EXAMPLE_EVENT_MOCK_DATA}
                    layout={{ top: 4, left: 8, width: 288, height: 112 }}
                    orientation={withGhost ? GridOrientation.Times : GridOrientation.Rooms}
                    ghost={
                        withGhost
                            ? {
                                  layout: { top: 4, left: 8, width: 120, height: 200 },
                                  orientation: GridOrientation.Rooms,
                              }
                            : undefined
                    }
                    overlapping={false}
                    active={false}
                    followScroll
                />
            </MemoryRouter>
        );

        it("should lay previous look over the new one", () => {
            render(renderWithGhost(true));

            const [previous, current] = screen
                .getAllByText(EXAMPLE_EVENT_MOCK_DATA.title)
                .map((title) => title.closest("[aria-hidden]"));

            expect(previous).toHaveAttribute("aria-hidden", "true");
            expect(current).toBeNull();
        });

        it("should keep the same previous content element when it starts fading", () => {
            const { rerender } = render(renderWithGhost(false));
            const before = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement;

            rerender(renderWithGhost(true));

            expect(before).toBeInTheDocument();
            expect(before?.closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
        });

        it("should leave single look once ghost one is gone", () => {
            const { rerender } = render(renderWithGhost(true));

            rerender(
                <MemoryRouter>
                    <GridEventCardComponent
                        event={EXAMPLE_EVENT_MOCK_DATA}
                        layout={{ top: 4, left: 8, width: 288, height: 112 }}
                        orientation={GridOrientation.Times}
                        overlapping={false}
                        active={false}
                        followScroll
                    />
                </MemoryRouter>
            );

            expect(screen.getAllByText(EXAMPLE_EVENT_MOCK_DATA.title)).toHaveLength(1);
        });
    });

    it("should shrink into collapsed box while its room collapses", () => {
        render(
            <MemoryRouter>
                <GridEventCardComponent
                    event={EXAMPLE_EVENT_MOCK_DATA}
                    layout={{ top: 4, left: 8, width: 240, height: 140 }}
                    collapsedBox={{ top: 4, left: 6, width: 0, height: 140 }}
                    orientation={GridOrientation.Rooms}
                    followScroll={false}
                    overlapping={false}
                    active={false}
                />
            </MemoryRouter>
        );

        const link = screen.getByRole("link");
        expect(link).toHaveStyle({ left: "6px", width: "0px" });
        expect(link).toHaveAttribute("data-collapsing", "true");
        expect(link).toHaveAttribute("inert");
    });

    it("should let text of tall card slide through its free space while scrolling", () => {
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(416);
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
            this: HTMLElement
        ) {
            return this.closest("[data-measuring]") ? 0 : 120;
        });

        renderCard(240, 420);

        const content = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement!;
        expect(content.style.getPropertyValue("--content-slack")).toBe("296px");
        expect(content.style.getPropertyValue("--card-top")).toBe("4px");
    });

    it("should keep text of tall card in place when text scroll is off", () => {
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(416);
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(120);

        renderCard(240, 420, false, GridOrientation.Rooms, false);

        const content = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement!;
        expect(content.style.getPropertyValue("--content-slack")).toBe("0px");
    });

    it("should not slide rows of wide timeline card when text scroll is off", () => {
        vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (
            this: Element
        ) {
            return isSheet(this) ? 640 : 0;
        });
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(130);

        renderCard(640, 112, false, GridOrientation.Times, false);

        const title = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title);
        expect(title.style.getPropertyValue("--content-slack-x")).toBe("");
    });

    it("should keep text of short card in place", () => {
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(120);
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);

        renderCard(240, 124);

        const content = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement!;
        expect(content.style.getPropertyValue("--content-slack")).toBe("0px");
    });

    it("should measure time, title and abstract of wide timeline card separately", () => {
        const rowWidths = new Map([
            ["16:50 - 17:20 (30m)", 130],
            [EXAMPLE_EVENT_MOCK_DATA.title, 300],
            [EXAMPLE_EVENT_MOCK_DATA.raw_abstract, 500],
        ]);
        vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (
            this: Element
        ) {
            return isSheet(this) ? 640 : 0;
        });
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
            this: HTMLElement
        ) {
            return rowWidths.get(this.textContent ?? "") ?? 0;
        });

        renderCard(640, 112, false, GridOrientation.Times);

        const time = screen.getByText("16:50 - 17:20 (30m)");
        const title = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title);
        const abstract = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract);

        // card's left edge only (padding travels with each row's footprint)
        expect(title.parentElement!.style.getPropertyValue("--card-left")).toBe("8px");
        expect(time.style.getPropertyValue("--content-width")).toBe("146px");
        expect(time.style.getPropertyValue("--content-slack-x")).toBe("494px");
        expect(title.style.getPropertyValue("--content-width")).toBe("316px");
        expect(title.style.getPropertyValue("--content-slack-x")).toBe("324px");
        expect(abstract.style.getPropertyValue("--content-width")).toBe("516px");
        expect(abstract.style.getPropertyValue("--content-slack-x")).toBe("124px");
    });

    it.each([
        {
            case: "exactly three lines",
            lineHeight: "14px",
            rowHeight: 42,
            scrollHeight: 42,
            cardHeight: 104,
            contentHeight: 104,
            expectedLines: "3",
        },
        {
            case: "one pixel short of three lines",
            lineHeight: "14px",
            rowHeight: 41,
            scrollHeight: 42,
            cardHeight: 104,
            contentHeight: 104,
            expectedLines: "2",
        },
        {
            case: "browser rounding leaves line short",
            lineHeight: "14.336px",
            rowHeight: 229.25,
            scrollHeight: 229,
            cardHeight: 300,
            contentHeight: 300,
            expectedLines: "16",
        },
    ])(
        "should count only complete lines when $case",
        ({ lineHeight, rowHeight, scrollHeight, cardHeight, contentHeight, expectedLines }) => {
            mockLineMetrics(lineHeight, rowHeight, scrollHeight);
            vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(cardHeight);
            vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
                this: HTMLElement
            ) {
                return this.tagName === "DIV" ? contentHeight : 20;
            });

            renderCard(288, cardHeight, false, GridOrientation.Times);

            const abstract = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract);
            expect(abstract.parentElement!.style.getPropertyValue("--abstract-lines")).toBe(
                expectedLines
            );
            expect(abstract).not.toHaveAttribute("hidden");
        }
    );

    it("should hide description and space content evenly when only title fits", () => {
        mockLineMetrics("14px", 8, 28);
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(90);

        renderCard(100, 90);

        const abstract = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract);
        expect(abstract).toHaveAttribute("hidden");
        expect(abstract.parentElement).toHaveAttribute("data-fit", "cut");
    });

    it("should scroll content when even title does not fit", () => {
        mockLineMetrics("14px", 8, 150);
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(90);

        renderCard(100, 90);

        const abstract = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract);
        expect(abstract).toHaveAttribute("hidden");
        expect(abstract.parentElement).toHaveAttribute("data-fit", "overflow");
        expect(abstract.parentElement!.style.getPropertyValue("--content-slack")).toBe("0px");
    });

    it("should scroll content of card without description when title does not fit", () => {
        mockLineMetrics("15px", 60, 150);
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(104);

        renderCard(68, 108, false, GridOrientation.Times);

        const title = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title);
        expect(title.parentElement).toHaveAttribute("data-fit", "overflow");
    });

    it("should space content evenly when narrow card drops its description", () => {
        mockLineMetrics("15px", 46, 67);
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(88);

        renderCard(72, 92);

        const title = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title);
        expect(screen.queryByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract)).not.toBeInTheDocument();
        expect(title.parentElement).toHaveAttribute("data-fit", "cut");
    });

    it("should let text of tall narrow card slide instead of spacing it out", () => {
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(296);
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(70);

        renderCard(72, 300);

        const content = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement!;
        expect(content).not.toHaveAttribute("data-fit");
        expect(content.style.getPropertyValue("--content-slack")).toBe("226px");
    });

    it("should show whole abstract and let text slide when everything fits", () => {
        mockLineMetrics("14px", 70, 70);
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(200);
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
            this: HTMLElement
        ) {
            if (this.closest("[data-measuring]")) {
                return 0; // no room left for footer
            }

            return this.tagName === "DIV" ? 100 : 20;
        });

        renderCard(288, 200);

        const content = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement!;
        expect(content.style.getPropertyValue("--abstract-lines")).toBe("5");
        expect(content.style.getPropertyValue("--content-slack")).toBe("100px");
        expect(content).not.toHaveAttribute("data-fit");
    });

    describe("speakers and tags", () => {
        const GAP = 10;
        const ROW_HEIGHT = 20;
        const PADDING = 4; // padding of footer around its rows

        const getSheet = () =>
            Array.from(screen.getByRole("link").querySelectorAll("*")).find(isSheet)!;
        const getFooter = () => getSheet().lastElementChild as HTMLElement;
        const getOverflowRow = () => getFooter().firstElementChild!.firstElementChild!;
        const isHidden = (label: string) => screen.getByText(label).hasAttribute("hidden");

        const mockLayout = (cardHeight: number, contentHeight: number, itemWidth = 100) => {
            vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(cardHeight);
            vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (
                this: Element
            ) {
                return this.tagName === "A" ? 288 : 240;
            });
            vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
                this: HTMLElement
            ) {
                if (this.hasAttribute("data-measuring")) {
                    return ROW_HEIGHT + PADDING;
                }

                return this.parentElement?.parentElement?.hasAttribute("data-measuring")
                    ? ROW_HEIGHT
                    : contentHeight;
            });
            vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
                this: HTMLElement
            ) {
                if (this.tagName !== "SPAN") {
                    return 0;
                }

                return this.textContent === "..." ? 10 : itemWidth;
            });
            vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
                this: HTMLElement
            ) {
                return Array.from(this.parentElement!.children).indexOf(this) * (itemWidth + GAP);
            });
        };

        it("should show them when card has some room left", () => {
            mockLayout(200, 100);

            renderCard(288, 204);

            expect(getFooter()).not.toHaveAttribute("hidden");
            expect(getFooter()).not.toHaveAttribute("data-measuring");
            expect(screen.getByText("Information")).toBeInTheDocument();
        });

        it("should put them in one row when a single row is left", () => {
            mockLayout(130, 100);

            renderCard(288, 134);

            expect(isHidden("Performance")).toBe(false);
            expect(isHidden("Conops")).toBe(false);
            expect(isHidden("John Eurofurence")).toBe(true);
            expect(isHidden("Information")).toBe(true);
            expect(getOverflowRow()).not.toHaveAttribute("data-wrap");
            expect(getOverflowRow()).toHaveAttribute("title", "John Eurofurence, Information");
        });

        it("should share rows when there is no room for more", () => {
            mockLayout(160, 100);

            renderCard(288, 164);

            ["Performance", "Conops", "John Eurofurence", "Information"].forEach((label) =>
                expect(isHidden(label)).toBe(false)
            );
            expect(getOverflowRow()).toHaveAttribute("data-wrap");
            expect(getOverflowRow()).not.toHaveAttribute("data-split");
            expect(getOverflowRow()).not.toHaveAttribute("title");
        });

        it("should put each group on their own rows when there is enough room", () => {
            mockLayout(200, 100);

            renderCard(288, 204);

            expect(getOverflowRow()).toHaveAttribute("data-split");
            expect(getOverflowRow()).toHaveAttribute("data-wrap");
            expect(getOverflowRow()).not.toHaveAttribute("title");
        });

        it("should keep groups in one row when there is room for only one", () => {
            mockLayout(130, 100);

            renderCard(288, 134, false, GridOrientation.Rooms, true, eventWithOneSpeaker);

            expect(getOverflowRow()).not.toHaveAttribute("data-split");
            expect(isHidden("Performance")).toBe(false);
            expect(isHidden("Conops")).toBe(false);
        });

        it("should not split a single group", () => {
            mockLayout(160, 100);

            renderCard(288, 164, false, GridOrientation.Rooms, true, {
                ...EXAMPLE_EVENT_MOCK_DATA,
                speakers: [],
                tags: [],
            });

            expect(isHidden("Performance")).toBe(false);
            expect(getOverflowRow()).not.toHaveAttribute("data-split");
        });

        it("should slide sideways for timeline mode", () => {
            vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (
                this: Element
            ) {
                return isSheet(this) ? 640 : 0;
            });
            vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
                this: HTMLElement
            ) {
                return this.textContent === "PerformanceConopsJohn EurofurenceInformation..."
                    ? 200
                    : 0;
            });

            renderCard(640, 112, false, GridOrientation.Times);

            const metaRow = getFooter().firstElementChild as HTMLElement;
            expect(metaRow.style.getPropertyValue("--content-width")).toBe("216px");
            expect(metaRow.style.getPropertyValue("--content-slack-x")).toBe("424px");
            expect(getFooter().style.getPropertyValue("--card-left")).toBe("8px");
        });

        it("should not show them when there is not enough room left", () => {
            mockLayout(110, 100);

            renderCard(288, 114);

            expect(getFooter()).toHaveAttribute("hidden");
            expect(getFooter()).not.toHaveAttribute("data-measuring");
            expect(getOverflowRow()).not.toHaveAttribute("title");
        });
    });

    it("should clamp abstract to whole lines and space content evenly when it is cut", () => {
        mockLineMetrics("14px", 28);
        vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(100);
        vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (
            this: Element
        ) {
            return this.textContent === EXAMPLE_EVENT_MOCK_DATA.raw_abstract ? 70 : 28;
        });
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
            this: HTMLElement
        ) {
            return this.tagName === "DIV" ? 100 : 20;
        });

        renderCard(288, 100, false, GridOrientation.Rooms);

        const content = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title).parentElement!;
        expect(content.style.getPropertyValue("--abstract-lines")).toBe("2");
        expect(content.style.getPropertyValue("--content-slack")).toBe("0px");
        expect(content).toHaveAttribute("data-fit", "cut");
    });

    it("should leave line counts unset while card has no layout", () => {
        renderCard(240, 140);

        const abstract = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract);
        expect(abstract.parentElement!.style.getPropertyValue("--abstract-lines")).toBe("");
        expect(abstract).not.toHaveAttribute("hidden");
    });

    it("should not slide text of timeline card too narrow to hide any content", () => {
        vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(200);
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(120);

        renderCard(204, 112, false, GridOrientation.Times);

        const title = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title);
        expect(title.style.getPropertyValue("--content-slack-x")).toBe("");
    });

    it("should not slide text sideways when not in timeline mode", () => {
        vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(640);
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);

        renderCard(644, 112, false, GridOrientation.Rooms);

        const title = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title);
        expect(title.style.getPropertyValue("--content-slack-x")).toBe("");
    });

    it("should show full time, title and available abstract without unrelated metadata", () => {
        renderCard(240, 140);

        const timeRange = "16:50 - 17:20 (30m)";
        const link = screen.getByRole("link", {
            name: `${timeRange} ${EXAMPLE_EVENT_MOCK_DATA.title}`,
        });
        const abstract = screen.getByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract);

        expect(link).toHaveAttribute("href", "/event/621?date=2026-08-20&room=Auditorium");
        expect(link).toHaveAttribute("title", EXAMPLE_EVENT_MOCK_DATA.title);
        expect(screen.getByText(timeRange)).not.toHaveAttribute("title");
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title)).not.toHaveAttribute("title");
        expect(abstract).not.toHaveAttribute("title");
        expect(screen.queryByText(EXAMPLE_EVENT_MOCK_DATA.room.name)).not.toBeInTheDocument();
        expect(screen.queryByText(EXAMPLE_EVENT_MOCK_DATA.submission_type)).not.toBeInTheDocument();
    });

    it("should keep short card time range on one line when it fits", () => {
        renderCard(252, 46);

        expect(screen.getByText("16:50 - 17:20 (30m)")).toBeInTheDocument();
        expect(screen.queryByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract)).not.toBeInTheDocument();
    });

    it("should show time and title of card too small for abstract", () => {
        renderCard(72, 46, true);

        expect(screen.getByText("16:50 - 17:20 (30m)")).toBeInTheDocument();
        expect(
            screen.getByRole("link", {
                name: "16:50 - 17:20 (30m) Opening Ceremony",
            })
        ).toHaveAttribute("title", EXAMPLE_EVENT_MOCK_DATA.title);
        expect(screen.getByText(EXAMPLE_EVENT_MOCK_DATA.title)).not.toHaveAttribute("title");
        expect(screen.queryByText(EXAMPLE_EVENT_MOCK_DATA.raw_abstract)).not.toBeInTheDocument();
    });
});
