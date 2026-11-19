import { fireEvent, render, screen } from "@testing-library/react";
import { TfiViewListAlt } from "react-icons/tfi";
import { describe, expect, it, vi } from "vitest";

import { SegmentedButtonGroupComponent } from "./SegmentedButtonGroup.component";

const options = [
    { value: "one", content: "One" },
    { value: "two", content: "Two" },
] as const;

const pageElements = {
    get group() {
        return screen.getByRole("group", { name: "Numbers" });
    },
    get oneButton() {
        return screen.getByRole("button", { name: "One" });
    },
    get twoButton() {
        return screen.getByRole("button", { name: "Two" });
    },
};

describe("Components / SegmentedButtonGroup", () => {
    it("should mark only active option as 'pressed'", () => {
        render(
            <SegmentedButtonGroupComponent
                aria-label="Numbers"
                options={options}
                value="one"
                onChange={vi.fn()}
            />
        );

        expect(pageElements.group).toBeInTheDocument();
        expect(pageElements.oneButton).toHaveAttribute("aria-pressed", "true");
        expect(pageElements.twoButton).toHaveAttribute("aria-pressed", "false");
    });

    it("should trigger onChange with selected option", () => {
        const onChange = vi.fn();
        render(
            <SegmentedButtonGroupComponent
                aria-label="Numbers"
                options={options}
                value="one"
                onChange={onChange}
            />
        );

        fireEvent.click(pageElements.twoButton);

        expect(onChange).toHaveBeenCalledWith("two");
    });

    it("should show provided icons in vertical mode with accessible names", () => {
        render(
            <SegmentedButtonGroupComponent
                aria-label="Numbers"
                orientation="vertical"
                options={options.map((option) => ({
                    ...option,
                    icon: <TfiViewListAlt aria-hidden="true" />,
                }))}
                value="one"
                onChange={vi.fn()}
            />
        );

        expect(pageElements.group).toHaveStyle({ flexDirection: "column" });
        expect(pageElements.oneButton).toContainElement(
            pageElements.oneButton.querySelector("svg")
        );
        expect(pageElements.oneButton).toHaveAccessibleName("One");
    });

    it("should render custom content with its accessible name and some disabled options", () => {
        const onChange = vi.fn();
        render(
            <SegmentedButtonGroupComponent
                aria-label="Numbers"
                options={[
                    {
                        value: "one",
                        content: <strong>One</strong>,
                        "aria-label": "One 1 item",
                    },
                    {
                        value: "two",
                        content: <em>Two</em>,
                        "aria-label": "Two 0 items",
                        disabled: true,
                    },
                ]}
                value="one"
                onChange={onChange}
            />
        );

        const oneButton = screen.getByRole("button", { name: "One 1 item" });
        const twoButton = screen.getByRole("button", { name: "Two 0 items" });

        expect(oneButton).toHaveAttribute("aria-pressed", "true");
        expect(oneButton).toContainHTML("<strong>One</strong>");
        expect(twoButton).toBeDisabled();

        fireEvent.click(twoButton);

        expect(onChange).not.toHaveBeenCalled();
    });
});
