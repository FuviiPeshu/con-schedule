import { useEffect, useState } from "react";

export interface GridActiveItemProps {
    active: boolean;
    onHoverChange: (highlighted: boolean) => void;
    onFocusChange: (highlighted: boolean) => void;
}

type GridItemHandlers = Omit<GridActiveItemProps, "active">;

const toggleActiveId = (id: string, highlighted: boolean) => (currentId: string | null) =>
    highlighted ? id : currentId === id ? null : currentId;

/** Tracks the hovered or focused grid item; hover wins over focus and both reset with the key */
export const useGridActiveItem = (resetKey: string) => {
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [focusedId, setFocusedId] = useState<string | null>(null);
    const [handlersById] = useState(() => new Map<string, GridItemHandlers>()); // same handlers on every render so memoized items skip it

    const activeId = hoveredId ?? focusedId;

    useEffect(() => {
        setHoveredId(null);
        setFocusedId(null);
    }, [resetKey]);

    const getItemProps = (id: string): GridActiveItemProps => {
        const handlers = handlersById.get(id) ?? {
            onHoverChange: (highlighted) => setHoveredId(toggleActiveId(id, highlighted)),
            onFocusChange: (highlighted) => setFocusedId(toggleActiveId(id, highlighted)),
        };
        handlersById.set(id, handlers);

        return { active: id === activeId, ...handlers };
    };

    return { activeId, getItemProps };
};
