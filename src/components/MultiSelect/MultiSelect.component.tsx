import { useState } from "react";
import { TfiAngleDown } from "react-icons/tfi";

import { PopoverComponent } from "../Popover";
import type { SelectOption, SelectSize } from "../Select/Select.component";
import { SelectCaret, SelectSummary, SelectTrigger } from "../Select/Select.styled";
import { MultiSelectPanelComponent } from "./MultiSelectPanel.component";

export interface MultiSelectProps {
    options: readonly SelectOption[];
    value: readonly string[];
    onChange: (value: string[]) => void;
    emptyLabel: string;
    "aria-label": string;
    size?: SelectSize;
    disabled?: boolean;
    searchable?: boolean;
}

export const MultiSelectComponent = ({
    options,
    value,
    onChange,
    emptyLabel,
    "aria-label": ariaLabel,
    size = "m",
    disabled,
    searchable = false,
}: MultiSelectProps) => {
    const [open, setOpen] = useState(false);

    const selectedLabels = options
        .filter((option) => value.includes(option.value))
        .map((option) => option.label);

    const close = () => setOpen(false);

    return (
        <PopoverComponent
            open={open}
            onClose={close}
            label={ariaLabel}
            align="stretch"
            trigger={
                <SelectTrigger
                    type="button"
                    aria-label={ariaLabel}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    disabled={disabled}
                    onClick={() => (open ? close() : setOpen(true))}
                    $size={size}
                >
                    <SelectSummary>
                        {selectedLabels.length > 0 ? selectedLabels.join(", ") : emptyLabel}
                    </SelectSummary>
                    <SelectCaret aria-hidden="true">
                        <TfiAngleDown aria-hidden="true" focusable="false" />
                    </SelectCaret>
                </SelectTrigger>
            }
        >
            <MultiSelectPanelComponent
                aria-label={ariaLabel}
                options={options}
                value={value}
                onChange={onChange}
                searchable={searchable}
            />
        </PopoverComponent>
    );
};
