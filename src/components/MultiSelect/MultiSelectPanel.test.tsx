import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MultiSelectPanelComponent } from "./MultiSelectPanel.component";

const options = [
    { value: "F", label: "Fuvii" },
    { value: "I", label: "Iri" },
    { value: "S", label: "Soren" },
];

const Harness = ({
    initial = ["F", "I"],
    fill = false,
    showSelectAll = false,
}: {
    initial?: string[];
    fill?: boolean;
    showSelectAll?: boolean;
}) => {
    const [value, setValue] = useState<string[]>(initial);

    return (
        <MultiSelectPanelComponent
            aria-label="Letters"
            options={options}
            value={value}
            onChange={setValue}
            searchable
            fill={fill}
            showSelectAll={showSelectAll}
        />
    );
};

describe("Components / MultiSelectPanel", () => {
    it("should list options with selected values checked and proper count", () => {
        render(<Harness />);

        expect(screen.getByRole("checkbox", { name: "Fuvii" })).toBeChecked();
        expect(screen.getByRole("checkbox", { name: "Soren" })).not.toBeChecked();
        expect(screen.getByText("2 selected")).toBeInTheDocument();
    });

    it("should filter options by search text and show empty message when nothing matches", () => {
        render(<Harness />);
        const search = screen.getByRole("searchbox", { name: "Search letters" });

        fireEvent.change(search, { target: { value: "fu" } });

        expect(screen.getByRole("checkbox", { name: "Fuvii" })).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", { name: "Iri" })).not.toBeInTheDocument();

        fireEvent.change(search, { target: { value: "mock-empty-search" } });

        expect(screen.getByText("No matching options.")).toBeInTheDocument();
    });

    it("should only show and handle select all button when configured", () => {
        const { unmount } = render(<Harness />);

        expect(screen.queryByRole("button", { name: "Select all" })).not.toBeInTheDocument();

        unmount();
        render(<Harness showSelectAll />);

        fireEvent.click(screen.getByRole("button", { name: "Select all" }));

        expect(screen.getByText("3 selected")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Select all" })).toBeDisabled();
    });

    it("should select, unselect and clear options", () => {
        render(<Harness />);

        fireEvent.click(screen.getByRole("checkbox", { name: "Soren" }));
        expect(screen.getByText("3 selected")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("checkbox", { name: "Fuvii" }));
        expect(screen.getByRole("checkbox", { name: "Fuvii" })).not.toBeChecked();
        expect(screen.getByText("2 selected")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Clear" }));
        expect(screen.getByText("0 selected")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    });
});
