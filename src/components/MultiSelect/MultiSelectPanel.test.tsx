import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MultiSelectPanelComponent } from "./MultiSelectPanel.component";

const options = [
    { value: "mockValue1", label: "Mock Label 1" },
    { value: "mockValue2", label: "Mock Label 2" },
    { value: "mockValue3", label: "Mock Label 3" },
];

const Harness = ({
    initial = ["mockValue1", "mockValue2"],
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
            aria-label="Mock Labels"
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

        expect(screen.getByRole("checkbox", { name: "Mock Label 1" })).toBeChecked();
        expect(screen.getByRole("checkbox", { name: "Mock Label 3" })).not.toBeChecked();
        expect(screen.getByText("2 selected")).toBeInTheDocument();
    });

    it("should filter options by search text and show empty message when nothing matches", () => {
        render(<Harness />);
        const search = screen.getByRole("searchbox", { name: "Search mock labels" });

        fireEvent.change(search, { target: { value: "mock label 1" } });

        expect(screen.getByRole("checkbox", { name: "Mock Label 1" })).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", { name: "Mock Label 2" })).not.toBeInTheDocument();

        fireEvent.change(search, { target: { value: "Mock Label 4" } });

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

        fireEvent.click(screen.getByRole("checkbox", { name: "Mock Label 3" }));
        expect(screen.getByText("3 selected")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("checkbox", { name: "Mock Label 1" }));
        expect(screen.getByRole("checkbox", { name: "Mock Label 1" })).not.toBeChecked();
        expect(screen.getByText("2 selected")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Clear" }));
        expect(screen.getByText("0 selected")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    });
});
