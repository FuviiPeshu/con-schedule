import { MemoryRouter, useNavigate } from "react-router-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SCHEDULE_MOCK_DATA } from "./__mocks__/schedule.mocks";
import { buildScheduleData } from "./api";
import App from "./App";
import { MODAL_ANIMATION_MS } from "./configuration";
import { useSchedule } from "./hooks/useSchedule";

vi.mock("./hooks/useSchedule", () => ({
    useSchedule: vi.fn(),
}));

const pageElements = {
    get openingCeremonyLink() {
        return screen.getByRole("link", { name: /Opening Ceremony/ });
    },
    get eventDialog() {
        return screen.queryByRole("dialog", { name: "Opening Ceremony details" });
    },
};

const renderApp = (initialEntry = "/") =>
    render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <App />
        </MemoryRouter>
    );

const stubMotion = (reduced: boolean) =>
    vi.stubGlobal(
        "matchMedia",
        vi.fn((query: string) => ({
            matches: reduced && query === "(prefers-reduced-motion: reduce)",
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }))
    );

const BackButton = () => {
    const navigate = useNavigate();

    return (
        <button type="button" onClick={() => navigate(-1)}>
            Mock Back
        </button>
    );
};

describe("App", () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.mocked(useSchedule).mockReturnValue({
            data: buildScheduleData(SCHEDULE_MOCK_DATA),
            isLoading: false,
            isError: false,
        } as ReturnType<typeof useSchedule>);
        stubMotion(true);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
        window.localStorage.clear();
    });

    it("should open event in modal and return to schedule when closed", async () => {
        const user = userEvent.setup();
        renderApp();

        await user.click(pageElements.openingCeremonyLink);

        expect(pageElements.eventDialog).toHaveAttribute("open");
        expect(
            within(pageElements.eventDialog!).getByRole("heading", { name: "Opening Ceremony" })
        ).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Fursuit Lounge - Fri/ })).toBeInTheDocument(); // the schedule is still there

        await user.click(screen.getByRole("link", { name: "Back to schedule" }));

        await vi.waitFor(() => expect(pageElements.eventDialog).not.toBeInTheDocument(), {
            timeout: 5000,
        });
        expect(pageElements.openingCeremonyLink).toBeInTheDocument();
    }, 15000);

    it("should keep event on screen while it animates out after leaving it any way", () => {
        vi.useFakeTimers();
        stubMotion(false);
        render(
            <MemoryRouter
                initialEntries={["/", { pathname: "/event/621", state: { fromSchedule: true } }]}
                initialIndex={1}
            >
                <App />
                <BackButton />
            </MemoryRouter>
        );

        expect(pageElements.eventDialog).toHaveAttribute("open");

        fireEvent.click(screen.getByRole("button", { name: "Mock Back" }));

        expect(pageElements.eventDialog).toHaveAttribute("open");

        act(() => {
            vi.advanceTimersByTime(MODAL_ANIMATION_MS);
        });

        expect(pageElements.eventDialog).not.toBeInTheDocument();
    });

    it("should show schedule behind event modal opened directly by its link", () => {
        renderApp("/event/621");

        expect(pageElements.eventDialog).toHaveAttribute("open");
        expect(pageElements.openingCeremonyLink).toBeInTheDocument();
    });
});
