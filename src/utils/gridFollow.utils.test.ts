import { describe, expect, it } from "vitest";

import { GRID_FOLLOW_ATTRIBUTE, publishVisibleArea } from "./gridFollow.utils";

const renderContainer = () => {
    const container = document.createElement("div");
    const card = document.createElement("a");
    const other = document.createElement("button");
    card.setAttribute(GRID_FOLLOW_ATTRIBUTE, "true");
    Object.assign(card.style, { top: "500px", left: "300px", width: "200px", height: "400px" });
    container.append(card, other);

    return { container, card, other };
};

describe("Utils / Grid follow", () => {
    it("should publish visible area that crosses the card", () => {
        const { container, card, other } = renderContainer();

        publishVisibleArea(container, { top: 600, bottom: 800, left: 350 });

        expect(card.style.getPropertyValue("--grid-visible-top")).toBe("600px");
        expect(card.style.getPropertyValue("--grid-visible-bottom")).toBe("800px");
        expect(card.style.getPropertyValue("--grid-visible-left")).toBe("350px");
        expect(other.getAttribute("style")).toBeNull();
    });

    it("should keep value of card far from the edge unchanged while scrolling", () => {
        const { container, card } = renderContainer();

        publishVisibleArea(container, { top: 0, bottom: 5000 });

        expect(card.style.getPropertyValue("--grid-visible-top")).toBe("460px");
        expect(card.style.getPropertyValue("--grid-visible-bottom")).toBe("940px");
        expect(card.style.getPropertyValue("--grid-visible-left")).toBe("");

        publishVisibleArea(container, { top: 100, bottom: 4000 });

        expect(card.style.getPropertyValue("--grid-visible-top")).toBe("460px");
        expect(card.style.getPropertyValue("--grid-visible-bottom")).toBe("940px");
    });
});
