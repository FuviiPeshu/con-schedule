import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { MultiSelectComponent } from "./MultiSelect.component";

const options = [
    { value: "mockValue1", label: "Mock Label 1" },
    { value: "mockValue2", label: "Mock Label 2" },
    { value: "mockValue3", label: "Mock Label 3" },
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
            aria-label="Mock Labels"
            options={options}
            value={value}
            emptyLabel="All mock labels"
            searchable={searchable}
            onChange={setValue}
        />
    );
};

const pageElements = {
    get trigger() {
        return screen.getByRole("button", { name: "Mock Labels" });
    },
};

describe("Components / MultiSelect", () => {
    it("should show placeholder and selected labels after selection", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        expect(screen.getByText("All mock labels")).toBeInTheDocument();

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("checkbox", { name: "Mock Label 1" }));
        await user.click(screen.getByRole("checkbox", { name: "Mock Label 3" }));

        expect(
            screen.getByText("Mock Label 1, Mock Label 3", { selector: "button span" })
        ).toBeInTheDocument();
        expect(screen.getByText("2 selected")).toBeInTheDocument();
    });

    it("should unselect option and keep the others", async () => {
        const user = userEvent.setup();
        render(<Harness initial={["mockValue1", "mockValue2"]} />);

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("checkbox", { name: "Mock Label 1" }));

        expect(screen.getByRole("checkbox", { name: "Mock Label 1" })).not.toBeChecked();
        expect(screen.getByRole("checkbox", { name: "Mock Label 2" })).toBeChecked();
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
        await user.type(screen.getByRole("searchbox", { name: "Search mock labels" }), "label 3");

        expect(screen.getByRole("checkbox", { name: "Mock Label 3" })).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", { name: "Mock Label 1" })).not.toBeInTheDocument();
    });

    it("should clear the selection", async () => {
        const user = userEvent.setup();
        render(<Harness initial={["mockValue1"]} />);

        await user.click(pageElements.trigger);
        await user.click(screen.getByRole("button", { name: "Clear" }));

        expect(screen.getByRole("checkbox", { name: "Mock Label 1" })).not.toBeChecked();
        expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    });
});
