import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SelectComponent } from "./Select.component";

const options = [
    { value: "mockValue1", label: "Mock Item 1" },
    { value: "mockValue2", label: "Mock Item 2" },
];

const manyOptions = Array.from({ length: 10 }, (_, index) => ({
    value: `mockValue${index + 1}`,
    label: `Mock Item ${index + 1}`,
}));

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Mock Item" });
    },
};

describe("Components / Select", () => {
    it("should show selected label and list options when opened", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Mock Item"
                options={options}
                value="mockValue2"
                onChange={vi.fn()}
            />
        );

        expect(pageElements.trigger).toHaveTextContent("Mock Item 2");

        await user.click(pageElements.trigger);

        expect(screen.getByRole("option", { name: "Mock Item 1" })).toHaveAttribute(
            "aria-selected",
            "false"
        );
        expect(screen.getByRole("option", { name: "Mock Item 2" })).toHaveAttribute(
            "aria-selected",
            "true"
        );
    });

    it("should add empty option when empty label is given", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Mock Item"
                options={options}
                value=""
                emptyLabel="All mock items"
                onChange={vi.fn()}
            />
        );

        expect(pageElements.trigger).toHaveTextContent("All mock items");

        await user.click(pageElements.trigger);

        expect(screen.getByRole("option", { name: "All mock items" })).toBeInTheDocument();
    });

    it("should report chosen value and close", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <SelectComponent
                aria-label="Mock Item"
                options={options}
                value="mockValue1"
                onChange={onChange}
            />
        );

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("option", { name: "Mock Item 2" }));

        expect(onChange).toHaveBeenCalledWith("mockValue2");
        expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("should handle opening with arrow keys and picking option with keyboard", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <SelectComponent
                aria-label="Mock Item"
                options={options}
                value="mockValue1"
                onChange={onChange}
            />
        );

        pageElements.trigger.focus();
        await user.keyboard("{ArrowDown}");

        expect(screen.getByRole("option", { name: "Mock Item 1" })).toHaveFocus();

        await user.keyboard("{ArrowDown}{Enter}");

        expect(onChange).toHaveBeenCalledWith("mockValue2");
    });

    it("should not offer search by default", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Mock Item"
                options={manyOptions}
                value="mockValue1"
                onChange={vi.fn()}
            />
        );

        await user.click(pageElements.trigger);
        expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    });

    it("should search short list when configured", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Mock Item"
                options={options}
                value="mockValue1"
                searchable
                onChange={vi.fn()}
            />
        );

        await user.click(pageElements.trigger);
        await user.type(screen.getByRole("searchbox", { name: "Search mock item" }), "item 2");

        expect(screen.getByRole("option", { name: "Mock Item 2" })).toBeInTheDocument();
        expect(screen.queryByRole("option", { name: "Mock Item 1" })).not.toBeInTheDocument();
    });
});
