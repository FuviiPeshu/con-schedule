import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { flushLayoutJobs } from "../../utils/layoutBatch.utils";
import { OverflowItemsComponent } from "./OverflowItems.component";

const mockItems = [1, 2, 3, 4].map((index) => ({
    key: `mockKey${index}`,
    label: `Mock Item ${index}`,
    group: "mockGroup",
}));

const ITEM_WIDTH = 50;
const GAP = 10;
const MARKER_WIDTH = 10;

let currentRowWidth = 0;

const mockRowMetrics = (rowWidth: number) => {
    currentRowWidth = rowWidth;
    vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => currentRowWidth);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
        this: HTMLElement
    ) {
        return this.textContent === "..." ? MARKER_WIDTH : ITEM_WIDTH;
    });
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
        this: HTMLElement
    ) {
        return Array.from(this.parentElement!.children).indexOf(this) * (ITEM_WIDTH + GAP);
    });
};

const renderItems = (rowWidth: number, shownItems = mockItems) => {
    mockRowMetrics(rowWidth);

    const view = render(<OverflowItemsComponent items={shownItems} />);

    flushLayoutJobs();

    return view;
};

describe("Components / OverflowItems", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("should show every item without marker when they fit", () => {
        renderItems(400);

        mockItems.forEach(({ label }) =>
            expect(screen.getByText(label)).not.toHaveAttribute("hidden")
        );
        expect(screen.getByText("...")).toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 1").parentElement).not.toHaveAttribute("title");
    });

    it("should hide only last items that do not fit and list them in tooltip", () => {
        renderItems(200);

        expect(screen.getByText("Mock Item 3")).not.toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 4")).toHaveAttribute("hidden");
        expect(screen.getByText("...")).not.toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 1").parentElement).toHaveAttribute(
            "title",
            "Mock Item 4"
        );
    });

    it("should leave room for overflow marker and name every hidden item", () => {
        renderItems(150);

        expect(screen.getByText("Mock Item 2")).not.toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 3")).toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 1").parentElement).toHaveAttribute(
            "title",
            "Mock Item 3, Mock Item 4"
        );
    });

    it("should always keep the first item", () => {
        renderItems(30);

        expect(screen.getByText("Mock Item 1")).not.toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 2")).toHaveAttribute("hidden");
    });

    it("should show slash prefix before each group and join its items with commas", () => {
        const grouped = [
            { key: "mockKey1", label: "Mock Speaker 1", group: "mockSpeakers" },
            { key: "mockKey2", label: "Mock Speaker 2", group: "mockSpeakers" },
            { key: "mockKey3", label: "Mock Tag 1", group: "mockTags" },
        ];

        renderItems(400, grouped);

        const [firstSpeaker, secondSpeaker, tag] = grouped.map(({ label }) =>
            screen.getByText(label)
        );

        expect(firstSpeaker).toHaveAttribute("data-start");
        expect(firstSpeaker).not.toHaveAttribute("data-end");
        expect(secondSpeaker).not.toHaveAttribute("data-start");
        expect(secondSpeaker).toHaveAttribute("data-end");
        expect(tag).toHaveAttribute("data-start");
        expect(tag).toHaveAttribute("data-end");
    });

    it("should drop comma of last item shown before marker", () => {
        renderItems(200);

        expect(screen.getByText("Mock Item 3")).toHaveAttribute("data-last");
        expect(screen.getByText("Mock Item 2")).not.toHaveAttribute("data-last");
        expect(screen.getByText("Mock Item 4")).toHaveAttribute("hidden");
    });

    it("should keep each group apart with break that is not counted as item", () => {
        const grouped = [
            { key: "mockKey1", label: "Mock Item 1", group: "mockGroup1" },
            { key: "mockKey2", label: "Mock Item 2", group: "mockGroup1" },
            { key: "mockKey3", label: "Mock Item 3", group: "mockGroup2" },
            { key: "mockKey4", label: "Mock Item 4", group: "mockGroup2" },
        ];

        const { container } = renderItems(200, grouped);

        expect(container.querySelectorAll("[data-break]")).toHaveLength(1);
        expect(screen.getByText("Mock Item 3")).not.toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 4")).toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 1").parentElement).toHaveAttribute(
            "title",
            "Mock Item 4"
        );
    });

    it("should not add break within group", () => {
        const { container } = renderItems(400);

        expect(container.querySelectorAll("[data-break]")).toHaveLength(0);
    });

    it("should measure again when items change", () => {
        const { rerender } = renderItems(200);

        expect(screen.getByText("Mock Item 4")).toHaveAttribute("hidden");

        rerender(<OverflowItemsComponent items={mockItems.slice(0, 3)} />);
        flushLayoutJobs();

        expect(screen.getByText("Mock Item 3")).not.toHaveAttribute("hidden");
        expect(screen.getByText("...")).toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 1").parentElement).not.toHaveAttribute("title");
    });

    it("should bring back hidden items when row grows", () => {
        const observed = new Set<Element>();
        let notify: () => void = () => undefined;

        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: (entries: { target: Element }[]) => void) {
                    notify = () => callback([...observed].map((target) => ({ target })));
                }

                observe(element: Element) {
                    observed.add(element);
                }

                unobserve(element: Element) {
                    observed.delete(element);
                }

                disconnect() {
                    observed.clear();
                }
            }
        );
        renderItems(200);

        expect(screen.getByText("Mock Item 4")).toHaveAttribute("hidden");

        currentRowWidth = 400;
        notify();
        flushLayoutJobs();

        expect(screen.getByText("Mock Item 4")).not.toHaveAttribute("hidden");
        expect(screen.getByText("...")).toHaveAttribute("hidden");
        expect(screen.getByText("Mock Item 1").parentElement).not.toHaveAttribute("title");
    });
});
