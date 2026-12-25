import { createPortal } from "react-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ScrollToTopCornerComponent } from "./ScrollToTopCorner.component";
import {
    FloatingActionsProvider,
    useFloatingControlsRow,
    usePlainFloatingActions,
    useScrollPanel,
} from "./ScrollToTopCorner.context";

const scrollingPanelId = "mock-scroll-panel";

const mockPanelSize = (scrollHeight: number, clientHeight: number) => {
    const isPanel = (element: Element) => element.getAttribute("data-testid") === scrollingPanelId;

    vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) {
        return isPanel(this) ? scrollHeight : 0;
    });
    vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (this: Element) {
        return isPanel(this) ? clientHeight : 0;
    });
};

const Panel = () => {
    const registerScrollPanel = useScrollPanel();

    return <div ref={registerScrollPanel} data-testid={scrollingPanelId} />;
};

const GridLikePage = () => {
    const controlsRow = useFloatingControlsRow();

    usePlainFloatingActions(true);

    return controlsRow
        ? createPortal(<button type="button">Mock Control 1</button>, controlsRow)
        : null;
};

const readClearance = (name = "--floating-action-clearance") =>
    document.documentElement.style.getPropertyValue(name);

const pageElements = {
    get scrollToTop() {
        return screen.getByRole("button", { name: "Scroll to top" });
    },
    get scrollToTopQuery() {
        return screen.queryByRole("button", { name: "Scroll to top" });
    },
};

describe("Components / ScrollToTopCorner", () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    });

    afterEach(() => {
        window.localStorage.clear();
        vi.restoreAllMocks();
    });

    it("should scroll both page panel and window to the top smoothly", async () => {
        mockPanelSize(1000, 400);
        render(
            <FloatingActionsProvider>
                <Panel />
                <ScrollToTopCornerComponent />
            </FloatingActionsProvider>
        );
        const panelScrollTo = vi.fn();
        Object.defineProperty(screen.getByTestId(scrollingPanelId), "scrollTo", {
            configurable: true,
            value: panelScrollTo,
        });

        await waitFor(() => expect(pageElements.scrollToTop).toBeInTheDocument());
        fireEvent.click(pageElements.scrollToTop);

        expect(panelScrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
        expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    });

    it("should not show button when there is nothing to scroll", () => {
        mockPanelSize(400, 400);
        render(
            <FloatingActionsProvider>
                <Panel />
                <ScrollToTopCornerComponent />
            </FloatingActionsProvider>
        );

        expect(pageElements.scrollToTopQuery).not.toBeInTheDocument();
    });

    it("should own the controls of a page with its own with no scroll", async () => {
        mockPanelSize(400, 400);
        render(
            <FloatingActionsProvider>
                <Panel />
                <GridLikePage />
                <ScrollToTopCornerComponent />
            </FloatingActionsProvider>
        );

        expect(await screen.findByRole("button", { name: "Mock Control 1" })).toBeInTheDocument();
        expect(pageElements.scrollToTopQuery).not.toBeInTheDocument();
    });

    it("should keep scroll button next to the page's controls when scrolling is possible", async () => {
        mockPanelSize(1000, 400);
        render(
            <FloatingActionsProvider>
                <Panel />
                <GridLikePage />
                <ScrollToTopCornerComponent />
            </FloatingActionsProvider>
        );

        expect(await screen.findByRole("button", { name: "Mock Control 1" })).toBeInTheDocument();
        await waitFor(() => expect(pageElements.scrollToTop).toBeInTheDocument());
    });

    it("should leave enough room for one or two floating buttons", async () => {
        mockPanelSize(1000, 400);
        render(
            <FloatingActionsProvider>
                <Panel />
                <ScrollToTopCornerComponent />
            </FloatingActionsProvider>
        );

        await waitFor(() => expect(pageElements.scrollToTop).toBeInTheDocument());
        expect(readClearance()).toBe("64px");
        expect(readClearance("--floating-action-stack-clearance")).toBe("112px");
    });

    it("should let pages manage their own controls", async () => {
        mockPanelSize(1000, 400);
        render(
            <FloatingActionsProvider>
                <Panel />
                <GridLikePage />
                <ScrollToTopCornerComponent />
            </FloatingActionsProvider>
        );

        await waitFor(() => expect(readClearance()).toBe("0px"));
    });
});
