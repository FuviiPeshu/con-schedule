import { useEffect, useState } from "react";

export interface GridActiveItemProps {
    active: boolean;
    onHoverChange: (highlighted: boolean) => void;
    onFocusChange: (highlighted: boolean) => void;
}

const toggleActiveId = (id: string, highlighted: boolean) => (currentId: string | null) =>
    highlighted ? id : currentId === id ? null : currentId;

/** Tracks the hovered or focused grid item; hover wins over focus and both reset with the key */
export const useGridActiveItem = (resetKey: string) => {
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [focusedId, setFocusedId] = useState<string | null>(null);

    useEffect(() => {
        setHoveredId(null);
        setFocusedId(null);
    }, [resetKey]);

    const activeId = hoveredId ?? focusedId;

    const getItemProps = (id: string): GridActiveItemProps => ({
        active: id === activeId,
        onHoverChange: (highlighted) => setHoveredId(toggleActiveId(id, highlighted)),
        onFocusChange: (highlighted) => setFocusedId(toggleActiveId(id, highlighted)),
    });

    return { activeId, getItemProps };
};
