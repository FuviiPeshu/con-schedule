import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PaginationComponent } from "./Pagination.component";

const pageElements = {
    get previousPageButton() {
        return screen.queryByRole("button", { name: "Previous page (top)" });
    },
    get nextPageButton() {
        return screen.queryByRole("button", { name: "Next page (top)" });
    },
    get pagePickerButton() {
        return screen.queryByRole("button", { name: "Select page (top)" });
    },
    get pageSizeButton() {
        return screen.getByRole("button", { name: "Page size (top)" });
    },
};

const setup = (props: Partial<Parameters<typeof PaginationComponent>[0]> = {}) => {
    const handlers = {
        onPageChange: vi.fn(),
        onPageSizeChange: vi.fn(),
    };

    render(
        <PaginationComponent
            currentPage={2}
            totalPages={12}
            pageStart={11}
            pageEnd={20}
            totalItems={100}
            pageSize={10}
            pageSizeOptions={[5, 10, 20]}
            position="top"
            {...handlers}
            {...props}
        />
    );

    return handlers;
};

describe("Components / Pagination", () => {
    it("should hide page navigation when there are no results", () => {
        setup({
            currentPage: 1,
            totalPages: 1,
            pageStart: 0,
            pageEnd: 0,
            totalItems: 0,
        });

        expect(screen.getByText("Showing 0-0 / 0 items")).toBeInTheDocument();
        expect(pageElements.previousPageButton).not.toBeInTheDocument();
        expect(pageElements.nextPageButton).not.toBeInTheDocument();
        expect(pageElements.pagePickerButton).not.toBeInTheDocument();
        expect(pageElements.pageSizeButton).toBeInTheDocument();
    });

    it("should adjust range and page numbers with leading zeros to their maximum width", () => {
        setup();

        expect(screen.getByText("Showing 011-020 / 100 items")).toBeInTheDocument();
        expect(pageElements.pagePickerButton).toHaveTextContent("Page 02 / 12");
    });
});
