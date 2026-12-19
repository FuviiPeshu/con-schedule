import { Fragment, useRef } from "react";

import { useOverflowItems } from "../../hooks/useOverflowItems";
import { OverflowBreak, OverflowItem, OverflowMarker, OverflowRow } from "./OverflowItems.styled";

export interface OverflowItemData {
    key: string;
    label: string;
    group: string;
    slashColor?: string;
}

interface OverflowItemsProps {
    items: readonly OverflowItemData[];
    managed?: boolean;
}

/** Groups items in one line (items that do not fit are replaced by overflow marker and listed in tooltip */
export const OverflowItemsComponent = ({ items, managed = false }: OverflowItemsProps) => {
    const rowRef = useRef<HTMLDivElement>(null);

    useOverflowItems(
        rowRef,
        items.map(({ key, label, group }) => `${group}:${key}:${label}`).join("|"),
        !managed
    );

    return (
        <OverflowRow ref={rowRef}>
            {items.map(({ key, label, group, slashColor }, index) => (
                <Fragment key={key}>
                    {index > 0 && items[index - 1].group !== group && (
                        <OverflowBreak aria-hidden="true" data-break />
                    )}
                    <OverflowItem
                        data-start={items[index - 1]?.group !== group || undefined}
                        data-end={items[index + 1]?.group !== group || undefined}
                        $slashColor={slashColor}
                    >
                        {label}
                    </OverflowItem>
                </Fragment>
            ))}
            <OverflowMarker aria-hidden="true" hidden>
                ...
            </OverflowMarker>
        </OverflowRow>
    );
};
