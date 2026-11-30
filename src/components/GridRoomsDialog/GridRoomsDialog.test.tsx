import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { theme } from "../../styles/theme";
import { GridRoomsDialogComponent } from "./GridRoomsDialog.component";

const rooms = [
    { value: "Auditorium", label: "Auditorium" },
    { value: "Lounge", label: "Fursuit Lounge" },
    { value: "Hall", label: "Hall H" },
];

const renderDialog = ({
    open = true,
    visibleRooms = ["Auditorium", "Hall"],
    dayRooms = ["Auditorium", "Lounge"],
} = {}) => {
    const onClose = vi.fn();
    const onVisibleRoomsChange = vi.fn();

    render(
        <GridRoomsDialogComponent
            open={open}
            onClose={onClose}
            rooms={rooms}
            visibleRooms={visibleRooms}
            dayRooms={dayRooms}
            onVisibleRoomsChange={onVisibleRoomsChange}
        />
    );

    return { onClose, onVisibleRoomsChange };
};

describe("Components / GridRoomsDialog", () => {
    it("should count shown rooms matching the filters and give the overall number", () => {
        renderDialog();

        const dialog = screen.getByRole("dialog", { name: "Visible rooms" });

        expect(within(dialog).getByRole("heading", { name: "Visible rooms" })).toBeVisible();
        expect(within(dialog).getByText("1 of 2 matching current filters")).toBeInTheDocument();
        expect(within(dialog).getByText("3 rooms overall")).toBeInTheDocument();
    });

    it("should list every room including the ones without events on currently selected day", () => {
        renderDialog();

        const dialog = screen.getByRole("dialog", { name: "Visible rooms" });

        expect(within(dialog).getAllByRole("checkbox")).toHaveLength(3);
        expect(within(dialog).getByRole("checkbox", { name: "Hall H" })).toBeChecked();
        expect(within(dialog).getByRole("checkbox", { name: "Auditorium" })).toBeChecked();
        expect(within(dialog).getByRole("checkbox", { name: "Fursuit Lounge" })).not.toBeChecked();
        expect(within(dialog).getByText("2 selected")).toBeInTheDocument();
    });

    it("should highlight rooms matching current filters", () => {
        renderDialog();

        const labelOf = (name: string) =>
            screen.getByRole("checkbox", { name }).closest("label") as HTMLElement;

        expect(labelOf("Auditorium")).toHaveStyle({ color: theme.primaryAction });
        expect(labelOf("Fursuit Lounge")).toHaveStyle({ color: theme.primaryAction });
        expect(labelOf("Hall H")).not.toHaveStyle({ color: theme.primaryAction });
    });

    it("should select every room with the select all button", () => {
        const { onVisibleRoomsChange } = renderDialog();

        fireEvent.click(screen.getByRole("button", { name: "Select all" }));

        expect(onVisibleRoomsChange).toHaveBeenCalledWith(["Auditorium", "Lounge", "Hall"]);
    });

    it("should report new visible rooms when one is checked", () => {
        const { onVisibleRoomsChange } = renderDialog();

        fireEvent.click(screen.getByRole("checkbox", { name: "Fursuit Lounge" }));

        expect(onVisibleRoomsChange).toHaveBeenCalledWith(["Auditorium", "Hall", "Lounge"]);
    });

    it("should find rooms by the search text", () => {
        renderDialog();

        fireEvent.change(screen.getByRole("searchbox", { name: "Search visible rooms" }), {
            target: { value: "lounge" },
        });

        expect(screen.getByRole("checkbox", { name: "Fursuit Lounge" })).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", { name: "Auditorium" })).not.toBeInTheDocument();
    });

    it("should report no visible rooms when cleared", () => {
        const { onVisibleRoomsChange } = renderDialog();

        fireEvent.click(screen.getByRole("button", { name: "Clear" }));

        expect(onVisibleRoomsChange).toHaveBeenCalledWith([]);
    });

    it("should handle close button click", () => {
        const { onClose } = renderDialog();

        fireEvent.click(screen.getByRole("button", { name: "Close visible rooms" }));

        expect(onClose).toHaveBeenCalledOnce();
    });
});
