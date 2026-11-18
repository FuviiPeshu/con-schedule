import { BrowserRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NotFoundPage } from "./NotFoundPage.component";

describe("Pages / NotFoundPage", () => {
    it("should have not-found heading and 'Go to schedule' link below it", () => {
        render(
            <BrowserRouter>
                <NotFoundPage />
            </BrowserRouter>
        );

        const heading = screen.getByRole("heading", { name: "Page not found" });
        const link = screen.getByRole("link", { name: "Go to schedule" });

        expect(heading.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(link).toHaveAttribute("href", "/");
    });
});
