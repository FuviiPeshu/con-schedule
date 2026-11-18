import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ButtonComponent, ButtonLinkComponent } from "./Button.component";

const pageElements = {
    get button() {
        return screen.getByRole("button", { name: "Clear" });
    },
    get link() {
        return screen.getByRole("link", { name: "Back to schedule" });
    },
};

describe("Components / Button", () => {
    it("should report clicks", () => {
        const onClick = vi.fn();
        render(
            <ButtonComponent variant="primary" onClick={onClick}>
                Clear
            </ButtonComponent>
        );

        fireEvent.click(pageElements.button);

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("should not report clicks when disabled", () => {
        const onClick = vi.fn();
        render(
            <ButtonComponent variant="primary" disabled onClick={onClick}>
                Clear
            </ButtonComponent>
        );

        fireEvent.click(pageElements.button);

        expect(pageElements.button).toBeDisabled();
        expect(onClick).not.toHaveBeenCalled();
    });

    it("should handle secondary variant and large size", () => {
        render(
            <ButtonComponent variant="secondary" size="l">
                Clear
            </ButtonComponent>
        );

        expect(pageElements.button).toHaveStyle({ minWidth: "40px", minHeight: "40px" });
    });

    it("should fill its available space with icon variant", () => {
        render(
            <div style={{ width: 64, height: 48 }}>
                <ButtonComponent variant="icon" aria-label="Calendar orientation">
                    icon
                </ButtonComponent>
            </div>
        );

        const button = screen.getByRole("button", { name: "Calendar orientation" });
        expect(button).toHaveStyle({ width: "100%", height: "100%", padding: "0" });
        expect(button).toHaveStyle({ borderColor: "rgb(0, 80, 74)" });
    });

    it("should render button styling on a router link", () => {
        render(
            <MemoryRouter>
                <ButtonLinkComponent to="/schedule" variant="primary" size="l">
                    Back to schedule
                </ButtonLinkComponent>
            </MemoryRouter>
        );

        expect(pageElements.link).toHaveAttribute("href", "/schedule");
        expect(pageElements.link).toHaveStyle({ textDecoration: "none" });
    });
});
