import { useEffect, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { autoUpdate, flip, offset, shift, size, useFloating } from "@floating-ui/react-dom";

import { containsNode } from "../../utils/dom.utils";
import { PopoverAnchor, PopoverPanel } from "./Popover.styled";
import type { PopoverAlign, PopoverPlacement } from "./Popover.styled";

const anchorGap = 4;
const viewportMargin = 8;
const minPanelWidth = { center: 200, stretch: 240, end: 0 } as const;
const floatingPlacement = {
    below: { center: "bottom", stretch: "bottom-start", end: "bottom-end" },
    above: { center: "top", stretch: "top-start", end: "top-end" },
} as const;

export interface PopoverProps {
    open: boolean;
    onClose: () => void;
    label: string;
    trigger: ReactNode;
    children: ReactNode;
    id?: string;
    /** Preferred side; flips when the panel does not fit */
    placement?: PopoverPlacement;
    align?: PopoverAlign;
    /** Preferred panel width in pixels (constrained to the available viewport width) */
    panelWidth?: number;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Moves focus between `[data-popover-item]` rows with the arrow keys */
const handleArrowKeys = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
    }

    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-popover-item]")];

    if (items.length === 0) {
        return;
    }

    const current = items.findIndex((item) => item === document.activeElement);
    const next = event.key === "ArrowDown" ? current + 1 : current - 1;

    items[clamp(next, 0, items.length - 1)].focus();
    event.preventDefault();
};

/** Dropdown panel rendered above all parent containers - FloatingUI keeps it on its trigger, on the best side, inside the viewport */
export const PopoverComponent = ({
    open,
    onClose,
    label,
    trigger,
    children,
    id,
    placement = "below",
    align = "center",
    panelWidth,
}: PopoverProps) => {
    const onCloseRef = useRef(onClose);

    const { refs, floatingStyles } = useFloating({
        open,
        strategy: "fixed",
        placement: floatingPlacement[placement][align],
        middleware: [
            offset(anchorGap),
            flip({ padding: viewportMargin }),
            shift({ padding: viewportMargin }),
            size({
                padding: viewportMargin,
                apply: ({ availableHeight, availableWidth, elements }) => {
                    elements.floating.style.maxHeight = `${availableHeight}px`;
                    elements.floating.style.maxWidth = `${Math.max(0, availableWidth)}px`;
                },
            }),
        ],
        whileElementsMounted: (reference, floating, update) =>
            autoUpdate(reference, floating, () => {
                floating.style.maxHeight = "";
                floating.style.maxWidth = "";
                const availableWidth = Math.max(0, window.innerWidth - viewportMargin * 2);
                const preferredMinWidth = Math.max(
                    minPanelWidth[align],
                    align === "center" ? 0 : reference.getBoundingClientRect().width
                );
                floating.style.minWidth = `${Math.min(availableWidth, preferredMinWidth)}px`;
                update();
            }),
    });

    const panel = (
        <PopoverPanel
            ref={refs.setFloating}
            id={id}
            role="dialog"
            aria-label={label}
            tabIndex={-1}
            style={{
                ...floatingStyles,
                ...(panelWidth === undefined ? {} : { width: panelWidth }),
            }}
            onKeyDown={handleArrowKeys}
        >
            {children}
        </PopoverPanel>
    );

    useEffect(() => {
        onCloseRef.current = onClose;
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        const previouslyFocused = document.activeElement;
        const panel = refs.floating.current;

        (panel?.querySelector<HTMLElement>("input, [aria-selected='true']") ?? panel)?.focus();

        const handlePointerDown = (event: PointerEvent) => {
            const isInside = [refs.reference.current, refs.floating.current].some(
                (element) => element instanceof Node && containsNode(element, event.target)
            );

            if (!isInside) {
                onCloseRef.current();
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.stopPropagation();
                onCloseRef.current();
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);

            const activeElement = document.activeElement;
            const focusWasInPanel =
                activeElement === document.body ||
                activeElement === null ||
                (activeElement instanceof HTMLElement &&
                    (!activeElement.isConnected || panel?.contains(activeElement)));

            if (
                focusWasInPanel &&
                previouslyFocused instanceof HTMLElement &&
                previouslyFocused !== document.body &&
                previouslyFocused.isConnected
            ) {
                previouslyFocused.focus();
            }
        };
    }, [open, refs]);

    return (
        <PopoverAnchor ref={refs.setReference} $align={align}>
            {trigger}
            {open && createPortal(panel, document.body)}
        </PopoverAnchor>
    );
};
