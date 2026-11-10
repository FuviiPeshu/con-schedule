import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SelectComponent } from "./Select.component";

const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
];

const manyOptions = Array.from({ length: 10 }, (_, index) => ({
    value: `v${index}`,
    label: `Item ${index}`,
}));

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Letter" });
    },
};

describe("Components / Select", () => {
    it("should show selected label and list options when opened", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent aria-label="Letter" options={options} value="b" onChange={vi.fn()} />
        );

        expect(pageElements.trigger).toHaveTextContent("Beta");

        await user.click(pageElements.trigger);

        expect(screen.getByRole("option", { name: "Alpha" })).toHaveAttribute(
            "aria-selected",
            "false"
        );
        expect(screen.getByRole("option", { name: "Beta" })).toHaveAttribute(
            "aria-selected",
            "true"
        );
    });

    it("should add empty option when empty label is given", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Letter"
                options={options}
                value=""
                emptyLabel="All letters"
                onChange={vi.fn()}
            />
        );

        expect(pageElements.trigger).toHaveTextContent("All letters");

        await user.click(pageElements.trigger);

        expect(screen.getByRole("option", { name: "All letters" })).toBeInTheDocument();
    });

    it("should report chosen value and close", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <SelectComponent aria-label="Letter" options={options} value="a" onChange={onChange} />
        );

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("option", { name: "Beta" }));

        expect(onChange).toHaveBeenCalledWith("b");
        expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("should open with arrow keys and pick an option with the keyboard", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <SelectComponent aria-label="Letter" options={options} value="a" onChange={onChange} />
        );

        pageElements.trigger.focus();
        await user.keyboard("{ArrowDown}");

        expect(screen.getByRole("option", { name: "Alpha" })).toHaveFocus();

        await user.keyboard("{ArrowDown}{Enter}");

        expect(onChange).toHaveBeenCalledWith("b");
    });

    it("should not offer search by default, even for long lists", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Letter"
                options={manyOptions}
                value="v0"
                onChange={vi.fn()}
            />
        );

        await user.click(pageElements.trigger);
        expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    });

    it("should search short list when requested", async () => {
        const user = userEvent.setup();
        render(
            <SelectComponent
                aria-label="Letter"
                options={options}
                value="a"
                searchable
                onChange={vi.fn()}
            />
        );

        await user.click(pageElements.trigger);
        await user.type(screen.getByRole("searchbox", { name: "Search letter" }), "be");

        expect(screen.getByRole("option", { name: "Beta" })).toBeInTheDocument();
        expect(screen.queryByRole("option", { name: "Alpha" })).not.toBeInTheDocument();
    });
});
