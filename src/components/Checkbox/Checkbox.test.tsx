import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CheckboxComponent } from "./Checkbox.component";

const pageElements = {
    get checkbox() {
        return screen.getByRole("checkbox", { name: "Compact view" });
    },
};

describe("Components / Checkbox", () => {
    it("should reflect checked state", () => {
        render(<CheckboxComponent label="Compact view" checked onChange={vi.fn()} />);

        expect(pageElements.checkbox).toBeChecked();
        expect(screen.getByText("Compact view").closest("label")).toHaveStyle({
            fontWeight: "700",
        });
    });

    it("should keep label regular when unchecked", () => {
        render(<CheckboxComponent label="Compact view" checked={false} onChange={vi.fn()} />);

        expect(screen.getByText("Compact view").closest("label")).not.toHaveStyle({
            fontWeight: "700",
        });
    });

    it("should keep compact checkbox accessible without visible label text", () => {
        render(<CheckboxComponent label="Compact view" compact checked onChange={vi.fn()} />);

        expect(pageElements.checkbox).toBeChecked();
        expect(screen.queryByText("Compact view")).not.toBeInTheDocument();
        expect(screen.getByTitle("Compact view")).toBeInTheDocument();
    });

    it("should trigger change event", () => {
        const onChange = vi.fn();
        render(<CheckboxComponent label="Compact view" checked={false} onChange={onChange} />);

        fireEvent.click(pageElements.checkbox);

        expect(onChange).toHaveBeenCalledWith(true);
    });
});
