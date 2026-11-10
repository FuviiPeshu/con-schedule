import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { MultiSelectComponent } from "./MultiSelect.component";

const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
    { value: "g", label: "Gamma" },
];

const Harness = ({
    initial = [],
    searchable = false,
}: {
    initial?: string[];
    searchable?: boolean;
}) => {
    const [value, setValue] = useState<string[]>(initial);

    return (
        <MultiSelectComponent
            aria-label="Letters"
            options={options}
            value={value}
            emptyLabel="All letters"
            searchable={searchable}
            onChange={setValue}
        />
    );
};

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Letters" });
    },
};

describe("Components / MultiSelect", () => {
    it("should show placeholder, then selected labels", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        expect(screen.getByText("All letters")).toBeInTheDocument();

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("checkbox", { name: "Alpha" }));
        await user.click(screen.getByRole("checkbox", { name: "Gamma" }));

        expect(screen.getByText("Alpha, Gamma", { selector: "button span" })).toBeInTheDocument();
        expect(screen.getByText("2 selected")).toBeInTheDocument();
    });

    it("should unselect an option and keep the others", async () => {
        const user = userEvent.setup();
        render(<Harness initial={["a", "b"]} />);

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("checkbox", { name: "Alpha" }));

        expect(screen.getByRole("checkbox", { name: "Alpha" })).not.toBeChecked();
        expect(screen.getByRole("checkbox", { name: "Beta" })).toBeChecked();
    });

    it("should not show search by default", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        await user.click(pageElements.trigger);

        expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    });

    it("should filter options when set as searchable", async () => {
        const user = userEvent.setup();
        render(<Harness searchable />);

        await user.click(pageElements.trigger);
        await user.type(screen.getByRole("searchbox", { name: "Search letters" }), "ga");

        expect(screen.getByRole("checkbox", { name: "Gamma" })).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", { name: "Alpha" })).not.toBeInTheDocument();
    });

    it("should clear the selection", async () => {
        const user = userEvent.setup();
        render(<Harness initial={["a"]} />);

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("button", { name: "Clear" }));

        expect(screen.getByRole("checkbox", { name: "Alpha" })).not.toBeChecked();
        expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    });
});
