import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PopoverComponent } from "./Popover.component";

const Harness = ({ panelWidth }: { panelWidth?: number } = {}) => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button">Outside</button>
            <PopoverComponent
                open={open}
                onClose={() => setOpen(false)}
                label="Panel"
                panelWidth={panelWidth}
                trigger={
                    <button type="button" onClick={() => setOpen((current) => !current)}>
                        Toggle
                    </button>
                }
            >
                <input aria-label="Inner search" />
                <button type="button" data-popover-item>
                    One
                </button>
                <button type="button" data-popover-item onClick={() => setOpen(false)}>
                    Two
                </button>
            </PopoverComponent>
        </>
    );
};

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Toggle" });
    },
    get panel() {
        return screen.queryByRole("dialog", { name: "Panel" });
    },
};

describe("Components / Popover", () => {
    it("should open the panel and focus its input", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        expect(pageElements.panel).not.toBeInTheDocument();

        await user.click(pageElements.trigger);

        expect(pageElements.panel).toBeInTheDocument();
        expect(pageElements.panel).toHaveStyle({ zIndex: "100" });
        expect(screen.getByRole("textbox", { name: "Inner search" })).toHaveFocus();
    });

    it("should apply preferred panel width", async () => {
        const user = userEvent.setup();
        render(<Harness panelWidth={320} />);

        await user.click(pageElements.trigger);

        expect(pageElements.panel).toHaveStyle({ width: "320px" });
    });

    it("should close on Escape and return focus to the trigger", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.click(pageElements.trigger);

        await user.keyboard("{Escape}");

        expect(pageElements.panel).not.toBeInTheDocument();
        expect(screen.queryByRole("textbox", { name: "Inner search" })).not.toBeInTheDocument();
        expect(pageElements.trigger).toHaveFocus();
    });

    it("should remove focused inputs and return focus when panel content closes it", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("button", { name: "Two" }));

        expect(pageElements.panel).not.toBeInTheDocument();
        expect(screen.queryByRole("textbox", { name: "Inner search" })).not.toBeInTheDocument();
        expect(pageElements.trigger).toHaveFocus();
    });

    it("should close on outside click without stealing focus", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.click(pageElements.trigger);

        await user.click(screen.getByRole("button", { name: "Outside" }));

        expect(pageElements.panel).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    });

    it("should render panel outside its parent containers and stay open on inside clicks", async () => {
        const user = userEvent.setup();
        const { container } = render(<Harness />);
        await user.click(pageElements.trigger);

        expect(container).not.toContainElement(pageElements.panel);
        expect(document.body).toContainElement(pageElements.panel);
        expect(pageElements.panel).toHaveStyle({ position: "fixed" });

        await user.click(screen.getByRole("button", { name: "One" }));

        expect(pageElements.panel).toBeInTheDocument();
    });

    it("should move focus between items with the arrow keys", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.click(pageElements.trigger);

        await user.keyboard("{ArrowDown}");
        expect(screen.getByRole("button", { name: "One" })).toHaveFocus();

        await user.keyboard("{ArrowDown}{ArrowDown}");
        expect(screen.getByRole("button", { name: "Two" })).toHaveFocus();

        await user.keyboard("{ArrowUp}");
        expect(screen.getByRole("button", { name: "One" })).toHaveFocus();
    });
});
