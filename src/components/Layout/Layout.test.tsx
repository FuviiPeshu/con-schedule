import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CON_NAME } from "../../configuration";
import { LayoutComponent } from "./Layout.component";

describe("Components / Layout", () => {
    it("should render customized header and page content", () => {
        render(
            <LayoutComponent>
                <p>Page content</p>
            </LayoutComponent>
        );

        expect(screen.getByRole("banner")).toHaveTextContent(CON_NAME);
        expect(screen.getByRole("main")).toHaveTextContent("Page content");
    });
});
