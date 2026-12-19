import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { TfiClose } from "react-icons/tfi";

import { DURATION } from "../../styles/stylePrimitives";
import { ModalCloseButton, ModalDialog } from "./Modal.styled";

export interface ModalProps {
    open: boolean;
    onClose: () => void;
    label: string;
    closeLabel?: string;
    showCloseButton?: boolean;
    id?: string;
    fadeMs?: number;
    closing?: boolean;
    children: ReactNode;
}

const openDialog = (dialog: HTMLDialogElement) => {
    if (dialog.open) {
        return;
    }

    if (typeof dialog.showModal === "function") {
        dialog.showModal();
    } else {
        // for tests
        dialog.toggleAttribute("open", true);
    }
};

const closeDialog = (dialog: HTMLDialogElement) => {
    if (!dialog.open) {
        return;
    }

    if (typeof dialog.close === "function") {
        dialog.close();
    } else {
        // for tests
        dialog.toggleAttribute("open", false);
    }
};

export const ModalComponent = ({
    open,
    onClose,
    label,
    closeLabel = "Close",
    showCloseButton = true,
    id,
    fadeMs = Number.parseInt(DURATION.base, 10),
    closing = false,
    children,
}: ModalProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!open || !dialog) {
            return;
        }

        const previouslyFocused = document.activeElement;

        openDialog(dialog);

        return () => {
            closeDialog(dialog);

            if (previouslyFocused instanceof HTMLElement) {
                previouslyFocused.focus();
            }
        };
    }, [open]);

    return createPortal(
        <ModalDialog
            ref={dialogRef}
            id={id}
            aria-label={label}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation(); // modal opened from inside another one closes alone
                    onClose();
                }
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
            $fadeMs={fadeMs}
            $closing={closing}
        >
            {open && (
                <>
                    {showCloseButton && (
                        <ModalCloseButton
                            variant="secondary"
                            size="l"
                            aria-label={closeLabel}
                            title={closeLabel}
                            onClick={onClose}
                            $fadeMs={fadeMs}
                            $closing={closing}
                        >
                            <TfiClose aria-hidden="true" focusable="false" />
                        </ModalCloseButton>
                    )}
                    {children}
                </>
            )}
        </ModalDialog>,
        document.body
    );
};
