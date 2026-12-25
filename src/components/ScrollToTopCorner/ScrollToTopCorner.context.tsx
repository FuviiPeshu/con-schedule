import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

interface FloatingActionsContextValue {
    /** Panel that scrolls on wide screens (narrow screens scroll the whole page instead) */
    scrollPanel: HTMLElement | null;
    setScrollPanel: (element: HTMLElement | null) => void;
    /** Pages that scroll sideways (like grid view) keep their content from making room for floating actions */
    plain: boolean;
    setPlain: (plain: boolean) => void;
    /** Row in the corner that page-specific buttons are rendered into */
    controlsRow: HTMLElement | null;
    setControlsRow: (element: HTMLElement | null) => void;
}

const noop = () => {};

export const FloatingActionsContext = createContext<FloatingActionsContextValue>({
    scrollPanel: null,
    setScrollPanel: noop,
    plain: false,
    setPlain: noop,
    controlsRow: null,
    setControlsRow: noop,
});

export const FloatingActionsProvider = ({ children }: { children: ReactNode }) => {
    const [scrollPanel, setScrollPanel] = useState<HTMLElement | null>(null);
    const [plain, setPlain] = useState(false);
    const [controlsRow, setControlsRow] = useState<HTMLElement | null>(null);

    const value = useMemo(
        () => ({ scrollPanel, setScrollPanel, plain, setPlain, controlsRow, setControlsRow }),
        [scrollPanel, plain, controlsRow]
    );

    return <FloatingActionsContext value={value}>{children}</FloatingActionsContext>;
};

/** Ref callback for the panel a page scrolls in so corner can follow and scroll it */
export const useScrollPanel = () => useContext(FloatingActionsContext).setScrollPanel;

/** Lets page content run under the corner buttons instead of making room for them */
export const usePlainFloatingActions = (plain: boolean) => {
    const { setPlain } = useContext(FloatingActionsContext);

    useEffect(() => {
        setPlain(plain);

        return () => setPlain(false);
    }, [plain, setPlain]);
};

/** Used for pages that render its own buttons into corner (null while there is none) */
export const useFloatingControlsRow = () => useContext(FloatingActionsContext).controlsRow;
